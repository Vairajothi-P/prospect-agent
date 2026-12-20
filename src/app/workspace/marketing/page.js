"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function MarketingWorkspaceRedirect() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const redirect = async () => {
      try {
        const res = await fetch("/api/v1/team/auth?scope=team", { cache: "no-store" });
        const data = await res.json();
        if (!active) return;
        if (data.authenticated && data.user) {
          if (data.user.role === "marketing_admin" || data.user.role === "admin") {
            router.replace("/workspace/marketing/admin");
          } else if (data.user.role === "marketing_member") {
            router.replace("/workspace/marketing/member");
          } else {
            router.replace(data.redirectTo || "/login");
          }
          return;
        }
      } catch {
        // Fallback to login below
      }
      if (active) router.replace("/login/marketing");
    };
    redirect();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#097391]/20 border-t-[#097391] animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Loading workspace...</p>
      </div>
    </div>
  );
}
