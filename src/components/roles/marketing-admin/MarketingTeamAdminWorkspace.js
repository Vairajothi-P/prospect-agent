"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  LayoutGrid,
  LogOut,
  TrendingUp,
  User,
  UserCheck,
  Users
} from "lucide-react";
import MarketingStageBoard from "@/components/MarketingStageBoard";
import TeamAdminControls from "@/components/rbac/TeamAdminControls";
import MeetingChatbotWidget from "@/components/MeetingChatbotWidget";

const MARKETING_STAGES = [
  { key: "new_leads", label: "New Leads" },
  { key: "callback", label: "Callback" },
  { key: "interest", label: "Interest" },
  { key: "pricing", label: "Pricing" }
];

export default function MarketingTeamAdminWorkspace() {
  const router = useRouter();
  const [sessionUser, setSessionUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState("board");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [stageCounts, setStageCounts] = useState({});

  useEffect(() => {
    let active = true;
    const verify = async () => {
      try {
        const res = await fetch("/api/v1/team/auth?scope=team", { cache: "no-store" });
        const data = await res.json();
        if (!active) return;

        if (data.authenticated && data.user) {
          if (!["marketing_admin", "admin"].includes(data.user.role)) {
            router.replace(data.redirectTo || "/login");
            return;
          }
          setSessionUser(data.user);
          setAuthReady(true);
          return;
        }
      } catch {
        // Fallback below
      }
      router.replace("/login/marketing");
    };
    verify();
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    let active = true;
    const loadAnalytics = async () => {
      try {
        const res = await fetch("/api/v1/rbac/leads?scope=team", { cache: "no-store" });
        const data = await res.json();
        if (active && data.success && data.analytics?.stageCounts) {
          setStageCounts(data.analytics.stageCounts);
        }
      } catch {
        // ignore
      }
    };
    loadAnalytics();
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setShowProfileMenu(false);
    await fetch("/api/v1/team/auth", { method: "DELETE" }).catch(() => {});
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("pibi_team_role");
    }
    router.push("/login");
  };

  const userInitial = (sessionUser?.name || "M").charAt(0).toUpperCase();
  const totalLeads = MARKETING_STAGES.reduce(
    (sum, item) => sum + Number(stageCounts[item.key] || 0),
    0
  );

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#097391]/20 border-t-[#097391] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans">
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 sm:px-6 py-3 md:py-0 md:h-[72px] flex items-center shadow-2xs">
        <div className="w-full flex flex-wrap md:flex-nowrap items-center justify-between gap-3 md:gap-4">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <img
              src="/pibi-logo.png"
              alt="PiBi Prospect AI"
              className="h-8 sm:h-9 w-auto object-contain"
            />
            <span className="text-lg sm:text-xl font-bold tracking-tight bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
              Prospect AI
            </span>
          </Link>

          <div className="order-last md:order-none w-full md:w-auto flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 md:pb-0">
            <button
              type="button"
              onClick={() => setActiveTab("board")}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                activeTab === "board"
                  ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-xs font-semibold"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 font-medium"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Pipeline
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("distribution")}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                activeTab === "distribution"
                  ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-xs font-semibold"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 font-medium"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" /> Distribute &amp; Handoff
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("members")}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                activeTab === "members"
                  ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-xs font-semibold"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 font-medium"
              }`}
            >
              <Users className="w-3.5 h-3.5" /> Marketing Members
            </button>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowProfileMenu((prev) => !prev)}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-[#097391] to-[#0d9488] text-white font-bold text-sm flex items-center justify-center shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
              aria-label="Open profile menu"
            >
              {sessionUser?.name ? userInitial : <User className="w-4 h-4" />}
            </button>

            {showProfileMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowProfileMenu(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                  <div className="p-4 border-b border-slate-100 space-y-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#097391] to-[#0d9488] text-white font-bold text-sm flex items-center justify-center shrink-0">
                        {userInitial}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {sessionUser?.name || "Marketing Admin"}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                          {sessionUser?.email || ""}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold bg-emerald-50 text-[#059669] border-emerald-200">
                      <TrendingUp className="w-3 h-3" />
                      <span>Marketing Team Admin</span>
                    </span>
                  </div>
                  <div className="p-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {activeTab === "board" ? (
          <div>
            <div className="px-6 pt-5 pb-0">
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#097391] to-[#0d9488] text-white flex items-center justify-center shadow-xs">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 leading-tight">
                        Team Stage-Wise Analytics
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Live lead distribution across your Marketing pipeline
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
                    Total Leads: <span className="text-[#097391]">{totalLeads}</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {MARKETING_STAGES.map((item) => (
                    <div
                      key={item.key}
                      className="bg-white rounded-xl border border-slate-200/80 shadow-2xs px-5 py-4"
                    >
                      <p className="text-2xl font-bold text-[#097391] tabular-nums leading-tight">
                        {Number(stageCounts[item.key] || 0)}
                      </p>
                      <p className="text-xs font-medium text-slate-500 mt-1">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <MarketingStageBoard boardType="marketing" readOnly={false} />
          </div>
        ) : (
          <TeamAdminControls team="marketing" mode={activeTab} />
        )}
      </main>
      <MeetingChatbotWidget sessionUser={sessionUser} />
    </div>
  );
}
