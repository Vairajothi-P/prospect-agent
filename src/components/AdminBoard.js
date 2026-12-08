"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  Search,
  RefreshCw,
  Building2,
  TrendingUp,
  Briefcase,
  Check,
  X,
  Layers,
  Users
} from "lucide-react";

const STAGE_LABELS = {
  new_leads: "New Leads",
  callback: "Callback",
  interest: "Interest",
  pricing: "Pricing",
  sales_new_leads: "New Leads",
  sales_follow_ups: "Follow Ups",
  sales_warm_up: "Warm Up",
  sales_conversion: "Conversion"
};

export default function AdminBoard({ isDarkMode = false, onOpenMarketing, onOpenSales }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("all");
  const [filterTab, setFilterTab] = useState("all"); // "all" | "unassigned" | "marketing" | "sales" | "both"
  const [selectedIds, setSelectedIds] = useState([]);
  const [busyKey, setBusyKey] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const loadAssignments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/assign", { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.items)) {
        setItems(data.items);
      }
    } catch (err) {
      console.error("Failed to load admin assignments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/v1/admin/assign", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.items)) {
          setItems(data.items);
        }
      } catch (err) {
        console.error("Failed to fetch admin assignments:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const industries = useMemo(() => {
    const set = new Set(items.map((i) => i.industry).filter(Boolean));
    return Array.from(set).sort();
  }, [items]);

  const counts = useMemo(() => {
    const marketing = items.filter((i) => Boolean(i.marketingAssignment)).length;
    const sales = items.filter((i) => Boolean(i.salesAssignment)).length;
    const both = items.filter((i) => i.marketingAssignment && i.salesAssignment).length;
    const unassigned = items.filter((i) => !i.marketingAssignment && !i.salesAssignment).length;
    return { total: items.length, marketing, sales, both, unassigned };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (filterTab === "unassigned" && (item.marketingAssignment || item.salesAssignment)) return false;
      if (filterTab === "marketing" && !item.marketingAssignment) return false;
      if (filterTab === "sales" && !item.salesAssignment) return false;
      if (filterTab === "both" && (!item.marketingAssignment || !item.salesAssignment)) return false;
      if (selectedIndustry !== "all" && item.industry !== selectedIndustry) return false;
      if (!q) return true;
      return (
        (item.companyName || "").toLowerCase().includes(q) ||
        (item.fullName || "").toLowerCase().includes(q) ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.industry || "").toLowerCase().includes(q)
      );
    });
  }, [items, filterTab, selectedIndustry, searchQuery]);

  const runAssignment = async ({ prospectIds, target, action = "assign", label }) => {
    if (!prospectIds || prospectIds.length === 0 || busyKey) return;
    const key = `${prospectIds.join(",")}:${target}:${action}`;
    setBusyKey(key);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/v1/admin/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prospectIds, target, action })
      });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.items)) {
        setItems(data.items);
        setStatusMessage(label || "Updated prospect assignment.");
        if (prospectIds.length > 1) {
          setSelectedIds([]);
        }
      }
    } catch (err) {
      console.error("Failed to assign prospect:", err);
    } finally {
      setBusyKey(null);
    }
  };

  const toggleSelectAll = () => {
    const visibleIds = filteredItems.map((i) => i.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="flex-1 flex flex-col w-full max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-5 gap-4 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200/90 shadow-2xs"
          }`}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#097391]/10 text-[#097391] dark:bg-teal-950/60 dark:text-teal-300 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100">
              Admin — Split Prospects to Marketing &amp; Sales
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Assign Prospect AI Hub companies and decision-makers to{" "}
              <strong className="text-[#059669]">3. Marketing Stage</strong> or{" "}
              <strong className="text-[#097391]">4. Sales Stage</strong> (New Leads).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenMarketing && (
            <button
              type="button"
              onClick={onOpenMarketing}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 text-xs font-bold cursor-pointer"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>View Marketing ({counts.marketing})</span>
            </button>
          )}
          {onOpenSales && (
            <button
              type="button"
              onClick={onOpenSales}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-teal-200 bg-teal-50 text-[#097391] hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300 text-xs font-bold cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>View Sales ({counts.sales})</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Prospects", value: counts.total, icon: Users, accent: "text-slate-700 dark:text-slate-200" },
          { label: "Unassigned", value: counts.unassigned, icon: Layers, accent: "text-amber-600 dark:text-amber-400" },
          { label: "Marketing Assigned", value: counts.marketing, icon: TrendingUp, accent: "text-[#059669] dark:text-emerald-400" },
          { label: "Sales Assigned", value: counts.sales, icon: Briefcase, accent: "text-[#097391] dark:text-teal-400" }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-2xl border px-4 py-3 flex items-center justify-between ${isDarkMode
                ? "bg-slate-900 border-slate-800"
                : "bg-white border-slate-200/90 shadow-2xs"
                }`}
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  {card.label}
                </span>
                <span className={`text-xl font-black ${card.accent}`}>{card.value}</span>
              </div>
              <Icon className={`w-5 h-5 opacity-75 ${card.accent}`} />
            </div>
          );
        })}
      </div>

      {/* Toolbar: Filter Tabs, Search, Industry & Refresh */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: `All (${counts.total})` },
            { id: "unassigned", label: `Unassigned (${counts.unassigned})` },
            { id: "marketing", label: `Marketing (${counts.marketing})` },
            { id: "sales", label: `Sales (${counts.sales})` },
            { id: "both", label: `Both (${counts.both})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`h-8 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${filterTab === tab.id
                ? "bg-[#097391] text-white border-[#097391] shadow-xs"
                : isDarkMode
                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1 lg:max-w-xl justify-end">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company, contact, or industry..."
              className={`w-full h-9 pl-9 pr-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                ? "bg-slate-900 border-slate-800 text-slate-100 placeholder-slate-500"
                : "bg-white border-slate-200 text-slate-800 placeholder-slate-400"
                }`}
            />
          </div>

          <select
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            className={`h-9 px-3 rounded-xl border text-xs font-semibold focus:outline-none focus:border-teal-500 ${isDarkMode
              ? "bg-slate-900 border-slate-800 text-slate-200"
              : "bg-white border-slate-200 text-slate-700"
              }`}
          >
            <option value="all">All Industries</option>
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={loadAssignments}
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${isDarkMode
              ? "bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800"
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="rounded-xl border border-[#097391]/30 bg-[#097391]/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#097391] dark:text-teal-300">
            {selectedIds.length} {selectedIds.length === 1 ? "company" : "companies"} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={Boolean(busyKey)}
              onClick={() =>
                runAssignment({
                  prospectIds: selectedIds,
                  target: "marketing",
                  label: `Assigned ${selectedIds.length} prospect(s) to Marketing Stage.`
                })
              }
              className="h-8 px-3 rounded-lg bg-[#059669] hover:opacity-95 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              Send Selected to Marketing
            </button>
            <button
              type="button"
              disabled={Boolean(busyKey)}
              onClick={() =>
                runAssignment({
                  prospectIds: selectedIds,
                  target: "sales",
                  label: `Assigned ${selectedIds.length} prospect(s) to Sales Stage.`
                })
              }
              className="h-8 px-3 rounded-lg bg-[#097391] hover:opacity-95 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              Send Selected to Sales
            </button>
            <button
              type="button"
              disabled={Boolean(busyKey)}
              onClick={() =>
                runAssignment({
                  prospectIds: selectedIds,
                  target: "both",
                  label: `Assigned ${selectedIds.length} prospect(s) to both Marketing & Sales.`
                })
              }
              className="h-8 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              Assign to Both
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="h-8 px-2.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Status Toast */}
      {statusMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 px-3.5 py-2 text-xs font-semibold flex items-center justify-between">
          <span>{statusMessage}</span>
          <button type="button" onClick={() => setStatusMessage(null)} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Prospects Split Table */}
      <div
        className={`rounded-2xl border overflow-hidden ${isDarkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200/90 shadow-2xs"
          }`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr
                className={`border-b text-[10px] font-extrabold uppercase tracking-wider ${isDarkMode
                  ? "bg-slate-800/70 border-slate-800 text-slate-400"
                  : "bg-slate-50 border-slate-200 text-slate-500"
                  }`}
              >
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={
                      filteredItems.length > 0 &&
                      filteredItems.every((i) => selectedIds.includes(i.id))
                    }
                    onChange={toggleSelectAll}
                    className="rounded border-slate-300 cursor-pointer"
                  />
                </th>
                <th className="py-3 px-3">Company &amp; Industry</th>
                <th className="py-3 px-3">Prospect Contact</th>
                <th className="py-3 px-3">Current Assignment</th>
                <th className="py-3 px-4 text-right">Split / Assign Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-slate-400">
                    Loading prospect companies...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-slate-400">
                    No prospect companies match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const hasMkt = Boolean(item.marketingAssignment);
                  const hasSales = Boolean(item.salesAssignment);

                  return (
                    <tr
                      key={item.id}
                      className={
                        isDarkMode ? "hover:bg-slate-800/40" : "hover:bg-slate-50/80"
                      }
                    >
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(item.id)}
                          onChange={() => toggleSelectOne(item.id)}
                          className="rounded border-slate-300 cursor-pointer"
                        />
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-lg bg-[#097391]/10 text-[#097391] flex items-center justify-center shrink-0">
                            <Building2 className="w-4 h-4" />
                          </span>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-slate-100">
                              {item.companyName}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {item.industry || "B2B"} {item.location ? `• ${item.location}` : ""}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-800 dark:text-slate-200">
                          {item.fullName}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[220px]">
                          {item.title} {item.workEmail ? `• ${item.workEmail}` : ""}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {hasMkt && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                              <span>
                                Marketing: {STAGE_LABELS[item.marketingAssignment.stage] || "New Leads"}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  runAssignment({
                                    prospectIds: [item.id],
                                    target: "marketing",
                                    action: "unassign",
                                    label: `Removed ${item.companyName} from Marketing Stage.`
                                  })
                                }
                                title="Remove from Marketing"
                                className="hover:text-emerald-900 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          )}

                          {hasSales && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border border-teal-200 bg-teal-50 text-[#097391] dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                              <span>
                                Sales: {STAGE_LABELS[item.salesAssignment.stage] || "New Leads"}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  runAssignment({
                                    prospectIds: [item.id],
                                    target: "sales",
                                    action: "unassign",
                                    label: `Removed ${item.companyName} from Sales Stage.`
                                  })
                                }
                                title="Remove from Sales"
                                className="hover:text-teal-900 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          )}

                          {!hasMkt && !hasSales && (
                            <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                              Unassigned
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={hasMkt || Boolean(busyKey)}
                            onClick={() =>
                              runAssignment({
                                prospectIds: [item.id],
                                target: "marketing",
                                label: `${item.companyName} (${item.fullName}) assigned to Marketing Stage.`
                              })
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer disabled:cursor-default ${hasMkt
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 opacity-80 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                              : "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-800 dark:text-emerald-300"
                              }`}
                          >
                            {hasMkt && <Check className="w-3 h-3" />}
                            <span>Marketing</span>
                          </button>

                          <button
                            type="button"
                            disabled={hasSales || Boolean(busyKey)}
                            onClick={() =>
                              runAssignment({
                                prospectIds: [item.id],
                                target: "sales",
                                label: `${item.companyName} (${item.fullName}) assigned to Sales Stage.`
                              })
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer disabled:cursor-default ${hasSales
                              ? "border-teal-200 bg-teal-50 text-[#097391] opacity-80 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300"
                              : "border-teal-200 bg-white text-[#097391] hover:bg-teal-50 dark:border-teal-800 dark:bg-slate-800 dark:text-teal-300"
                              }`}
                          >
                            {hasSales && <Check className="w-3 h-3" />}
                            <span>Sales</span>
                          </button>

                          {(!hasMkt || !hasSales) && (
                            <button
                              type="button"
                              disabled={Boolean(busyKey)}
                              onClick={() =>
                                runAssignment({
                                  prospectIds: [item.id],
                                  target: "both",
                                  label: `${item.companyName} (${item.fullName}) assigned to both Marketing & Sales.`
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-700 dark:hover:bg-slate-600 cursor-pointer disabled:opacity-50"
                            >
                              Both
                            </button>
                          )}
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
    </div>
  );
}
