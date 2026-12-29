"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Plus,
  Search,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  X
} from "lucide-react";

export default function TeamAdminsSection() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [toast, setToast] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    role: "marketing_admin",
    name: "",
    email: "",
    password: ""
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/v1/rbac/users", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success) {
        setUsers(data.users || []);
      } else {
        setErrorMsg(data.error || "Unable to load team admins.");
      }
    } catch {
      setErrorMsg("Network error while loading team admins.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const res = await fetch("/api/v1/rbac/users", { cache: "no-store" });
        const data = await res.json();
        if (!active) return;
        if (res.ok && data.success) {
          setUsers(data.users || []);
          setErrorMsg("");
        } else {
          setErrorMsg(data.error || "Unable to load team admins.");
        }
      } catch {
        if (active) setErrorMsg("Network error while loading team admins.");
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (!["marketing_admin", "sales_admin"].includes(u.role)) return false;
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter === "active" && !u.isActive) return false;
      if (statusFilter === "disabled" && u.isActive) return false;
      if (q) {
        const nameMatch = String(u.name || "").toLowerCase().includes(q);
        const emailMatch = String(u.email || "").toLowerCase().includes(q);
        if (!nameMatch && !emailMatch) return false;
      }
      return true;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const handleCreateTeamAdmin = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/v1/rbac/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || "Failed to create Team Admin.");
        return;
      }
      setForm({ role: "marketing_admin", name: "", email: "", password: "" });
      setShowInviteModal(false);
      showToast(`Created ${data.user.role} (${data.user.email}).`);
      await loadUsers();
    } catch {
      showToast("Network error while creating Team Admin.");
    } finally {
      setCreating(false);
    }
  };

  const handleRemoveMember = async (user) => {
    try {
      const res = await fetch(
        `/api/v1/rbac/users?userId=${encodeURIComponent(user.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`${user.name} removed.`);
        await loadUsers();
      } else {
        showToast(data.error || "Failed to remove member.");
      }
    } catch {
      showToast("Network error while removing member.");
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Team Admins</h2>
        <p className="text-sm text-slate-500 mt-1">
          Manage Marketing &amp; Sales Team Admins and view their team members.
        </p>
      </div>

      {toast && (
        <div className="rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-semibold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Search, Filters & Invite Admin Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="relative w-full md:flex-1 md:min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#097391] focus:bg-white transition-all"
          />
        </div>

        <div className="grid grid-cols-3 gap-2 md:flex md:items-center md:gap-2.5 shrink-0">
          <div className="relative min-w-0">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full h-9 appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-2.5 pr-6 text-[11px] sm:text-xs text-slate-700 font-medium focus:outline-none focus:border-[#097391] cursor-pointer truncate"
            >
              <option value="all">All Roles</option>
              <option value="marketing_admin">Marketing Admin</option>
              <option value="sales_admin">Sales Admin</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
          </div>

          <div className="relative min-w-0">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-9 appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-2.5 pr-6 text-[11px] sm:text-xs text-slate-700 font-medium focus:outline-none focus:border-[#097391] cursor-pointer truncate"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
          </div>

          <button
            type="button"
            onClick={() => setShowInviteModal(true)}
            className="h-9 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-4 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-[11px] sm:text-xs font-bold shadow-xs cursor-pointer shrink-0 whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5 shrink-0" />
            <span>Invite Admin</span>
          </button>
        </div>
      </div>

      {/* Team Admins Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-[#097391]" />
          <span>Team Admins</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-3 whitespace-nowrap">Name</th>
                <th className="py-3 px-3 whitespace-nowrap">Email</th>
                <th className="py-3 px-3 whitespace-nowrap">Role</th>
                <th className="py-3 px-3 whitespace-nowrap">Status</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filteredUsers.map((u) => {
                const isMarketing = u.role === "marketing_admin";
                return (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                      {u.name}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                      {u.email}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${isMarketing
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-teal-50 text-[#097391] border-teal-200"
                          }`}
                      >
                        {isMarketing ? "Marketing Admin" : "Sales Admin"}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${u.isActive
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-red-50 text-red-600 border-red-200"
                          }`}
                      >
                        {u.isActive ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(u)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-600 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        <UserX className="w-3.5 h-3.5" />
                        <span>Remove Member</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!loading && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    {errorMsg || "No matching team admins found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite / Create Team Admin Modal (img2) */}
      {showInviteModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowInviteModal(false)}
        >
          <form
            onSubmit={handleCreateTeamAdmin}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150"
          >
            <button
              type="button"
              onClick={() => setShowInviteModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-3 pr-8">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-[#097391] flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 leading-tight">
                  Send Invite
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Invite a Marketing or Sales Team Admin to manage their team.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Team Role
              </label>
              <select
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-[#097391]"
              >
                <option value="marketing_admin">Marketing Team Admin</option>
                <option value="sales_admin">Sales Team Admin</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Enter full name"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-[#097391]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Work Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="admin@company.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-[#097391]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Temporary Password
              </label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Set a temporary password"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-[#097391]"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-sm font-bold cursor-pointer disabled:opacity-60 shadow-sm flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>{creating ? "Sending Invite..." : "Send Invite"}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
