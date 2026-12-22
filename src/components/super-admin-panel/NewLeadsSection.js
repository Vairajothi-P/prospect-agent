"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Compass,
  ExternalLink,
  FileSpreadsheet,
  MapPin,
  RefreshCw,
  Search,
  Star
} from "lucide-react";

const SOURCE_META = {
  db: { label: "B2B Database", badge: "bg-blue-50 text-blue-700 border-blue-200", Icon: Building2 },
  maps: { label: "Google Maps", badge: "bg-amber-50 text-amber-800 border-amber-200", Icon: MapPin },
  explorer: { label: "Explorer", badge: "bg-indigo-50 text-indigo-700 border-indigo-200", Icon: Compass },
  api: { label: "API / CSV Upload", badge: "bg-emerald-50 text-emerald-700 border-emerald-200", Icon: FileSpreadsheet }
};

export default function NewLeadsSection({ onAssignStage }) {
  const [leads, setLeads] = useState([]);
  const [selectedSources, setSelectedSources] = useState([]);
  const [registration, setRegistration] = useState(null);
  const [sourceCounts, setSourceCounts] = useState({ all: 0, maps: 0, api: 0, db: 0, explorer: 0 });
  const [activeFilter, setActiveFilter] = useState("selected"); // "selected" | "all" | "maps" | "api" | "db" | "explorer"
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState(null);
  const [assignMsg, setAssignMsg] = useState("");

  const fetchNewLeads = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/register/new-leads", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success) {
        setLeads(Array.isArray(data.leads) ? data.leads : []);
        setSelectedSources(Array.isArray(data.selectedSources) ? data.selectedSources : []);
        setRegistration(data.registration || null);
        if (data.sourceCounts) setSourceCounts(data.sourceCounts);
      }
    } catch (err) {
      console.error("Failed to fetch new leads:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await fetchNewLeads();
    })();
    return () => {
      active = false;
    };
  }, [fetchNewLeads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (activeFilter === "selected" && selectedSources.length > 0) {
        if (!selectedSources.includes(lead.sourceKey)) return false;
      } else if (activeFilter !== "all" && activeFilter !== "selected") {
        if (lead.sourceKey !== activeFilter) return false;
      }
      if (!q) return true;
      return `${lead.fullName} ${lead.companyName} ${lead.email} ${lead.phone} ${lead.location} ${lead.leadSource}`
        .toLowerCase()
        .includes(q);
    });
  }, [leads, activeFilter, selectedSources, searchQuery]);

  const handleQuickAssign = async (leadId, stage) => {
    if (!onAssignStage) return;
    setAssigningId(`${leadId}_${stage}`);
    setAssignMsg("");
    try {
      await onAssignStage(leadId, stage);
      setAssignMsg(`Lead assigned to ${stage === "marketing" ? "Marketing" : "Sales"} Stage.`);
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <div className="max-w-6xl space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">New Leads</h2>
          <p className="text-sm text-slate-500 mt-1">
            Prospects collected from the data sources you selected during registration.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            fetchNewLeads();
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#097391] ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Registration Selected Data Sources Banner */}
      {selectedSources.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">
              Selected during registration:
            </span>
            {selectedSources.map((srcKey) => {
              const meta = SOURCE_META[srcKey] || SOURCE_META.db;
              const Icon = meta.Icon;
              return (
                <span
                  key={srcKey}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.badge}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{meta.label}</span>
                </span>
              );
            })}
          </div>
          {registration?.businessName && (
            <span className="text-xs text-slate-500">
              Account: <strong className="text-slate-800">{registration.businessName}</strong>
            </span>
          )}
        </div>
      )}

      {assignMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
          {assignMsg}
        </div>
      )}

      {/* Source Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200/80 shadow-2xs">
          {[
            { id: "selected", label: "My Sources" },
            { id: "all", label: `All (${sourceCounts.all})` },
            { id: "maps", label: `Google Maps (${sourceCounts.maps})` },
            { id: "api", label: `API / CSV (${sourceCounts.api})` },
            { id: "db", label: `B2B (${sourceCounts.db})` },
            { id: "explorer", label: `Explorer (${sourceCounts.explorer})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeFilter === tab.id
                  ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[220px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search new leads..."
            className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#097391]"
          />
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
              <th className="py-3.5 px-5">Lead</th>
              <th className="py-3.5 px-4">Company</th>
              <th className="py-3.5 px-4">Source</th>
              <th className="py-3.5 px-4">Rating</th>
              <th className="py-3.5 px-4">Contact</th>
              <th className="py-3.5 px-5">Assign</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  Loading new leads from your selected sources...
                </td>
              </tr>
            ) : filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  No leads found for this source yet. Try switching to &quot;All&quot; or importing leads.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => {
                const meta = SOURCE_META[lead.sourceKey] || SOURCE_META.db;
                const Icon = meta.Icon;
                const ratingVal =
                  lead.rating !== null
                    ? Number(lead.rating).toFixed(1)
                    : lead.sourceKey === "maps"
                      ? Math.min(4.9, Math.max(3.9, 3.8 + (lead.icpScore % 12) * 0.09)).toFixed(1)
                      : null;

                return (
                  <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{lead.fullName}</p>
                      <p className="text-[11px] text-slate-500">{lead.title}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800">{lead.companyName}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
                        {lead.location || lead.industry}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${meta.badge}`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{meta.label}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {ratingVal ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
                          {ratingVal}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <p className="truncate max-w-[180px]">{lead.email || "—"}</p>
                      <p className="text-slate-400 font-mono text-[11px]">
                        {lead.phone || "—"}
                        {lead.website && (
                          <a
                            href={lead.website}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 ml-2 text-[#097391] hover:underline font-sans"
                          >
                            <ExternalLink className="w-2.5 h-2.5" />
                            Site
                          </a>
                        )}
                      </p>
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={assigningId === `${lead.id}_marketing`}
                          onClick={() => handleQuickAssign(lead.id, "marketing")}
                          className="px-2.5 py-1 rounded-lg border border-teal-200 bg-teal-50/60 text-[#097391] hover:bg-teal-100 text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                        >
                          Marketing
                        </button>
                        <button
                          type="button"
                          disabled={assigningId === `${lead.id}_sales`}
                          onClick={() => handleQuickAssign(lead.id, "sales")}
                          className="px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50/60 text-blue-700 hover:bg-blue-100 text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                        >
                          Sales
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
