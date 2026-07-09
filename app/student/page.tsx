"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { 
  GraduationCap, 
  LogOut, 
  User, 
  Mail, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  RefreshCw 
} from "lucide-react";

type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type SessionType = "Morning" | "Afternoon";

type AttendanceState = {
  sessionId: string | null;
  status: "Present" | "Absent" | null;
  radius: number | null;
};

export default function StudentDashboard() {
  const supabase = createClient();
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(new Date());
  const [checkingIn, setCheckingIn] = useState<SessionType | null>(null);

  const [morning, setMorning] = useState<AttendanceState>({
    sessionId: null,
    status: null,
    radius: null,
  });
  const [afternoon, setAfternoon] = useState<AttendanceState>({
    sessionId: null,
    status: null,
    radius: null,
  });

  useEffect(() => {
    const loadProfile = async () => {
      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError || !authData.user) {
        router.push("/login");
        return;
      }

      const { data: userProfile, error: profileError } = await supabase
        .from("users")
        .select("id, name, email, role")
        .eq("id", authData.user.id)
        .single();

      if (profileError || !userProfile) {
        alert("Could not load profile");
        router.push("/login");
        return;
      }

      if (userProfile.role !== "student") {
        router.push("/staff/dashboard");
        return;
      }

      setProfile(userProfile);
      setLoading(false);
      loadAttendanceStatus(userProfile.id);
    };

    loadProfile();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000); // 1s interval for fluid time display
    return () => clearInterval(interval);
  }, []);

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

  const distanceInMeters = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371000;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const getActiveSession = async (type: SessionType) => {
    const { data, error } = await supabase
      .from("attendance_sessions")
      .select("id, latitude, longitude, radius")
      .eq("session", type)
      .eq("is_active", true)
      .gte("created_at", startOfToday())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error(error);
      return null;
    }
    return data;
  };

  const loadAttendanceStatus = async (studentId: string) => {
    const loadOne = async (type: SessionType, setter: (s: AttendanceState) => void) => {
      const session = await getActiveSession(type);

      if (!session) {
        setter({ sessionId: null, status: null, radius: null });
        return;
      }

      const { data: existing } = await supabase
        .from("attendance")
        .select("status")
        .eq("session_id", session.id)
        .eq("student_id", studentId)
        .maybeSingle();

      setter({
        sessionId: session.id,
        status: (existing?.status as "Present" | "Absent") ?? null,
        radius: session.radius,
      });
    };

    await loadOne("Morning", setMorning);
    await loadOne("Afternoon", setAfternoon);
  };

  const getPosition = (): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by your browser"));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      });
    });
  };

  const handleCheckIn = async (type: SessionType) => {
    if (!profile) return;
    setCheckingIn(type);

    try {
      const session = await getActiveSession(type);

      if (!session) {
        alert(`No active ${type} session right now. Please ask your professor to start one.`);
        setCheckingIn(null);
        return;
      }

      const position = await getPosition();
      const studentLat = position.coords.latitude;
      const studentLng = position.coords.longitude;

      const dist = distanceInMeters(studentLat, studentLng, session.latitude, session.longitude);
      const status: "Present" | "Absent" = dist <= session.radius ? "Present" : "Absent";

      const { error } = await supabase.from("attendance").upsert(
        {
          student_id: profile.id,
          session_id: session.id,
          student_latitude: studentLat,
          student_longitude: studentLng,
          distance: dist,
          status,
        },
        { onConflict: "student_id,session_id" }
      );

      if (error) {
        alert(error.message);
        setCheckingIn(null);
        return;
      }

      const setter = type === "Morning" ? setMorning : setAfternoon;
      setter({ sessionId: session.id, status, radius: session.radius });

      alert(
        status === "Present"
          ? `Verification Successful! Marked Present (${Math.round(dist)}m away).`
          : `Geofence Violation: You are ${Math.round(dist)}m away. Marked Absent.`
      );
    } catch (err: any) {
      if (err.code === 1) {
        alert("Location authorization required for geofenced check-in.");
      } else {
        alert(err.message || "Failed to parse satellite geometry positioning.");
      }
    } finally {
      setCheckingIn(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 text-slate-200">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        <p className="text-sm font-medium tracking-wide opacity-80">Synchronizing Session Data...</p>
      </div>
    );
  }

  const isAfternoonWindow = now.getHours() >= 12;
  const morningDisabled = isAfternoonWindow || morning.status !== null || checkingIn !== null;
  const afternoonDisabled = !isAfternoonWindow || afternoon.status !== null || checkingIn !== null;

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 selection:bg-blue-600 selection:text-white font-sans antialiased">
      {/* Dynamic Navigation Bar */}
      <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block leading-none">DR NGP ITECH</span>
                <span className="text-base font-bold text-slate-900 tracking-tight">Smart Attendance Portal</span>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 hover:text-red-600 transition-all active:scale-98"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Profile Sidebar */}
          <div className="md:col-span-1 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-4 mb-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                  <User className="h-6 w-6" />
                </div>
                <div className="overflow-hidden">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 leading-none mb-1">Authenticated Student</h3>
                  <h2 className="text-lg font-bold text-slate-900 truncate tracking-tight">{profile?.name}</h2>
                </div>
              </div>

              <div className="space-y-3.5 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2.5 text-sm text-slate-600">
                  <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="truncate">{profile?.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm text-slate-600">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Geofence Verification Active</span>
                </div>
              </div>
            </motion.div>

            {/* Real-time Dynamic Clock Interface */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.1 }}
              className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-radial-gradient from-blue-600/20 via-transparent to-transparent opacity-80" />
              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-1">System Live Sync</p>
                  <p className="text-3xl font-mono font-bold tracking-tight">
                    {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </p>
                  <p className="text-xs text-slate-400 mt-1 font-medium">
                    {now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <Clock className="h-5 w-5 text-blue-400" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Main Action Workspace */}
          <div className="md:col-span-2 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.2 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900">Gate Attendance Modules</h2>
                  <p className="text-sm text-slate-500 mt-0.5">Select the active curriculum timeline segment to sign your geofenced entry.</p>
                </div>
                <button 
                  onClick={() => profile && loadAttendanceStatus(profile.id)}
                  className="self-start sm:self-center p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg border border-slate-200 transition-colors"
                  title="Force Reload Sessions"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>

              {/* Attendance Card Action Controls Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Morning Module Card */}
                <SessionCard 
                  type="Morning" 
                  state={morning} 
                  disabled={morningDisabled}
                  checkingIn={checkingIn}
                  onCheckIn={handleCheckIn}
                />

                {/* Afternoon Module Card */}
                <SessionCard 
                  type="Afternoon" 
                  state={afternoon} 
                  disabled={afternoonDisabled}
                  checkingIn={checkingIn}
                  onCheckIn={handleCheckIn}
                />
              </div>

              {/* Informative Security Warning Footer */}
              <div className="mt-6 flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <AlertCircle className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-semibold text-slate-700">Automated Window Matrix Indicator:</p>
                  <p>
                    {isAfternoonWindow 
                      ? "The meridian timeline phase has passed. All morning capture operations are strictly read-only." 
                      : "The afternoon capture matrix triggers promptly at 12:00 PM. Please wait for standard operational release."}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </main>
    </div>
  );
}

// Dedicated High-Fidelity Session Card Component
interface SessionCardProps {
  type: SessionType;
  state: AttendanceState;
  disabled: boolean;
  checkingIn: SessionType | null;
  onCheckIn: (type: SessionType) => void;
}

function SessionCard({ type, state, disabled, checkingIn, onCheckIn }: SessionCardProps) {
  const isPending = checkingIn === type;
  
  // Theme Color Configurations Based on Authentication Status State
  const colorMap = {
    Present: { bg: "bg-emerald-50/70", border: "border-emerald-200", text: "text-emerald-800", icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" /> },
    Absent: { bg: "bg-rose-50/70", border: "border-rose-200", text: "text-rose-800", icon: <XCircle className="h-5 w-5 text-rose-600" /> },
    Closed: { bg: "bg-slate-50", border: "border-slate-200", text: "text-slate-500", icon: <Clock className="h-5 w-5 text-slate-400" /> },
    Unchecked: { bg: "bg-blue-50/50", border: "border-blue-100", text: "text-blue-900", icon: <Clock className="h-5 w-5 text-blue-600" /> }
  };

  const currentTheme = state.status 
    ? colorMap[state.status] 
    : disabled 
      ? colorMap.Closed 
      : colorMap.Unchecked;

  return (
    <div className={`rounded-xl border p-5 flex flex-col justify-between transition-all duration-200 ${currentTheme.bg} ${currentTheme.border}`}>
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <span className={`text-xs font-bold uppercase tracking-wider ${currentTheme.text} opacity-80 block`}>
            {type} Timeline
          </span>
          <h3 className={`text-base font-bold ${currentTheme.text} mt-0.5`}>
            {state.status ? `Status: ${state.status}` : disabled ? "Window Closed" : "Awaiting Verification"}
          </h3>
        </div>
        <div className="p-1.5 rounded-lg bg-white shadow-sm border border-slate-100">
          {currentTheme.icon}
        </div>
      </div>

      <button
        onClick={() => onCheckIn(type)}
        disabled={disabled}
        className={`w-full relative flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold uppercase tracking-wider shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none ${
          state.status === "Present"
            ? "bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500"
            : state.status === "Absent"
            ? "bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500"
            : disabled
            ? "bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300/30 shadow-none"
            : "bg-slate-950 text-white hover:bg-slate-900 focus:ring-slate-950"
        } active:scale-[0.98]`}
      >
        <AnimatePresence mode="wait">
          {isPending ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" 
            />
          ) : (
            <motion.span
              key="label"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
            >
              {state.status ? `Re-Verify ${type}` : `Register ${type}`}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}