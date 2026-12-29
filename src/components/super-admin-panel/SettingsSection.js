"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function SettingsSection({
  settings,
  setSettings,
  settingsSavedMsg,
  onSaveSettings
}) {
  const [stageMenuOpen, setStageMenuOpen] = useState(false);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="text-sm text-slate-500 mt-1">
          Manage your profile and lead preferences.
        </p>
      </div>

      <form
        onSubmit={onSaveSettings}
        className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-2xs space-y-4"
      >
        <h3 className="text-sm font-bold text-slate-900">Profile</h3>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Admin name
          </label>
          <input
            type="text"
            value={settings.adminName}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, adminName: e.target.value }))
            }
            className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:border-[#097391]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Email
          </label>
          <input
            type="email"
            value={settings.email}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, email: e.target.value }))
            }
            className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:border-[#097391]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Default stage for new leads
          </label>
          <div className="relative w-full">
            <button
              type="button"
              onClick={() => setStageMenuOpen((v) => !v)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 flex items-center justify-between focus:outline-none focus:border-[#097391] cursor-pointer"
            >
              <span className="capitalize">{settings.defaultStage}</span>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 transition-transform ${
                  stageMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {stageMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setStageMenuOpen(false)}
                />
                <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-30 overflow-hidden">
                  {[
                    { value: "marketing", label: "Marketing" },
                    { value: "sales", label: "Sales" },
                    { value: "deal", label: "Deal" }
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setSettings((prev) => ({
                          ...prev,
                          defaultStage: opt.value
                        }));
                        setStageMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-sm transition-colors cursor-pointer ${
                        settings.defaultStage === opt.value
                          ? "bg-teal-50 text-[#097391] font-semibold"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-medium text-slate-700">
            Email me when a new lead arrives
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={settings.notifyOnNewLead}
            onClick={() =>
              setSettings((prev) => ({
                ...prev,
                notifyOnNewLead: !prev.notifyOnNewLead
              }))
            }
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
              settings.notifyOnNewLead ? "bg-[#097391]" : "bg-slate-200"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.notifyOnNewLead ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#097391] hover:bg-[#075f78] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Save settings
          </button>
          {settingsSavedMsg && (
            <span className="text-xs font-semibold text-[#0d9488]">
              Settings saved!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
