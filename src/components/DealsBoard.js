"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  CheckCircle2,
  Building2,
  Mail,
  Phone,
  DollarSign,
  Tag,
  X,
  Trash2,
  Award,
  XCircle
} from "lucide-react";

export default function DealsBoard({ isDarkMode = false }) {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [dealFilter, setDealFilter] = useState("won"); // "won" | "lost"
  const [selectedDeal, setSelectedDeal] = useState(null);

  const loadDeals = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/marketing-stages?board=deals", { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.leads)) {
        setDeals(data.leads);
      }
    } catch (err) {
      console.error("Failed to fetch won deals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/v1/marketing-stages?board=deals", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.leads)) {
          setDeals(data.leads);
        }
      } catch (err) {
        console.error("Failed to load deals:", err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const wonCount = useMemo(
    () => deals.filter((d) => d.stage === "deals_won").length,
    [deals]
  );

  const lostCount = useMemo(
    () => deals.filter((d) => d.stage === "sales_lost").length,
    [deals]
  );

  const filteredDeals = useMemo(() => {
    const targetStage = dealFilter === "lost" ? "sales_lost" : "deals_won";
    const byStatus = deals.filter((d) => d.stage === targetStage);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return byStatus;
    return byStatus.filter(
      (d) =>
        (d.fullName || "").toLowerCase().includes(q) ||
        (d.companyName || "").toLowerCase().includes(q) ||
        (d.email || "").toLowerCase().includes(q) ||
        (d.phone || "").toLowerCase().includes(q)
    );
  }, [deals, dealFilter, searchQuery]);

  const handleDeleteDeal = async (id) => {
    try {
      const res = await fetch(`/api/v1/marketing-stages/${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDeals((prev) => prev.filter((d) => d.id !== id));
        if (selectedDeal?.id === id) setSelectedDeal(null);
      }
    } catch (err) {
      console.error("Failed to remove deal:", err);
    }
  };

  return (
    <div className="flex-1 flex flex-col w-full max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-5 gap-4 animate-in fade-in duration-200">
      {/* Toolbar: Search, Count Pill & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search won deals by name, company, email, or phone..."
            className={`w-full h-9 pl-9 pr-3 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-teal-500 transition-all ${isDarkMode
              ? "bg-slate-900 border-slate-800 text-slate-100 placeholder-slate-500"
              : "bg-white border-slate-200 text-slate-800 placeholder-slate-400"
              }`}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setDealFilter("won")}
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${dealFilter === "won"
              ? "border-emerald-300 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
              : isDarkMode
                ? "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Won Deals: {wonCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setDealFilter("lost")}
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${dealFilter === "lost"
              ? "border-rose-300 bg-rose-50 text-rose-700 ring-2 ring-rose-500/20 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
              : isDarkMode
                ? "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>Lost Deals: {lostCount}</span>
          </button>

          <button
            type="button"
            onClick={loadDeals}
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${isDarkMode
              ? "bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800"
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Deals Grid */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center py-20 text-xs font-medium text-slate-400">
          Loading won deals...
        </div>
      ) : filteredDeals.length === 0 ? (
        <div
          className={`flex-1 rounded-2xl border border-dashed flex flex-col items-center justify-center text-center py-20 px-4 ${isDarkMode
            ? "border-slate-800 bg-slate-900/40 text-slate-400"
            : "border-slate-200 bg-white/70 text-slate-500"
            }`}
        >
          {dealFilter === "lost" ? (
            <>
              <XCircle className="w-10 h-10 text-rose-500/70 mb-3" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                No Lost Deals yet
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Leads closed with the &quot;Closed&quot; button in Conversion will appear here as Lost Deals.
              </p>
            </>
          ) : (
            <>
              <Award className="w-10 h-10 text-emerald-500/70 mb-3" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                No Won Deals yet
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Move a lead to Conversion in Sales Stage and click &quot;Push to Deals&quot; to close it as Won here.
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredDeals.map((deal) => {
            const isLost = deal.stage === "sales_lost";
            return (
            <div
              key={deal.id}
              onClick={() => setSelectedDeal(deal)}
              className={`rounded-2xl border p-4 transition-all cursor-pointer flex flex-col gap-3 ${isDarkMode
                ? isLost
                  ? "bg-slate-900 border-slate-800 hover:border-rose-700"
                  : "bg-slate-900 border-slate-800 hover:border-emerald-700"
                : isLost
                  ? "bg-white border-slate-200/90 shadow-2xs hover:shadow-md hover:border-rose-300"
                  : "bg-white border-slate-200/90 shadow-2xs hover:shadow-md hover:border-emerald-300"
                }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-full text-white font-black text-xs flex items-center justify-center shrink-0 ${isLost
                      ? "bg-gradient-to-br from-rose-500 to-slate-600"
                      : "bg-gradient-to-br from-[#059669] to-[#097391]"
                      }`}
                  >
                    {(deal.fullName || "D").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
                      {deal.fullName}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {deal.title || "Decision Maker"}
                    </p>
                  </div>
                </div>

                {isLost ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300 shrink-0">
                    <XCircle className="w-3 h-3" />
                    <span>Lost • Closed</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Won • Closed</span>
                  </span>
                )}
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 truncate">
                  <Building2 className="w-3.5 h-3.5 text-[#097391] shrink-0" />
                  <span className="font-semibold truncate">{deal.companyName}</span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{deal.email || "Not provided"}</span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{deal.phone || "Not provided"}</span>
                </div>
                {deal.quoteAmount && (
                  <div className="flex items-center gap-2 truncate text-emerald-600 dark:text-emerald-400 font-bold">
                    <DollarSign className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{deal.quoteAmount}</span>
                  </div>
                )}
              </div>
            </div>
            );
          })}
        </div>
      )}

      {/* Deal Detail Modal */}
      {selectedDeal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className={`rounded-2xl border w-full max-w-md shadow-2xl overflow-hidden my-auto ${isDarkMode
              ? "bg-slate-900 border-slate-800 text-slate-100"
              : "bg-white border-slate-200 text-slate-900"
              }`}
          >
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full text-white font-black text-sm flex items-center justify-center shrink-0 ${selectedDeal.stage === "sales_lost"
                    ? "bg-gradient-to-br from-rose-500 to-slate-600"
                    : "bg-gradient-to-br from-[#059669] to-[#097391]"
                    }`}
                >
                  {(selectedDeal.fullName || "D").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-extrabold truncate">{selectedDeal.fullName}</h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${selectedDeal.stage === "sales_lost"
                        ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        }`}
                    >
                      {selectedDeal.stage === "sales_lost" ? "Lost • Closed" : "Won • Closed"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {selectedDeal.title} • {selectedDeal.companyName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleDeleteDeal(selectedDeal.id)}
                  className="p-2 rounded-xl border border-red-200/80 dark:border-red-900/60 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                  title="Delete Deal"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDeal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#097391] shrink-0" />
                <span>{selectedDeal.email || "Not provided"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#097391] shrink-0" />
                <span>{selectedDeal.phone || "Not provided"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-[#097391] shrink-0" />
                <span>{selectedDeal.companyName}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Tag className="w-4 h-4 text-[#097391] shrink-0" />
                <span>{selectedDeal.industry || "General"}</span>
              </div>
              {selectedDeal.quoteAmount && (
                <div className="flex items-center gap-2.5 font-bold text-emerald-600 dark:text-emerald-400">
                  <DollarSign className="w-4 h-4 shrink-0" />
                  <span>{selectedDeal.quoteAmount}</span>
                </div>
              )}
              {selectedDeal.note && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  {selectedDeal.note}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
