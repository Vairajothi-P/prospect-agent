"use client";

import React from "react";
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
  return (
    <div className="max-w-6xl space-y-6">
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
                          onClick={() => onAssignStage(lead.id, "sales")}
                          className="px-3 py-1 rounded-lg border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Move to Sales
                        </button>
                        <button
                          type="button"
                          onClick={() => onAssignStage(lead.id, "marketing")}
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
                <th className="py-3.5 px-5">Name</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Company</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Stage</th>
                <th className="py-3.5 px-5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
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
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenSwitchModal(lead)}
                            className="px-3 py-1 rounded-lg border border-[#097391] bg-teal-50 hover:bg-teal-100 text-[#097391] text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Switch Stage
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
