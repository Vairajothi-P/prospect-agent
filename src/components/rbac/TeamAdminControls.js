"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRightLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  RefreshCw,
  Search,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  X
} from "lucide-react";

const STAGE_LABEL_MAP = {
  new_leads: { label: "New Leads", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  callback: { label: "Callback", className: "bg-blue-50 text-blue-700 border-blue-200" },
  interest: { label: "Interest", className: "bg-amber-50 text-amber-700 border-amber-200" },
  pricing: { label: "Pricing", className: "bg-violet-50 text-violet-700 border-violet-200" },
  sales_new_leads: { label: "New Leads", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  sales_follow_ups: { label: "Follow-ups", className: "bg-blue-50 text-blue-700 border-blue-200" },
  sales_warm_up: { label: "Warm-up", className: "bg-amber-50 text-amber-700 border-amber-200" },
  sales_conversion: { label: "Conversion", className: "bg-violet-50 text-violet-700 border-violet-200" },
  deals_won: { label: "Deals Won", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  sales_lost: { label: "Closed Lost", className: "bg-red-50 text-red-700 border-red-200" }
};

export default function TeamAdminControls({ team = "marketing", mode = "distribution" }) {
  const isMarketing = team === "marketing";
  const memberRole = isMarketing ? "marketing_member" : "sales_member";

  const [leads, setLeads] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [distTab, setDistTab] = useState("unassigned");
  const [distSearch, setDistSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [memberModal, setMemberModal] = useState(null); // { lead, mode: "assign" | "switch" }
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [assigningMember, setAssigningMember] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [newMember, setNewMember] = useState({ name: "", email: "", password: "" });
  const [creating, setCreating] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [leadsRes, usersRes] = await Promise.all([
        fetch("/api/v1/rbac/leads?scope=team", { cache: "no-store" }),
        fetch("/api/v1/rbac/users?scope=team", { cache: "no-store" })
      ]);
      const [lJson, uJson] = await Promise.all([leadsRes.json(), usersRes.json()]);
      if (lJson.success) {
        setLeads(lJson.leads || []);
      }
      if (uJson.success) {
        setMembers(uJson.users || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const [leadsRes, usersRes] = await Promise.all([
          fetch("/api/v1/rbac/leads?scope=team", { cache: "no-store" }),
          fetch("/api/v1/rbac/users?scope=team", { cache: "no-store" })
        ]);
        const [lJson, uJson] = await Promise.all([leadsRes.json(), usersRes.json()]);
        if (!active) return;
        if (lJson.success) {
          setLeads(lJson.leads || []);
        }
        if (uJson.success) {
          setMembers(uJson.users || []);
        }
      } catch {
        // ignore
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (statusFilter === "active" && !m.isActive) return false;
      if (statusFilter === "disabled" && m.isActive) return false;
      if (q) {
        const nameMatch = String(m.name || "").toLowerCase().includes(q);
        const emailMatch = String(m.email || "").toLowerCase().includes(q);
        if (!nameMatch && !emailMatch) return false;
      }
      return true;
    });
  }, [members, searchQuery, statusFilter]);

  const handleAssignMember = async (leadId, memberId) => {
    if (!memberId) return;
    const res = await fetch("/api/v1/rbac/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "assign_member", leadId, memberId })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast("Lead assigned to team member.");
      loadData();
    } else {
      showToast(data.error || "Failed to assign lead.");
    }
  };

  const handleRequestHandoff = async (leadId) => {
    const res = await fetch("/api/v1/rbac/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "request_handoff",
        leadId,
        note: "Qualified by Marketing Team Admin — ready for Sales"
      })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast("Sales handoff requested! Waiting for Admin approval.");
      loadData();
    } else {
      showToast(data.error || "Failed to request handoff.");
    }
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/v1/rbac/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newMember, role: memberRole })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNewMember({ name: "", email: "", password: "" });
        setShowInviteModal(false);
        showToast(`Member invited: ${data.user.email}`);
        loadData();
      } else {
        showToast(data.error || "Failed to create member.");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleToggleMember = async (member) => {
    const res = await fetch("/api/v1/rbac/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: member.id, isActive: !member.isActive })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast(`${member.name} ${data.user.isActive ? "enabled" : "disabled"}`);
      loadData();
    } else {
      showToast(data.error || "Failed to update member.");
    }
  };

  const activeMembers = useMemo(
    () => members.filter((m) => m.isActive),
    [members]
  );

  const stageFilterOptions = isMarketing
    ? [
        { value: "new_leads", label: "New Leads" },
        { value: "callback", label: "Callback" },
        { value: "interest", label: "Interest" },
        { value: "pricing", label: "Pricing" }
      ]
    : [
        { value: "sales_new_leads", label: "New Leads" },
        { value: "sales_follow_ups", label: "Follow-ups" },
        { value: "sales_warm_up", label: "Warm-up" },
        { value: "sales_conversion", label: "Conversion" },
        { value: "deals_won", label: "Deals Won" },
        { value: "sales_lost", label: "Closed Lost" }
      ];

  const { unassignedDistLeads, assignedDistLeads } = useMemo(() => {
    const q = distSearch.trim().toLowerCase();
    const matches = (l) => {
      if (stageFilter !== "all" && l.stage !== stageFilter) return false;
      if (q) {
        const nameMatch = String(l.fullName || "").toLowerCase().includes(q);
        const companyMatch = String(l.companyName || "").toLowerCase().includes(q);
        const emailMatch = String(l.email || "").toLowerCase().includes(q);
        const stageMatch = String(l.stage || "").toLowerCase().includes(q);
        if (!nameMatch && !companyMatch && !emailMatch && !stageMatch) return false;
      }
      return true;
    };
    const filtered = leads.filter(matches);
    return {
      unassignedDistLeads: filtered.filter((l) => !l.assignedTo),
      assignedDistLeads: filtered.filter((l) => Boolean(l.assignedTo))
    };
  }, [leads, distSearch, stageFilter]);

  const openMemberModal = (lead, modalMode) => {
    setMemberModal({ lead, mode: modalMode });
    if (lead.assignedTo) {
      setSelectedMemberId(lead.assignedTo);
    } else if (activeMembers.length > 0) {
      setSelectedMemberId(activeMembers[0].id);
    } else {
      setSelectedMemberId("");
    }
  };

  const handleConfirmMemberModal = async () => {
    if (!memberModal || !selectedMemberId) return;
    setAssigningMember(true);
    try {
      await handleAssignMember(memberModal.lead.id, selectedMemberId);
      setMemberModal(null);
    } finally {
      setAssigningMember(false);
    }
  };

  return (
    <div className="w-full px-6 py-6 space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-semibold shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {mode === "distribution" && (
        <div className="w-full space-y-6">
          {/* Header matching img1 & img5 */}
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {isMarketing ? "Marketing" : "Sales"} Lead Distribution
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Distribute team leads to members
              {isMarketing ? " or request Sales handoff for qualified leads." : "."}
            </p>
          </div>

          {/* 2 Sub-Navigation Tabs: Unassigned Leads & Assigned Leads */}
          <div className="inline-flex items-center gap-2 bg-white p-1.5 rounded-xl border border-slate-200/80 shadow-2xs">
            <button
              type="button"
              onClick={() => setDistTab("unassigned")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                distTab === "unassigned"
                  ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
              }`}
            >
              <span>Unassigned Leads</span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  distTab === "unassigned"
                    ? "bg-white/20 text-white"
                    : "bg-teal-50 text-[#097391] border border-teal-200/70"
                }`}
              >
                {unassignedDistLeads.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setDistTab("assigned")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                distTab === "assigned"
                  ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
              }`}
            >
              <span>Assigned Leads</span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  distTab === "assigned"
                    ? "bg-white/20 text-white"
                    : "bg-teal-50 text-[#097391] border border-teal-200/70"
                }`}
              >
                {assignedDistLeads.length}
              </span>
            </button>
          </div>

          {/* Search & Stage Filter Bar matching img1 & img5 */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={distSearch}
                onChange={(e) => setDistSearch(e.target.value)}
                placeholder="Search by name, company, stage, or email..."
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#097391] focus:bg-white transition-all"
              />
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="relative">
                <select
                  value={stageFilter}
                  onChange={(e) => setStageFilter(e.target.value)}
                  className="h-9 appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-7 text-xs text-slate-700 font-medium focus:outline-none focus:border-[#097391] cursor-pointer"
                >
                  <option value="all">All Stages</option>
                  {stageFilterOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
              </div>

              <button
                type="button"
                onClick={loadData}
                className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#097391] ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Unassigned Leads Table matching img1 */}
          {distTab === "unassigned" && (
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 px-5 whitespace-nowrap">Name</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Company</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Stage</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Email</th>
                    <th className="py-3.5 px-5 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {unassignedDistLeads.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-400">
                        No unassigned leads remaining.
                      </td>
                    </tr>
                  ) : (
                    unassignedDistLeads.map((lead) => {
                      const badge = STAGE_LABEL_MAP[lead.stage] || {
                        label: String(lead.stage || "").replace(/_/g, " "),
                        className: "bg-slate-50 text-slate-700 border-slate-200"
                      };
                      return (
                        <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-5 font-semibold text-slate-900 whitespace-nowrap">
                            {lead.fullName}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                            {lead.companyName}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td
                            className="py-3.5 px-4 text-slate-500 max-w-[220px] truncate"
                            title={lead.email || ""}
                          >
                            {lead.email || "—"}
                          </td>
                          <td className="py-3.5 px-5 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openMemberModal(lead, "assign")}
                                className="px-3 py-1 rounded-lg border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                Assign Member
                              </button>
                              {isMarketing &&
                                (lead.handoffStatus === "requested" ? (
                                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
                                    Pending Approval
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleRequestHandoff(lead.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-teal-200 bg-teal-50/70 hover:bg-teal-100 text-[#097391] text-xs font-semibold transition-colors cursor-pointer"
                                  >
                                    <ArrowRightLeft className="w-3 h-3" />
                                    <span>Request Handoff</span>
                                  </button>
                                ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Assigned Leads Table matching img5 */}
          {distTab === "assigned" && (
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 px-5 whitespace-nowrap">Name</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Company</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Stage</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Assigned Member</th>
                    <th className="py-3.5 px-5 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {assignedDistLeads.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-400">
                        No assigned leads yet.
                      </td>
                    </tr>
                  ) : (
                    assignedDistLeads.map((lead) => {
                      const badge = STAGE_LABEL_MAP[lead.stage] || {
                        label: String(lead.stage || "").replace(/_/g, " "),
                        className: "bg-slate-50 text-slate-700 border-slate-200"
                      };
                      return (
                        <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-5 font-semibold text-slate-900 whitespace-nowrap">
                            {lead.fullName}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                            {lead.companyName}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-800 whitespace-nowrap">
                            {lead.assignedToName}
                          </td>
                          <td className="py-3.5 px-5 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openMemberModal(lead, "switch")}
                                className="px-3 py-1 rounded-lg border border-[#097391] bg-teal-50 hover:bg-teal-100 text-[#097391] text-xs font-semibold transition-colors cursor-pointer"
                              >
                                Switch Member
                              </button>
                              {isMarketing &&
                                (lead.handoffStatus === "requested" ? (
                                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
                                    Pending Approval
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleRequestHandoff(lead.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-teal-200 bg-teal-50/70 hover:bg-teal-100 text-[#097391] text-xs font-semibold transition-colors cursor-pointer"
                                  >
                                    <ArrowRightLeft className="w-3 h-3" />
                                    <span>Request Handoff</span>
                                  </button>
                                ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Assign / Switch Member Modal matching img4 */}
          {memberModal && (
            <div
              className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
              onClick={() => setMemberModal(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        isMarketing
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-teal-50 text-[#097391] border-teal-200"
                      }`}
                    >
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {memberModal.mode === "switch" ? "Switch" : "Assign to"}{" "}
                        {isMarketing ? "Marketing" : "Sales"} Member
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Select a {isMarketing ? "Marketing" : "Sales"} Member for{" "}
                        <strong className="text-slate-700">{memberModal.lead.fullName}</strong>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMemberModal(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                    aria-label="Close modal"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 space-y-2.5 max-h-72 overflow-y-auto">
                  {activeMembers.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">
                      No active {isMarketing ? "Marketing" : "Sales"} Members found.
                      Please invite one in the {isMarketing ? "Marketing" : "Sales"} Members tab.
                    </p>
                  ) : (
                    activeMembers.map((member) => {
                      const isSelected = selectedMemberId === member.id;
                      return (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => setSelectedMemberId(member.id)}
                          className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? "border-[#097391] bg-teal-50/60 shadow-2xs"
                              : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {member.name}
                            </p>
                            <p className="text-xs text-slate-500 truncate mt-0.5">
                              {member.email}
                            </p>
                          </div>
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                              isSelected
                                ? "bg-[#097391] border-[#097391] text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setMemberModal(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmMemberModal}
                    disabled={!selectedMemberId || assigningMember}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>
                      {assigningMember
                        ? "Saving..."
                        : memberModal.mode === "switch"
                          ? "Switch Member"
                          : "Assign Member"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {mode === "members" && (
        <div className="space-y-6">
          {/* Header matching img2 */}
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {isMarketing ? "Marketing" : "Sales"} Members
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Manage your {isMarketing ? "Marketing" : "Sales"} team members and monitor stage-wise analytics.
            </p>
          </div>

          {/* Search, Status Filter & Invite Member Bar (matching img2) */}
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

            <div className="grid grid-cols-2 gap-2.5 md:flex md:items-center md:gap-2.5 shrink-0">
              <div className="relative min-w-0">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full h-9 appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-7 text-xs text-slate-700 font-medium focus:outline-none focus:border-[#097391] cursor-pointer"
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
                className="h-9 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-xs font-bold shadow-xs cursor-pointer shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Invite Member</span>
              </button>
            </div>
          </div>

          {/* Full-width Members Table (matching img2) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
            <h3 className="text-sm font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#097391]" />
              <span>
                {isMarketing ? "Marketing" : "Sales"} Members ({filteredMembers.length})
              </span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                    <th className="py-2.5 pr-3">Name</th>
                    <th className="py-2.5 pr-3">Email</th>
                    <th className="py-2.5 pr-3">Assigned Leads</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((m) => {
                    const count = leads.filter((l) => l.assignedTo === m.id).length;
                    return (
                      <tr key={m.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
                        <td className="py-3 pr-3 font-semibold text-slate-900 whitespace-nowrap">
                          {m.name}
                        </td>
                        <td className="py-3 pr-3 text-slate-600 whitespace-nowrap">
                          {m.email}
                        </td>
                        <td className="py-3 pr-3 font-bold text-slate-800 whitespace-nowrap">
                          {count}
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-bold ${m.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-600"
                              }`}
                          >
                            {m.isActive ? "Active" : "Disabled"}
                          </span>
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleMember(m)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${m.isActive
                              ? "bg-red-50 text-red-600 hover:bg-red-100"
                              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                          >
                            {m.isActive ? (
                              <>
                                <UserX className="w-3 h-3" /> Disable
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3 h-3" /> Enable
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {!loading && filteredMembers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-400">
                        No matching team members found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Invite Member Modal */}
          {showInviteModal && (
            <div
              className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
              onClick={() => setShowInviteModal(false)}
            >
              <form
                onSubmit={handleCreateMember}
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
                      Invite a new {isMarketing ? "Marketing" : "Sales"} Team Member.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newMember.name}
                    onChange={(e) => setNewMember((p) => ({ ...p, name: e.target.value }))}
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
                    value={newMember.email}
                    onChange={(e) => setNewMember((p) => ({ ...p, email: e.target.value }))}
                    placeholder="member@company.com"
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
                    value={newMember.password}
                    onChange={(e) => setNewMember((p) => ({ ...p, password: e.target.value }))}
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
      )}
    </div>
  );
}
