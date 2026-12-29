"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, TrendingUp, User } from "lucide-react";
import MarketingStageBoard from "@/components/MarketingStageBoard";
import MeetingChatbotWidget from "@/components/MeetingChatbotWidget";

export default function MarketingMemberWorkspace() {
  const router = useRouter();
  const [sessionUser, setSessionUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      try {
        const res = await fetch("/api/v1/team/auth?scope=team", { cache: "no-store" });
        const data = await res.json();
        if (!active) return;

        if (data.authenticated && data.user) {
          if (!["marketing_member", "marketing_admin", "admin"].includes(data.user.role)) {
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

  const handleLogout = async () => {
    setShowProfileMenu(false);
    await fetch("/api/v1/team/auth", { method: "DELETE" }).catch(() => {});
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("pibi_team_role");
    }
    router.push("/login");
  };

  const userInitial = (sessionUser?.name || "M").charAt(0).toUpperCase();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#097391]/20 border-t-[#097391] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans">
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-6 h-[72px] flex items-center shadow-2xs">
        <div className="w-full flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <img
              src="/pibi-logo.png"
              alt="PiBi Prospect AI"
              className="h-9 w-auto object-contain"
            />
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
              Prospect AI
            </span>
          </Link>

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
                          {sessionUser?.name || "Marketing Member"}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                          {sessionUser?.email || ""}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold bg-emerald-50 text-[#059669] border-emerald-200">
                      <TrendingUp className="w-3 h-3" />
                      <span>Marketing Member</span>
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
        <MarketingStageBoard boardType="marketing" readOnly={false} />
      </main>
      <MeetingChatbotWidget sessionUser={sessionUser} />
    </div>
  );
}
