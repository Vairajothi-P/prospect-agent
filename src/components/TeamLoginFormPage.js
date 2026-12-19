"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  TrendingUp
} from "lucide-react";

const ROLE_META = {
  super_admin: {
    title: "Super Admin Login",
    subtitle: "Enter your Super Admin email and password to open Monitoring & Governance.",
    placeholder: "superadmin@company.com",
    buttonText: "Sign In as Super Admin",
    redirectTo: "/super-admin",
    iconBg: "bg-indigo-600/10 text-indigo-600",
    buttonClass: "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20",
    Icon: Lock
  },
  admin: {
    title: "Admin Login",
    subtitle: "Enter your Admin email and password to open Admin Workspace.",
    placeholder: "admin@company.com",
    buttonText: "Sign In as Admin",
    redirectTo: "/admin-panel",
    iconBg: "bg-slate-900/10 text-slate-900",
    buttonClass: "bg-[#0f172a] hover:bg-slate-800 shadow-slate-900/20",
    Icon: ShieldCheck
  },
  marketing: {
    title: "Marketing Team Login",
    subtitle: "Enter your Marketing Admin or Member credentials to open Marketing CRM.",
    placeholder: "marketing.admin@company.com",
    buttonText: "Sign In to Marketing",
    redirectTo: "/workspace/marketing",
    iconBg: "bg-[#059669]/10 text-[#059669]",
    buttonClass: "bg-[#059669] hover:bg-[#047857] shadow-[#059669]/20",
    Icon: TrendingUp
  },
  sales: {
    title: "Sales Team Login",
    subtitle: "Enter your Sales Admin or Member credentials to open Sales CRM.",
    placeholder: "sales.admin@company.com",
    buttonText: "Sign In to Sales",
    redirectTo: "/workspace/sales",
    iconBg: "bg-[#097391]/10 text-[#097391]",
    buttonClass: "bg-[#097391] hover:bg-[#075f78] shadow-[#097391]/20",
    Icon: Briefcase
  }
};

export default function TeamLoginFormPage({ team = "marketing" }) {
  const router = useRouter();
  const roleKey = ROLE_META[team] ? team : "marketing";
  const meta = ROLE_META[roleKey];
  const RoleIcon = meta.Icon;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/v1/team/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          team: roleKey,
          email: email.trim(),
          password
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || "Invalid email or password.");
        setSubmitting(false);
        return;
      }

      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("pibi_team_role", data.user?.role || roleKey);
      }
      router.push(data.redirectTo || meta.redirectTo);
    } catch {
      setError("Unable to verify credentials. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfdfd] text-[#0f172a] flex flex-col font-sans relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none -z-20 opacity-35 bg-[radial-gradient(#cbd5e1_0.75px,transparent_0.75px)] [background-size:24px_24px]" />
      <div
        className="fixed inset-x-0 top-0 h-[480px] pointer-events-none -z-10"
        style={{
          background:
            "radial-gradient(ellipse 75% 60% at 50% 0%, rgba(16, 185, 129, 0.08) 0%, rgba(9, 115, 145, 0.05) 45%, rgba(253, 253, 253, 0) 100%)"
        }}
      />

      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center p-1.5">
            <img
              src="/pibi-logo.png"
              alt="PiBi Prospect AI"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
            Prospect AI
          </span>
        </Link>

        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#097391] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Select Role</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200/90 shadow-[0_18px_50px_rgba(15,23,42,0.07)] p-7 sm:p-8 text-left">
          <div className="mb-6">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Change Role</span>
            </Link>

            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${meta.iconBg}`}
              >
                <RoleIcon className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-black text-[#0f172a] tracking-tight">
                  {meta.title}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  {meta.subtitle}
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={meta.placeholder}
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3.5 py-2.5 text-sm text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-[#097391] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-10 py-2.5 text-sm text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-[#097391] focus:bg-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 px-5 text-sm font-bold text-white shadow-md transition-all cursor-pointer active:scale-98 disabled:opacity-60 ${meta.buttonClass}`}
            >
              <span>{submitting ? "Signing in..." : meta.buttonText}</span>
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
