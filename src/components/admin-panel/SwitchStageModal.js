"use client";

import React, { useEffect, useState } from "react";
import { Check, UserCheck, Users, X } from "lucide-react";

export default function SwitchStageModal({
  lead,
  onClose,
  onMoveToUnassigned,
  onSwitchStage
}) {
  const [step, setStep] = useState("confirm"); // "confirm" | "select_admin"
  const [teamAdmins, setTeamAdmins] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [selectedAdminId, setSelectedAdminId] = useState("");
  const [assigning, setAssigning] = useState(false);

  const isCurrentlyMarketing = lead?.stage === "marketing";
  const targetTeam = isCurrentlyMarketing ? "sales" : "marketing";
  const otherStageLabel = isCurrentlyMarketing ? "Sales Stage" : "Marketing Stage";

  useEffect(() => {
    if (!lead) return;
    setStep("confirm");
    setSelectedAdminId("");
    setTeamAdmins([]);
  }, [lead]);

  useEffect(() => {
    if (!lead || step !== "select_admin") return;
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
            targetTeam === "sales" ? "sales_admin" : "marketing_admin";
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
  }, [lead, step, targetTeam]);

  if (!lead) return null;

  const handleConfirmAssign = async () => {
    if (!selectedAdminId) return;
    setAssigning(true);
    try {
      await onSwitchStage(lead.id, selectedAdminId);
    } finally {
      setAssigning(false);
    }
  };

  if (step === "select_admin") {
    return (
      <div
        className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                  targetTeam === "sales"
                    ? "bg-teal-50 text-[#097391] border-teal-200"
                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                }`}
              >
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Assign to {targetTeam === "sales" ? "Sales" : "Marketing"} Admin
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select a {targetTeam === "sales" ? "Sales" : "Marketing"} Admin for{" "}
                  <strong className="text-slate-700">{lead.name}</strong>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-2.5 max-h-72 overflow-y-auto">
            {loadingAdmins ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                Loading {targetTeam === "sales" ? "Sales" : "Marketing"} Admins...
              </p>
            ) : teamAdmins.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No active {targetTeam === "sales" ? "Sales" : "Marketing"} Admins found.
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
              onClick={onClose}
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
                  : `Assign to ${targetTeam === "sales" ? "Sales" : "Marketing"}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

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
            onClick={() => setStep("select_admin")}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            Move to {otherStageLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
