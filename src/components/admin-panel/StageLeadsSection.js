"use client";

import React from "react";
import { LEVEL_STATUS_BADGE_MAP } from "./constants";

export default function StageLeadsSection({
  title,
  subtitle,
  emptyMessage,
  defaultLevelStatus,
  leads,
  searchFilterBar,
  onOpenSwitchModal,
  onRemoveLead
}) {
  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
      </div>

      {searchFilterBar}

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
              <th className="py-3.5 px-5">Name</th>
              <th className="py-3.5 px-4">Role</th>
              <th className="py-3.5 px-4">Company</th>
              <th className="py-3.5 px-4">Email</th>
              <th className="py-3.5 px-4">Level Status</th>
              <th className="py-3.5 px-5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
            {leads.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              leads.map((lead) => {
                const levelClass =
                  LEVEL_STATUS_BADGE_MAP[lead.levelStatus] ||
                  LEVEL_STATUS_BADGE_MAP["New Leads"];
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
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${levelClass}`}
                      >
                        {lead.levelStatus || defaultLevelStatus}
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
    </div>
  );
}
