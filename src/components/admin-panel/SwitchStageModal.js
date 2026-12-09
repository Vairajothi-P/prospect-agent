"use client";

import React from "react";

export default function SwitchStageModal({
  lead,
  onClose,
  onMoveToUnassigned,
  onSwitchStage
}) {
  if (!lead) return null;

  const isCurrentlyMarketing = lead.stage === "marketing";
  const otherStageLabel = isCurrentlyMarketing ? "Sales Stage" : "Marketing Stage";

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-md w-full p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Switch Lead Stage</h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
            Move <span className="font-semibold text-slate-900">{lead.name}</span> (
            {lead.company}) to{" "}
            <span className="font-semibold text-[#097391]">{otherStageLabel}</span> or
            move back to{" "}
            <span className="font-semibold text-slate-900">Unassigned Leads</span>?
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onMoveToUnassigned(lead.id)}
            className="px-3.5 py-2 rounded-xl border border-amber-600 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Move to Unassigned
          </button>
          <button
            type="button"
            onClick={() => onSwitchStage(lead.id)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            Move to {otherStageLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
