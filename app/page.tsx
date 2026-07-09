import React from "react";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-indigo-100">
      
      {/* Institutional Top Navigation Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-50 shadow-sm backdrop-blur-md bg-white/90">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-900 text-white font-bold tracking-wider text-base shadow-md">
              NGP
            </div>
            <div>
              <span className="font-bold text-slate-900 tracking-tight block text-base">NGPITECH</span>
              <span className="text-xs text-indigo-600 font-semibold block -mt-1 uppercase tracking-wider">Attendance Information Portal</span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs sm:text-sm font-medium text-slate-500">
            <span className="hidden sm:inline">Academic Year: 2026-2027</span>
            <span className="hidden sm:inline h-4 w-px bg-slate-200"></span>
            <span className="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md font-semibold text-xs flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> System Active
            </span>
          </div>
        </div>
      </header>

      {/* Hero Welcome Banner */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-8 sm:p-12 rounded-3xl text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-3xl">
            <span className="inline-block px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-xs font-semibold tracking-wider uppercase mb-4 border border-indigo-500/30">
              Education Paradigm
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Smart Attendance Management System
            </h1>
            <p className="text-slate-300 text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
              Welcome to the NGPITECH automation hub. Engineered to bridge the gap between classroom engagement and real-time academic records, our automated architecture ensures absolute transparency, accuracy, and efficiency.
            </p>
          </div>
        </div>
      </div>

      {/* Main Informational Sections */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        
        {/* SECTION 1: HOW IT WORKS (Workflow / Stepper Layout) */}
        <section className="space-y-6">
          <div className="border-l-4 border-indigo-600 pl-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">How the Attendance System Works</h2>
            <p className="text-sm text-slate-500">A streamlined look into the back-end logic and processing chain.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Step 1 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 relative shadow-sm hover:shadow-md transition-shadow">
              <div className="absolute top-4 right-4 text-3xl font-black text-slate-100">01</div>
              <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold mb-4">
                📝
              </div>
              <h3 className="font-bold text-slate-900 text-base">Session Initiation</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Faculty members open the daily attendance roster directly from their mobile or desktop console at the start of a lecture period.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 relative shadow-sm hover:shadow-md transition-shadow">
              <div className="absolute top-4 right-4 text-3xl font-black text-slate-100">02</div>
              <div className="h-10 w-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold mb-4">
                ⚡
              </div>
              <h3 className="font-bold text-slate-900 text-base">Real-time Capture</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Student check-ins are logged instantaneously via localized biometrics, smart identity scanners, or explicit manual digital roster calls.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 relative shadow-sm hover:shadow-md transition-shadow">
              <div className="absolute top-4 right-4 text-3xl font-black text-slate-100">03</div>
              <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-4">
                ☁️
              </div>
              <h3 className="font-bold text-slate-900 text-base">Database Sync</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                The transaction is securely beamed to the cloud framework (Supabase), indexing the metadata timestamp and checking status requirements.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 relative shadow-sm hover:shadow-md transition-shadow">
              <div className="absolute top-4 right-4 text-3xl font-black text-slate-100">04</div>
              <div className="h-10 w-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold mb-4">
                📊
              </div>
              <h3 className="font-bold text-slate-900 text-base">Analytics & Audit</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                System aggregates individual thresholds. Automatic alert vectors flag low counts, rendering comprehensive reports for review panels.
              </p>
            </div>

          </div>
        </section>

        {/* SECTION 2: SYSTEM COORDINATORS DIRECTORY */}
        <section className="space-y-6">
          <div className="border-l-4 border-indigo-900 pl-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Institutional System Coordinators</h2>
            <p className="text-sm text-slate-500">Reach out to respective department heads for technical issues or permission overrides.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            
            {/* Coordinator 1 */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
              <div className="p-6">
                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-semibold rounded text-[10px] uppercase tracking-wider">
                  Technical Architecture
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-2">Dr. Arunkumar S.</h3>
                <p className="text-xs text-indigo-600 font-medium">Chief Technology Officer & System Architect</p>
                
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <div className="flex justify-between"><span>Office:</span> <strong className="text-slate-700">Lab Block 4, Room 402</strong></div>
                  <div className="flex justify-between"><span>Email:</span> <strong className="text-slate-700">arunkumar@ngpitech.edu</strong></div>
                </div>
              </div>
              <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 text-center">
                <span className="text-xs font-semibold text-slate-600">Primary Administrator</span>
              </div>
            </div>

            {/* Coordinator 2 */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
              <div className="p-6">
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 font-semibold rounded text-[10px] uppercase tracking-wider">
                  Department Audits
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-2">Prof. Meera Lakshmi</h3>
                <p className="text-xs text-indigo-600 font-medium">Academic Dean & Roster Auditor</p>
                
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <div className="flex justify-between"><span>Office:</span> <strong className="text-slate-700">Main Admin Block, Floor 2</strong></div>
                  <div className="flex justify-between"><span>Email:</span> <strong className="text-slate-700">meera.audits@ngpitech.edu</strong></div>
                </div>
              </div>
              <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 text-center">
                <span className="text-xs font-semibold text-slate-600">Data & Compliance</span>
              </div>
            </div>

            {/* Coordinator 3 */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
              <div className="p-6">
                <span className="px-2 py-0.5 bg-amber-50 text-amber-700 font-semibold rounded text-[10px] uppercase tracking-wider">
                  Student Support
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-2">Er. Rajesh Kannan</h3>
                <p className="text-xs text-indigo-600 font-medium">Database Management & Discrepancies</p>
                
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <div className="flex justify-between"><span>Office:</span> <strong className="text-slate-700">IT Helpdesk, Library Wing</strong></div>
                  <div className="flex justify-between"><span>Email:</span> <strong className="text-slate-700">support.attendance@ngpitech.edu</strong></div>
                </div>
              </div>
              <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 text-center">
                <span className="text-xs font-semibold text-slate-600">Technical Helpdesk</span>
              </div>
            </div>

          </div>
        </section>

      </div>

      {/* Modern Institutional Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800 mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 NGPITECH Institutional Frameworks. All Rights Reserved.</p>
          <div className="flex gap-6">
            <a href="#terms" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#help" className="hover:text-white transition-colors">System Infrastructure Status</a>
          </div>
        </div>
      </footer>
    </main>
  );
}