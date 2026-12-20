"use client";

import React, { useEffect, useState } from "react";
import { Check, UserCheck, Users, X } from "lucide-react";
import { STAGE_BADGE_MAP } from "./constants";

export default function LeadManagementSection({
  allLeadsTab,
  onTabChange,
  unassignedLeads,
  assignedLeads,
  searchFilterBar,
  onAssignStage,
  onOpenSwitchModal,
  onRemoveLead
}) {
  const [assignModal, setAssignModal] = useState(null); // { lead, team: "sales" | "marketing" }
  const [teamAdmins, setTeamAdmins] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [selectedAdminId, setSelectedAdminId] = useState("");
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    if (!assignModal) return;
    let active = true;
    const loadAdmins = async () => {
      setLoadingAdmins(true);
      setSelectedAdminId("");
      try {
        const res = await fetch("/api/v1/rbac/users", { cache: "no-store" });
        const data = await res.json();
        if (!active) return;
        if (res.ok && data.success) {
          const targetRole =
            assignModal.team === "sales" ? "sales_admin" : "marketing_admin";
          const list = (data.users || []).filter(
            (u) => u.role === targetRole && u.isActive
          );
          setTeamAdmins(list);
          if (list.length > 0) setSelectedAdminId(list[0].id);
        }
      } catch {
        if (active) setTeamAdmins([]);
      } finally {
        if (active) setLoadingAdmins(false);
      }
    };
    loadAdmins();
    return () => {
      active = false;
    };
  }, [assignModal]);

  const handleConfirmAssign = async () => {
    if (!assignModal || !selectedAdminId) return;
    setAssigning(true);
    try {
      await onAssignStage(assignModal.lead.id, assignModal.team, selectedAdminId);
      setAssignModal(null);
    } finally {
      setAssigning(false);
    }
  };
  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Lead Management</h2>
        <p className="text-sm text-slate-500 mt-1">
          Every lead pushed to the admin page. Assign a stage or remove a member.
        </p>
      </div>

      {/* 2 Sub-Navigation Tabs: Unassigned Leads & Assigned Leads */}
      <div className="inline-flex items-center gap-2 bg-white p-1.5 rounded-xl border border-slate-200/80 shadow-2xs">
        <button
          type="button"
          onClick={() => onTabChange("unassigned")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            allLeadsTab === "unassigned"
              ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
          }`}
        >
          <span>Unassigned Leads</span>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              allLeadsTab === "unassigned"
                ? "bg-white/20 text-white"
                : "bg-teal-50 text-[#097391] border border-teal-200/70"
            }`}
          >
            {unassignedLeads.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange("assigned")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            allLeadsTab === "assigned"
              ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
          }`}
        >
          <span>Assigned Leads</span>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              allLeadsTab === "assigned"
                ? "bg-white/20 text-white"
                : "bg-teal-50 text-[#097391] border border-teal-200/70"
            }`}
          >
            {assignedLeads.length}
          </span>
        </button>
      </div>

      {searchFilterBar}

      {allLeadsTab === "unassigned" && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                <th className="py-3.5 px-5">Name</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Company</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {unassignedLeads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No unassigned leads remaining.
                  </td>
                </tr>
              ) : (
                unassignedLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-slate-900 whitespace-nowrap">
                      {lead.name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {lead.role || "Decision Maker"}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {lead.company}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {lead.email}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAssignModal({ lead, team: "sales" })}
                          className="px-3 py-1 rounded-lg border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Move to Sales
                        </button>
                        <button
                          type="button"
                          onClick={() => setAssignModal({ lead, team: "marketing" })}
                          className="px-3 py-1 rounded-lg border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Move to Marketing
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveLead(lead.id)}
                          className="px-3 py-1 rounded-lg border border-red-600 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Remove Member
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {allLeadsTab === "assigned" && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                <th className="py-3 px-3 whitespace-nowrap">Name</th>
                <th className="py-3 px-3 whitespace-nowrap">Role</th>
                <th className="py-3 px-3 whitespace-nowrap">Company</th>
                <th className="py-3 px-3 whitespace-nowrap">Email</th>
                <th className="py-3 px-3 whitespace-nowrap">Stage</th>
                <th className="py-3 px-3 whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {assignedLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No assigned leads yet.
                  </td>
                </tr>
              ) : (
                assignedLeads.map((lead) => {
                  const badge = STAGE_BADGE_MAP[lead.stage] || STAGE_BADGE_MAP.marketing;
                  return (
                    <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-semibold text-slate-900 whitespace-nowrap">
                        {lead.name}
                      </td>
                      <td className="py-3 px-3 text-slate-600 max-w-[140px] truncate" title={lead.role || "Decision Maker"}>
                        {lead.role || "Decision Maker"}
                      </td>
                      <td className="py-3 px-3 text-slate-600 max-w-[150px] truncate" title={lead.company}>
                        {lead.company}
                      </td>
                      <td className="py-3 px-3 text-slate-500 max-w-[190px] truncate" title={lead.email}>
                        {lead.email}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenSwitchModal(lead)}
                            className="px-2.5 py-1 rounded-lg border border-[#097391] bg-teal-50 hover:bg-teal-100 text-[#097391] text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Switch Stage
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveLead(lead.id)}
                            className="px-2.5 py-1 rounded-lg border border-red-600 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Remove Member
                          </button>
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

      {/* Assign Lead to Sales / Marketing Admin Modal */}
      {assignModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAssignModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                    assignModal.team === "sales"
                      ? "bg-teal-50 text-[#097391] border-teal-200"
                      : "bg-emerald-50 text-emerald-700 border-emerald-200"
                  }`}
                >
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Assign to {assignModal.team === "sales" ? "Sales" : "Marketing"} Admin
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select a {assignModal.team === "sales" ? "Sales" : "Marketing"} Admin for{" "}
                    <strong className="text-slate-700">{assignModal.lead.name}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAssignModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-2.5 max-h-72 overflow-y-auto">
              {loadingAdmins ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  Loading {assignModal.team === "sales" ? "Sales" : "Marketing"} Admins...
                </p>
              ) : teamAdmins.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No active {assignModal.team === "sales" ? "Sales" : "Marketing"} Admins found.
                  Please invite one in the Team Admins section.
                </p>
              ) : (
                teamAdmins.map((admin) => {
                  const isSelected = selectedAdminId === admin.id;
                  return (
                    <button
                      key={admin.id}
                      type="button"
                      onClick={() => setSelectedAdminId(admin.id)}
                      className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#097391] bg-teal-50/60 shadow-2xs"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {admin.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {admin.email}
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
                onClick={() => setAssignModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAssign}
                disabled={!selectedAdminId || assigning}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>
                  {assigning
                    ? "Assigning..."
                    : `Assign to ${assignModal.team === "sales" ? "Sales" : "Marketing"}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
