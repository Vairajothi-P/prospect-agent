"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  UserX,
  Users
} from "lucide-react";

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const [leadsData, setLeadsData] = useState({
    unassignedPool: [],
    leads: [],
    assignmentHistory: [],
    analytics: { stageCounts: {} }
  });
  const [users, setUsers] = useState([]);
  const [auditData, setAuditData] = useState({ logs: [], users: [], suspiciousCount: 0 });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  // Create Admin form
  const [newAdmin, setNewAdmin] = useState({ name: "", email: "", password: "" });
  const [creating, setCreating] = useState(false);

  // Audit filters
  const [filters, setFilters] = useState({
    userId: "",
    action: "",
    fromDate: "",
    toDate: "",
    suspiciousOnly: false
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/v1/team/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (!data.authenticated || data.user?.role !== "super_admin") {
          router.replace("/login/super-admin");
          return;
        }
        setCurrentUser(data.user);
        setAuthReady(true);
      })
      .catch(() => {
        if (active) router.replace("/login/super-admin");
      });
    return () => {
      active = false;
    };
  }, [router]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filters.userId) qs.set("userId", filters.userId);
      if (filters.action) qs.set("action", filters.action);
      if (filters.fromDate) qs.set("fromDate", filters.fromDate);
      if (filters.toDate) qs.set("toDate", filters.toDate);
      if (filters.suspiciousOnly) qs.set("suspiciousOnly", "true");

      const [leadsRes, usersRes, auditRes] = await Promise.all([
        fetch("/api/v1/rbac/leads", { cache: "no-store" }),
        fetch("/api/v1/rbac/users", { cache: "no-store" }),
        fetch(`/api/v1/rbac/audit-logs?${qs.toString()}`, { cache: "no-store" })
      ]);

      const [lJson, uJson, aJson] = await Promise.all([
        leadsRes.json(),
        usersRes.json(),
        auditRes.json()
      ]);

      if (lJson.success) setLeadsData(lJson);
      if (uJson.success) setUsers(uJson.users || []);
      if (aJson.success) setAuditData(aJson);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (!authReady) return;
    let active = true;
    const init = async () => {
      try {
        const qs = new URLSearchParams();
        if (filters.userId) qs.set("userId", filters.userId);
        if (filters.action) qs.set("action", filters.action);
        if (filters.fromDate) qs.set("fromDate", filters.fromDate);
        if (filters.toDate) qs.set("toDate", filters.toDate);
        if (filters.suspiciousOnly) qs.set("suspiciousOnly", "true");

        const [leadsRes, usersRes, auditRes] = await Promise.all([
          fetch("/api/v1/rbac/leads", { cache: "no-store" }),
          fetch("/api/v1/rbac/users", { cache: "no-store" }),
          fetch(`/api/v1/rbac/audit-logs?${qs.toString()}`, { cache: "no-store" })
        ]);
        const [lJson, uJson, aJson] = await Promise.all([
          leadsRes.json(),
          usersRes.json(),
          auditRes.json()
        ]);
        if (!active) return;
        if (lJson.success) setLeadsData(lJson);
        if (uJson.success) setUsers(uJson.users || []);
        if (aJson.success) setAuditData(aJson);
      } catch {
        // ignore
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [authReady, filters]);

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/v1/rbac/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newAdmin, role: "admin" })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || "Failed to create Admin");
      } else {
        setNewAdmin({ name: "", email: "", password: "" });
        showToast(`Admin account created for ${data.user.email}`);
        loadAll();
      }
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (user) => {
    const res = await fetch("/api/v1/rbac/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, isActive: !user.isActive })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast(`${user.name} ${data.user.isActive ? "enabled" : "disabled"}`);
      loadAll();
    } else {
      showToast(data.error || "Update failed");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/v1/team/auth", { method: "DELETE" });
    if (typeof window !== "undefined") window.sessionStorage.removeItem("pibi_team_role");
    router.push("/login");
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
        Verifying Super Admin session...
      </div>
    );
  }

  const adminAccounts = users.filter((u) => u.role === "admin");
  const allLeads = leadsData.leads || [];
  const marketingCount = allLeads.filter((l) => l.assignedTeam === "marketing").length;
  const salesCount = allLeads.filter((l) => l.assignedTeam === "sales").length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <img src="/pibi-logo.png" alt="Prospect AI" className="h-8 w-auto" />
              <span className="text-lg font-bold bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
                Prospect AI
              </span>
            </Link>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700">
              <Lock className="w-3.5 h-3.5" />
              Super Admin · Read-Only Governance
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 hidden sm:inline">
              Signed in as <strong className="text-slate-800">{currentUser?.name}</strong>
            </span>
            <button
              type="button"
              onClick={loadAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-red-600 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="max-w-7xl mx-auto px-6 mt-4">
          <div className="rounded-xl bg-indigo-600 text-white px-4 py-2.5 text-xs font-semibold shadow-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: "overview", label: "Overview & Analytics", Icon: BarChart3 },
            { id: "admins", label: `Admin Accounts (${adminAccounts.length})`, Icon: Users },
            {
              id: "audit",
              label: `Audit Logs & Alerts (${auditData.logs?.length || 0})`,
              Icon: Activity
            }
          ].map((t) => {
            const Icon = t.Icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">Unassigned Pool</p>
                <p className="text-2xl font-black text-slate-900 mt-1">
                  {leadsData.unassignedPool?.length || 0}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">Marketing Leads</p>
                <p className="text-2xl font-black text-emerald-600 mt-1">{marketingCount}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">Sales Leads</p>
                <p className="text-2xl font-black text-teal-700 mt-1">{salesCount}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">Active Admins</p>
                <p className="text-2xl font-black text-indigo-600 mt-1">
                  {adminAccounts.filter((a) => a.isActive).length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-red-200 p-4">
                <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Suspicious Alerts
                </p>
                <p className="text-2xl font-black text-red-600 mt-1">
                  {auditData.suspiciousCount || 0}
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h2 className="text-sm font-extrabold text-slate-900 mb-3">
                  Stage-Wise Pipeline Distribution
                </h2>
                <div className="space-y-2">
                  {Object.entries(leadsData.analytics?.stageCounts || {}).map(([stage, count]) => (
                    <div
                      key={stage}
                      className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0"
                    >
                      <span className="font-semibold text-slate-700 uppercase tracking-wide">
                        {stage.replace(/_/g, " ")}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-bold text-slate-800">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h2 className="text-sm font-extrabold text-slate-900 mb-3">
                  Recent Lead Assignment History
                </h2>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {(leadsData.assignmentHistory || []).slice(0, 12).map((h) => (
                    <div
                      key={h.id}
                      className="text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <p className="font-semibold text-slate-800">
                        {h.assignedByName || h.assignedBy} → {h.toTeam || "team"}{" "}
                        {h.toUser ? `(${h.toUser})` : ""}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        Lead: {h.leadId || h.prospectId} · {h.note}
                      </p>
                    </div>
                  ))}
                  {(!leadsData.assignmentHistory || leadsData.assignmentHistory.length === 0) && (
                    <p className="text-xs text-slate-400">No assignment history recorded yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ADMIN ACCOUNTS TAB */}
        {activeTab === "admins" && (
          <div className="grid md:grid-cols-3 gap-6">
            <form
              onSubmit={handleCreateAdmin}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit"
            >
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" />
                Create Admin Account
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newAdmin.name}
                  onChange={(e) => setNewAdmin((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Rajesh Kumar"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin((p) => ({ ...p, email: e.target.value }))}
                  placeholder="admin2@company.com"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={newAdmin.password}
                  onChange={(e) => setNewAdmin((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={creating}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {creating ? "Creating..." : "Create Admin"}
              </button>
            </form>

            <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-5">
              <h2 className="text-sm font-extrabold text-slate-900 mb-4">
                Organization Hierarchy Users
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">Email</th>
                      <th className="py-2 pr-3">Role</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-slate-100 last:border-0">
                        <td className="py-2.5 pr-3 font-semibold text-slate-800">{u.name}</td>
                        <td className="py-2.5 pr-3 text-slate-600">{u.email}</td>
                        <td className="py-2.5 pr-3">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-700">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold ${
                              u.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {u.isActive ? "Active" : "Disabled"}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          {u.role === "admin" ? (
                            <button
                              type="button"
                              onClick={() => handleToggleActive(u)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                u.isActive
                                  ? "bg-red-50 text-red-600 hover:bg-red-100"
                                  : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                            >
                              {u.isActive ? (
                                <>
                                  <UserX className="w-3 h-3" /> Disable
                                </>
                              ) : (
                                <>
                                  <UserCheck className="w-3 h-3" /> Enable
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="text-slate-400">Managed by {u.team || "Admin"}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* AUDIT LOGS TAB */}
        {activeTab === "audit" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Filter by User
                </label>
                <select
                  value={filters.userId}
                  onChange={(e) => setFilters((f) => ({ ...f, userId: e.target.value }))}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                >
                  <option value="">All Users</option>
                  {(auditData.users || []).map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Action Type
                </label>
                <select
                  value={filters.action}
                  onChange={(e) => setFilters((f) => ({ ...f, action: e.target.value }))}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                >
                  <option value="">All Actions</option>
                  {[
                    "login",
                    "assign_team",
                    "assign_member",
                    "unlock_prospect",
                    "mass_unlock",
                    "push_crm",
                    "bulk_remove",
                    "stage_move",
                    "handoff_request",
                    "handoff_approve",
                    "user_create",
                    "user_toggle",
                    "deal_won",
                    "deal_lost"
                  ].map((act) => (
                    <option key={act} value={act}>
                      {act}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">From</label>
                <input
                  type="date"
                  value={filters.fromDate}
                  onChange={(e) => setFilters((f) => ({ ...f, fromDate: e.target.value }))}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">To</label>
                <input
                  type="date"
                  value={filters.toDate}
                  onChange={(e) => setFilters((f) => ({ ...f, toDate: e.target.value }))}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
              </div>

              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, suspiciousOnly: !f.suspiciousOnly }))}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  filters.suspiciousOnly
                    ? "bg-red-600 text-white border-red-600"
                    : "bg-red-50 text-red-700 border-red-200"
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Suspicious Activity Only
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3">Time</th>
                    <th className="py-2 pr-3">User</th>
                    <th className="py-2 pr-3">Role</th>
                    <th className="py-2 pr-3">Action</th>
                    <th className="py-2 pr-3">Entity</th>
                    <th className="py-2 pr-3">Details</th>
                    <th className="py-2">IP</th>
                  </tr>
                </thead>
                <tbody>
                  {(auditData.logs || []).map((log) => (
                    <tr
                      key={log.id}
                      className={`border-b border-slate-100 last:border-0 ${
                        log.isSuspicious ? "bg-red-50/70" : ""
                      }`}
                    >
                      <td className="py-2.5 pr-3 text-slate-500 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-slate-800">
                        {log.userName || log.userEmail}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600">{log.role}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            log.isSuspicious
                              ? "bg-red-100 text-red-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600">
                        {log.entity} ({log.entityId || "-"})
                      </td>
                      <td className="py-2.5 pr-3 text-slate-500 max-w-xs truncate">
                        {log.newValue ? JSON.stringify(log.newValue) : "-"}
                      </td>
                      <td className="py-2.5 text-slate-400">{log.ip || "-"}</td>
                    </tr>
                  ))}
                  {(!auditData.logs || auditData.logs.length === 0) && (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-slate-400">
                        No audit logs found for the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
