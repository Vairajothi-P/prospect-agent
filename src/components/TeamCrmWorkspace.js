"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Briefcase, LogOut, TrendingUp } from "lucide-react";
import MarketingStageBoard from "./MarketingStageBoard";

export default function TeamCrmWorkspace({ team = "marketing" }) {
  const router = useRouter();
  const isMarketing = team === "marketing";

  // Guard: ensure Marketing/Sales login role matches workspace
  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedRole = window.sessionStorage.getItem("pibi_team_role");
    if (!savedRole) {
      router.replace(isMarketing ? "/login/marketing" : "/login/sales");
      return;
    }
    if (savedRole === "marketing" && !isMarketing) {
      router.replace("/workspace/marketing");
    } else if (savedRole === "sales" && isMarketing) {
      router.replace("/workspace/sales");
    }
  }, [isMarketing, router]);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("pibi_team_role");
    }
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans">
      {/* Clean Team Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-6 py-3.5 shadow-2xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <img
              src="/pibi-logo.png"
              alt="PiBi Prospect AI"
              className="h-8 w-auto object-contain"
            />
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
              Prospect AI
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${
                isMarketing
                  ? "bg-emerald-50 text-[#059669] border-emerald-200"
                  : "bg-teal-50 text-[#097391] border-teal-200"
              }`}
            >
              {isMarketing ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <Briefcase className="w-3.5 h-3.5" />
              )}
              <span>{isMarketing ? "Marketing Stage" : "Sales Stage"}</span>
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Team Kanban Board (Image 1 for Marketing / Image 2 for Sales) */}
      <main className="flex-1">
        <MarketingStageBoard
          boardType={isMarketing ? "marketing" : "sales"}
          readOnly={false}
        />
      </main>
    </div>
  );
}
