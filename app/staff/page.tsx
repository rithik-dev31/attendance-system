"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import dynamic from "next/dynamic";

const LocationPicker = dynamic(() => import("@/app/components/LocationPicker"), {
  ssr: false,
});

type SessionType = "Morning" | "Afternoon";
const ABSENT_CUTOFF_HOUR = 14; // 2:00 PM

type StudentRow = {
  id: string;
  name: string;
  email: string;
};

type ReportRow = {
  id: string;
  name: string;
  email: string;
  status: "Present" | "Absent" | "Pending";
};

type ReportData = {
  sessionExists: boolean;
  rows: ReportRow[];
};

type SearchResult = {
  display_name: string;
  lat: string;
  lon: string;
};

type TodaySession = {
  id: string;
  latitude: number;
  longitude: number;
  radius: number;
  created_at: string;
};

export default function StaffPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [staffId, setStaffId] = useState("");

  const [todayMorningSession, setTodayMorningSession] = useState<TodaySession | null>(null);
  const [todayAfternoonSession, setTodayAfternoonSession] = useState<TodaySession | null>(null);

  const [sessionType, setSessionType] = useState<SessionType>("Morning");
  const [radius, setRadius] = useState(50);
  const [saving, setSaving] = useState(false);
  const [pinnedLat, setPinnedLat] = useState<number | null>(null);
  const [pinnedLng, setPinnedLng] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const [morningReport, setMorningReport] = useState<ReportData>({ sessionExists: false, rows: [] });
  const [afternoonReport, setAfternoonReport] = useState<ReportData>({ sessionExists: false, rows: [] });
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("users")
        .select("role,name")
        .eq("id", user.id)
        .single();

      if (!profile || profile.role !== "staff") {
        router.push("/student");
        return;
      }

      setName(profile.name);
      setStaffId(user.id);
      setLoading(false);
      loadTodaySessions(user.id);
      loadReports(user.id);
    };

    checkUser();
  }, []);

  useEffect(() => {
    if (!staffId) return;
    const interval = setInterval(() => {
      loadReports(staffId);
    }, 60_000);
    return () => clearInterval(interval);
  }, [staffId]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const startOfToday = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  };

  const isPastAbsentCutoff = () => new Date().getHours() >= ABSENT_CUTOFF_HOUR;

  const loadTodaySessions = async (staffIdParam: string) => {
    const loadOne = async (type: SessionType) => {
      const { data, error } = await supabase
        .from("attendance_sessions")
        .select("id, latitude, longitude, radius, created_at")
        .eq("staff_id", staffIdParam)
        .eq("session", type)
        .gte("created_at", startOfToday())
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) return null;
      return data as TodaySession | null;
    };

    const [morning, afternoon] = await Promise.all([
      loadOne("Morning"),
      loadOne("Afternoon"),
    ]);

    setTodayMorningSession(morning);
    setTodayAfternoonSession(afternoon);
  };

  const getTodaySessionFor = (type: SessionType) =>
    type === "Morning" ? todayMorningSession : todayAfternoonSession;

  const handleOpenCreateForm = (type: SessionType) => {
    setSessionType(type);
    setPinnedLat(null);
    setPinnedLng(null);
    setRadius(50);
    setSearchQuery("");
    setSearchResults([]);
    setShowResults(false);
    setFormOpen(true);
  };

  const handleOpenEditForm = (type: SessionType) => {
    const existing = getTodaySessionFor(type);
    if (!existing) return;

    setSessionType(type);
    setPinnedLat(existing.latitude);
    setPinnedLng(existing.longitude);
    setRadius(existing.radius);
    setSearchQuery("");
    setSearchResults([]);
    setShowResults(false);
    setFormOpen(true);
  };

  const handleSearchLocation = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    setShowResults(true);

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5`
      );
      const data: SearchResult[] = await res.json();
      setSearchResults(data);
    } catch (err) {
      alert("Location search failed. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  const handleSelectSearchResult = (result: SearchResult) => {
    setPinnedLat(parseFloat(result.lat));
    setPinnedLng(parseFloat(result.lon));
    setShowResults(false);
    setSearchQuery(result.display_name);
  };

  const handleSaveSession = async () => {
    if (pinnedLat === null || pinnedLng === null) {
      alert("Please search or click on the map to pin a location first");
      return;
    }

    setSaving(true);
    const existing = getTodaySessionFor(sessionType);

    if (existing) {
      const { error } = await supabase
        .from("attendance_sessions")
        .update({
          latitude: pinnedLat,
          longitude: pinnedLng,
          radius,
          is_active: true,
        })
        .eq("id", existing.id);

      if (error) {
        alert(error.message);
        setSaving(false);
        return;
      }
    } else {
      const { error } = await supabase.from("attendance_sessions").insert({
        staff_id: staffId,
        latitude: pinnedLat,
        longitude: pinnedLng,
        radius,
        session: sessionType,
        is_active: true,
      });

      if (error) {
        alert(error.message);
        setSaving(false);
        return;
      }
    }

    setSaving(false);
    setFormOpen(false);
    await loadTodaySessions(staffId);
    await loadReports(staffId);
  };

  const loadReports = async (staffIdParam: string) => {
    setReportLoading(true);
    const { data: allStudents } = await supabase
      .from("users")
      .select("id, name, email")
      .eq("role", "student");

    const students: StudentRow[] = allStudents || [];
    const pastCutoff = isPastAbsentCutoff();

    const buildReport = async (type: SessionType): Promise<ReportData> => {
      const { data: sessions } = await supabase
        .from("attendance_sessions")
        .select("id")
        .eq("staff_id", staffIdParam)
        .eq("session", type)
        .gte("created_at", startOfToday())
        .order("created_at", { ascending: false });

      if (!sessions || sessions.length === 0) {
        return { sessionExists: false, rows: [] };
      }

      const sessionIds = sessions.map((s) => s.id);
      const { data: attendanceRows } = await supabase
        .from("attendance")
        .select("student_id, status")
        .in("session_id", sessionIds);

      const statusMap = new Map<string, "Present" | "Absent">();
      (attendanceRows || []).forEach((a) =>
        statusMap.set(a.student_id, a.status as "Present" | "Absent")
      );

      const rows: ReportRow[] = students.map((s) => {
        const recorded = statusMap.get(s.id);
        if (recorded) return { id: s.id, name: s.name, email: s.email, status: recorded };
        return {
          id: s.id,
          name: s.name,
          email: s.email,
          status: pastCutoff ? "Absent" : "Pending",
        };
      });

      return { sessionExists: true, rows };
    };

    const [morning, afternoon] = await Promise.all([
      buildReport("Morning"),
      buildReport("Afternoon"),
    ]);

    setMorningReport(morning);
    setAfternoonReport(afternoon);
    setReportLoading(false);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const today = new Date().toLocaleDateString();

    doc.setFontSize(16);
    doc.text("Attendance Report", 14, 15);
    doc.setFontSize(10);
    doc.text(`Date: ${today}`, 14, 22);

    let cursorY = 32;

    const addSection = (title: string, report: ReportData) => {
      doc.setFontSize(12);
      doc.text(title, 14, cursorY);

      if (!report.sessionExists) {
        doc.setFontSize(10);
        doc.text("No data — session not created", 14, cursorY + 8);
        cursorY += 20;
        return;
      }

      autoTable(doc, {
        startY: cursorY + 4,
        head: [["Name", "Email", "Status"]],
        body: report.rows.map((r) => [r.name, r.email, r.status]),
        headStyles: { fillColor: [31, 41, 55] },
      });

      // @ts-expect-error lastAutoTable format handler setup
      cursorY = (doc.lastAutoTable.finalY || cursorY + 20) + 10;
    };

    addSection("Morning Session", morningReport);
    addSection("Afternoon Session", afternoonReport);
    doc.save(`attendance-${today}.pdf`);
  };

  const handleExportCSV = () => {
    const today = new Date().toLocaleDateString().replace(/\//g, "-");
    let csvContent = "data:text/csv;charset=utf-8,";
    
    csvContent += "Session,Student Name,Email,Status\n";

    const appendRows = (sessionName: string, report: ReportData) => {
      if (!report.sessionExists) {
        csvContent += `${sessionName},No session data active today,,\n`;
        return;
      }
      report.rows.forEach((row) => {
        const escapedName = `"${row.name.replace(/"/g, '""')}"`;
        const escapedEmail = `"${row.email.replace(/"/g, '""')}"`;
        csvContent += `${sessionName},${escapedName},${escapedEmail},${row.status}\n`;
      });
    };

    appendRows("Morning", morningReport);
    appendRows("Afternoon", afternoonReport);

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `attendance_report_${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <p className="text-sm font-medium text-gray-500 animate-pulse">Loading dashboard infrastructure...</p>
      </div>
    );
  }

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900 font-sans selection:bg-gray-200">
      {/* Premium Sticky Top Navbar Container */}
      <header className="sticky top-0 z-40 w-full border-b border-gray-200/80 bg-white/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-black"></span>
            <h1 className="text-base font-semibold tracking-tight text-gray-900">Workspace Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-medium text-gray-900">{name}</p>
              <p className="text-[11px] text-gray-400 font-mono">Staff Authority</p>
            </div>
            <button 
              onClick={handleLogout}
              className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-md shadow-sm hover:bg-gray-50 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Metric Cards Structure Grid layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SessionStatusCard
            type="Morning"
            session={todayMorningSession}
            formatTime={formatTime}
            onCreate={() => handleOpenCreateForm("Morning")}
            onEdit={() => handleOpenEditForm("Morning")}
          />
          <SessionStatusCard
            type="Afternoon"
            session={todayAfternoonSession}
            formatTime={formatTime}
            onCreate={() => handleOpenCreateForm("Afternoon")}
            onEdit={() => handleOpenEditForm("Afternoon")}
          />
        </div>

        {/* Modular Dynamic Session Creation/Modification Panel */}
        {formOpen && (
          <div className="mt-8 p-6 bg-white border border-gray-200 rounded-xl shadow-sm transition-all animate-in fade-in-50 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
              <div>
                <h2 className="text-sm font-semibold text-gray-900">
                  {getTodaySessionFor(sessionType) ? "Modify Setup" : "Initialize Track"} — {sessionType} Slot
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">Define perimeter coordinates and structural validation radius</p>
              </div>
              <button 
                onClick={() => setFormOpen(false)}
                className="text-xs font-medium text-gray-400 hover:text-gray-900 transition-colors"
              >
                Dismiss
              </button>
            </div>

            <div className="flex flex-wrap items-end gap-4 mb-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-gray-400 tracking-wider uppercase">Active Frame</label>
                <select
                  value={sessionType}
                  onChange={(e) => {
                    const newType = e.target.value as SessionType;
                    setSessionType(newType);
                    const existing = getTodaySessionFor(newType);
                    if (existing) {
                      setPinnedLat(existing.latitude);
                      setPinnedLng(existing.longitude);
                      setRadius(existing.radius);
                    } else {
                      setPinnedLat(null);
                      setPinnedLng(null);
                      setRadius(50);
                    }
                  }}
                  className="h-9 px-3 text-xs bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-black min-w-[140px]"
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-gray-400 tracking-wider uppercase">Geo Radius (Meters)</label>
                <input
                  type="number"
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="h-9 px-3 text-xs border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-black w-28 font-mono"
                />
              </div>

              <button
                onClick={handleSaveSession}
                disabled={saving}
                className="h-9 px-4 text-xs font-medium text-white bg-black hover:bg-gray-900 disabled:bg-gray-400 rounded-md shadow-sm transition-colors ml-auto"
              >
                {saving ? "Processing..." : getTodaySessionFor(sessionType) ? "Commit Changes" : "Deploy Parameters"}
              </button>
            </div>

            {/* Geographical Lookup Engine sub-layout */}
            <div className="space-y-3 relative mb-4">
              <label className="text-[11px] font-semibold text-gray-400 tracking-wider uppercase block">Location Engine Search</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleSearchLocation())}
                  placeholder="Query targets (e.g. Block Alpha, Street Name, Coordinates)"
                  className="flex-1 h-9 px-3 text-xs border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
                />
                <button
                  onClick={handleSearchLocation}
                  disabled={searching}
                  className="h-9 px-4 text-xs font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-md hover:bg-gray-100 transition-colors"
                >
                  {searching ? "Indexing..." : "Search"}
                </button>
              </div>

              {showResults && searchResults.length > 0 && (
                <ul className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-40 overflow-y-auto z-50 division-y division-gray-100">
                  {searchResults.map((r, i) => (
                    <li
                      key={i}
                      onClick={() => handleSelectSearchResult(r)}
                      className="px-3 py-2 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors truncate"
                    >
                      {r.display_name}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="w-full bg-gray-50 rounded-lg overflow-hidden border border-gray-200 mt-4 min-h-[300px]">
              <LocationPicker
                onLocationSelect={(lat: number, lng: number) => {
                  setPinnedLat(lat);
                  setPinnedLng(lng);
                }}
                externalLocation={pinnedLat !== null && pinnedLng !== null ? { lat: pinnedLat, lng: pinnedLng } : null}
              />
            </div>

            {pinnedLat !== null && pinnedLng !== null && (
              <div className="mt-3 flex items-center gap-2 font-mono text-[11px] text-gray-500 bg-gray-50 px-2 py-1.5 rounded border border-gray-100 w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span>Active Target Set: {pinnedLat.toFixed(6)}, {pinnedLng.toFixed(6)}</span>
              </div>
            )}
          </div>
        )}

        {/* Global Attendance Data Report Interface Section */}
        <div className="mt-12 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4 bg-gray-50/50">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">System Records Overview</h2>
              <p className="text-xs text-gray-400 mt-0.5">Live reporting structures for deployment shifts</p>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => loadReports(staffId)} 
                disabled={reportLoading}
                className="h-8 px-3 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm transition-colors"
              >
                {reportLoading ? "Syncing..." : "Sync View"}
              </button>
              <button 
                onClick={handleExportCSV}
                className="h-8 px-3 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm transition-colors"
              >
                Export Excel/CSV
              </button>
              <button 
                onClick={handleExportPDF} 
                className="h-8 px-3 text-xs font-medium text-white bg-black hover:bg-gray-900 rounded-md shadow-sm transition-colors"
              >
                Download PDF
              </button>
            </div>
          </div>

          <div className="p-6 space-y-8 divide-y divide-gray-100">
            <ReportSection title="Morning Track" report={morningReport} />
            <div className="pt-8">
              <ReportSection title="Afternoon Track" report={afternoonReport} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );

  function ReportSection({ title, report }: { title: string; report: ReportData }) {
    if (!report.sessionExists) {
      return (
        <div className="py-4">
          <h3 className="text-xs font-semibold text-gray-400 tracking-wider uppercase mb-2">{title}</h3>
          <p className="text-xs text-gray-400 italic bg-gray-50 border border-dashed border-gray-200 rounded-lg p-4 text-center">
            No active session deployed for this tracking block today.
          </p>
        </div>
      );
    }

    const pr = report.rows.filter((r) => r.status === "Present").length;
    const ab = report.rows.filter((r) => r.status === "Absent").length;
    const pd = report.rows.filter((r) => r.status === "Pending").length;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-gray-700 tracking-wider uppercase">{title}</h3>
          <div className="flex items-center gap-3 text-[11px] font-mono font-medium text-gray-500">
            <span className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 rounded text-emerald-700">P: {pr}</span>
            <span className="flex items-center gap-1.5 px-2 py-0.5 bg-rose-50 rounded text-rose-700">A: {ab}</span>
            {pd > 0 && <span className="flex items-center gap-1.5 px-2 py-0.5 bg-amber-50 rounded text-amber-700">Pending: {pd}</span>}
          </div>
        </div>
        <ReportTable rows={report.rows} />
      </div>
    );
  }
}

function SessionStatusCard({
  type,
  session,
  formatTime,
  onCreate,
  onEdit,
}: {
  type: SessionType;
  session: TodaySession | null;
  formatTime: (iso: string) => string;
  onCreate: () => void;
  onEdit: () => void;
}) {
  return (
    <div className={`p-5 rounded-xl border transition-all ${session ? "bg-white border-gray-200" : "bg-white border-gray-200"}`}>
      <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">{type} Slot</span>
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full ${
          session ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
        }`}>
          <span className={`w-1 h-1 rounded-full ${session ? "bg-emerald-600" : "bg-gray-400"}`}></span>
          {session ? "Active Frame Deploy" : "System Idle"}
        </span>
      </div>

      {session ? (
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-[11px] text-gray-400 uppercase tracking-tight font-medium">Timestamp</p>
            <p className="text-xs text-gray-700 font-medium">{formatTime(session.created_at)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[11px] text-gray-400 uppercase tracking-tight font-medium">Telemetry Coordinates</p>
            <p className="text-xs font-mono text-gray-600">{session.latitude.toFixed(5)}, {session.longitude.toFixed(5)} <span className="text-gray-300">·</span> {session.radius}m perimeter</p>
          </div>
          <button 
            onClick={onEdit}
            className="w-full h-8 text-xs font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-md hover:bg-gray-100 transition-colors"
          >
            Adjust Geometry Parameters
          </button>
        </div>
      ) : (
        <div className="py-4 flex flex-col items-center text-center justify-center">
          <p className="text-xs text-gray-400 mb-4">No validation target active for this time configuration window.</p>
          <button 
            onClick={onCreate}
            className="w-full h-8 text-xs font-medium text-white bg-black hover:bg-gray-900 rounded-md shadow-sm transition-colors"
          >
            Deploy Target Base
          </button>
        </div>
      )}
    </div>
  );
}

function ReportTable({ rows }: { rows: ReportRow[] }) {
  if (rows.length === 0) return <p className="text-xs text-gray-400 italic p-2">No database entries matched.</p>;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-400 font-medium uppercase tracking-wider text-[10px]">
              <th className="px-4 py-2.5 font-semibold">User Reference</th>
              <th className="px-4 py-2.5 font-semibold">Delivery Endpoint</th>
              <th className="px-4 py-2.5 font-semibold text-right">Verification Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50/60 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">{r.name}</td>
                <td className="px-4 py-3 font-mono text-gray-500 text-[11px]">{r.email}</td>
                <td className="px-4 py-3 text-right">
                  <span className={`inline-flex items-center font-mono text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded ${
                    r.status === "Present" ? "bg-emerald-50 text-emerald-700" :
                    r.status === "Absent" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"
                  }`}>
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}