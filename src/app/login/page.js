"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Briefcase, Lock, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#fdfdfd] text-[#0f172a] flex flex-col font-sans relative overflow-hidden">
      {/* Subtle Light Canvas Background */}
      <div className="fixed inset-0 pointer-events-none -z-20 opacity-35 bg-[radial-gradient(#cbd5e1_0.75px,transparent_0.75px)] [background-size:24px_24px]" />
      <div
        className="fixed inset-x-0 top-0 h-[480px] pointer-events-none -z-10"
        style={{
          background:
            "radial-gradient(ellipse 75% 60% at 50% 0%, rgba(16, 185, 129, 0.08) 0%, rgba(9, 115, 145, 0.05) 45%, rgba(253, 253, 253, 0) 100%)"
        }}
      />

      {/* Top Bar */}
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
          href="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#097391] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* Centered Role Selection Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200/90 shadow-[0_18px_50px_rgba(15,23,42,0.07)] p-7 sm:p-8 text-left">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0fdf4] border border-[#bbf7d0] px-3 py-1 text-[11px] font-bold text-[#15803d]">
              <Sparkles className="w-3 h-3 text-[#16a34a]" />
              <span>Workspace Login</span>
            </span>
            <h1 className="mt-3 text-2xl font-black text-[#0f172a] tracking-tight">
              Select Your Role
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Choose Super Admin, Admin, Marketing, or Sales to open your login page.
            </p>
          </div>

          <div className="space-y-3.5">
            <Link
              href="/login/super-admin"
              className="w-full flex items-center justify-between gap-4 rounded-xl border border-slate-200 hover:border-indigo-600 bg-slate-50/70 hover:bg-indigo-50/75 p-4 transition-all group text-left"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-indigo-600/10 text-indigo-600 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#0f172a] group-hover:text-indigo-600 transition-colors">
                    Super Admin
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Monitoring, Audit Logs &amp; Admin Management
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>

            <Link
              href="/login/admin"
              className="w-full flex items-center justify-between gap-4 rounded-xl border border-slate-200 hover:border-slate-900 bg-slate-50/70 hover:bg-slate-100/80 p-4 transition-all group text-left"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-slate-900/10 text-slate-900 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#0f172a] transition-colors">
                    Admin
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sign in to Company Profile &amp; Full Hub
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>

            <Link
              href="/login/marketing"
              className="w-full flex items-center justify-between gap-4 rounded-xl border border-slate-200 hover:border-[#059669] bg-slate-50/70 hover:bg-[#f0fdf4]/75 p-4 transition-all group text-left"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#0f172a] group-hover:text-[#059669] transition-colors">
                    Marketing Team
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sign in to Marketing CRM Pipeline
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#059669] group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>

            <Link
              href="/login/sales"
              className="w-full flex items-center justify-between gap-4 rounded-xl border border-slate-200 hover:border-[#097391] bg-slate-50/70 hover:bg-[#e6f4f1]/65 p-4 transition-all group text-left"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#097391]/10 text-[#097391] flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#0f172a] group-hover:text-[#097391] transition-colors">
                    Sales Team
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sign in to Sales CRM Pipeline
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#097391] group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
