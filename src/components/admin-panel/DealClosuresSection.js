"use client";

import React from "react";

export default function DealClosuresSection({
  dealLeads,
  searchFilterBar,
  onMoveBackFromDeal,
  onRemoveLead
}) {
  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Deal Closures</h2>
        <p className="text-sm text-slate-500 mt-1">
          Leads converted to deals from marketing or sales.
        </p>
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
              <th className="py-3.5 px-4">Converted from</th>
              <th className="py-3.5 px-4">Deal status</th>
              <th className="py-3.5 px-5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
            {dealLeads.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-400">
                  No converted deals yet.
                </td>
              </tr>
            ) : (
              dealLeads.map((lead) => (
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
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-[#097391] border border-teal-200">
                      {lead.convertedFrom === "marketing"
                        ? "Marketing stage"
                        : "Sales stage"}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {lead.levelStatus === "Lost" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
                        Deal Lost
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Deal Won
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onMoveBackFromDeal(lead.id)}
                        className="px-2.5 py-1 rounded-lg border border-teal-200 bg-teal-50/40 text-[#097391] hover:bg-teal-50 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Move back
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveLead(lead.id)}
                        className="px-2.5 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
