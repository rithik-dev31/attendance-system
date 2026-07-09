"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { GraduationCap, ShieldCheck, Lock, Mail, Users, ArrowRight } from "lucide-react";
import AOS from "aos";
import Lenis from "lenis";

import "aos/dist/aos.css";

export default function LoginForm() {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);

  // Initialize smooth scroll (Lenis) and Scroll Animations (AOS)
  useEffect(() => {
    const lenis = new Lenis();
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    AOS.init({
      duration: 1000,
      once: true,
      easing: "ease-in-out-cubic",
    });

    return () => {
      lenis.destroy();
    };
  }, []);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!role) {
      alert("Please select a role");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
      loadingStatus(false);
      return;
    }

    if (!data.user) {
      alert("Login failed");
      loadingStatus(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profile) {
      alert("Could not fetch user role");
      await supabase.auth.signOut();
      loadingStatus(false);
      return;
    }

    if (profile.role !== role) {
      alert(
        `This account is registered as "${profile.role}", not "${role}". Please select the correct role.`
      );
      await supabase.auth.signOut();
      loadingStatus(false);
      return;
    }

    if (profile.role === "staff") {
      router.push("/staff/");
    } else if (profile.role === "student") {
      router.push("/student/");
    }

    router.refresh();
    setLoading(false);
  };

  const loadingStatus = (status: boolean) => {
    setLoading(status);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#fafafa] font-sans antialiased selection:bg-blue-600 selection:text-white overflow-x-hidden">
      
      {/* Left Column: Rich Cinematic Branding Panel */}
      <div className="relative hidden lg:flex lg:col-span-7 flex-col justify-between p-12 overflow-hidden bg-slate-950">
        {/* Subtle Textured Overlay */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1470&auto=format&fit=crop')] bg-cover bg-center opacity-25 mix-blend-luminosity scale-105 transform motion-safe:animate-[pulse_8s_infinite]" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        <div className="absolute inset-0 bg-radial-gradient from-blue-600/10 via-transparent to-transparent opacity-70" />

        {/* Brand/Header Info */}
        <div className="relative z-10 flex items-center space-x-3" data-aos="fade-down">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20 shadow-inner">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest text-blue-400 font-semibold block">Department of CSE</span>
            <span className="text-lg font-bold tracking-tight text-white">DR NGP ITECH</span>
          </div>
        </div>

        {/* Dynamic Marketing Content */}
        <div className="relative z-10 my-auto max-w-xl" data-aos="fade-right" data-aos-delay="200">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400 ring-1 ring-inset ring-blue-400/20 backdrop-blur-sm mb-6">
            Smart Campus Ecosystem
          </span>
          <h2 className="text-4xl xl:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
            Empowering Minds, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-200 to-white">
              Engineering the Future.
            </span>
          </h2>
          <p className="mt-4 text-base text-slate-400 leading-relaxed font-normal">
            Welcome to the centralized internal portal. Access your custom student dashboards, continuous analytics modules, tracking engines, and department schedules seamlessly.
          </p>
        </div>

        {/* Lower Branding Footer */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-500 font-medium" data-aos="fade-up" data-aos-delay="400">
          <p>© 2026 DR NGP ITECH. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Support Desk</a>
          </div>
        </div>
      </div>

      {/* Right Column: Clean, High-Fidelity Form UI */}
      <div className="lg:col-span-5 flex flex-col justify-center px-6 sm:px-12 xl:px-20 bg-white relative">
        <div className="w-full max-w-md mx-auto py-12" data-aos="fade-left" data-aos-delay="100">
          
          {/* Header Mobile Branding */}
          <div className="flex lg:hidden items-center space-x-3 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 shadow-md">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-slate-500 font-bold block">DR NGP ITECH</span>
              <span className="text-base font-bold text-slate-950">CSE Portal</span>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-950">Welcome Back</h1>
            <p className="mt-2 text-sm text-slate-500">
              Sign in to manage your workflows and dynamic data metrics.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">College Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  placeholder="name@drngpit.ac.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all duration-200"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">Password</label>
                <a href="#" className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                  Forgot password?
                </a>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all duration-200"
                  required
                />
              </div>
            </div>

            {/* Role Select Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">Account Role</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <Users className="h-4 w-4" />
                </div>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all duration-200 appearance-none cursor-pointer"
                  required
                >
                  <option value="" disabled className="text-slate-400">Identify your role...</option>
                  <option value="student">Student Module</option>
                  <option value="staff">Staff / Faculty Administration</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Security Note */}
            <div className="flex items-start space-x-2 p-3 rounded-lg bg-amber-50/60 border border-amber-100 text-amber-800 text-xs">
              <ShieldCheck className="h-4 w-4 mt-0.5 text-amber-600 shrink-0" />
              <span>Ensure your selected platform role perfectly matches your database status to prevent authentication resets.</span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full relative flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-slate-900 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none transition-all duration-150 group mt-2"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>Authenticate Access</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}