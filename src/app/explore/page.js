"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Globe,
  Loader2,
  MapPin,
  Rocket,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Users
} from "lucide-react";

const AVATAR_INITIALS = ["AR", "NK", "SM", "PR", "DK", "ST"];

function ExploreWorkspaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlParam = searchParams.get("url") || "pibitech.com";

  const [data, setData] = useState(null);
  const [llmUsed, setLlmUsed] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [completedStep, setCompletedStep] = useState(0); // 0 -> 1 -> 2 -> 3 sequentially
  const [error, setError] = useState("");
  const [activeStep, setActiveStep] = useState(1); // 1 | 2 | 3
  const [showAllCompetitors, setShowAllCompetitors] = useState(false);
  const [changeUrlOpen, setChangeUrlOpen] = useState(false);
  const [newUrlInput, setNewUrlInput] = useState(urlParam);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/v1/explore/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: urlParam })
        });
        const json = await res.json();
        if (!active) return;
        if (!res.ok || !json.success) {
          setError(json.error || "Unable to analyze this website.");
        } else {
          setData(json.data);
          setLlmUsed(Boolean(json.llmUsed));
          setLogoError(false);
          setCompletedStep(0);
          setError("");
        }
      } catch {
        if (active) setError("Failed to analyze website.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [urlParam]);

  useEffect(() => {
    if (!data) return;
    const t1 = setTimeout(() => setCompletedStep(1), 650);
    const t2 = setTimeout(() => setCompletedStep(2), 1350);
    const t3 = setTimeout(() => setCompletedStep(3), 2050);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [data]);

  const renderStepBadge = (stepNum) => {
    if (completedStep >= stepNum) {
      return (
        <span className="w-4 h-4 rounded bg-[#097391] text-white flex items-center justify-center shrink-0">
          <Check className="w-3 h-3 stroke-[3]" />
        </span>
      );
    }
    if (completedStep === stepNum - 1) {
      return (
        <span className="w-4 h-4 rounded bg-[#e6f4f1] border border-[#097391]/30 text-[#097391] flex items-center justify-center shrink-0">
          <Loader2 className="w-3 h-3 animate-spin" />
        </span>
      );
    }
    return (
      <span className="w-4 h-4 rounded border border-slate-300 bg-white shrink-0" />
    );
  };

  const handleAnalyzeNewUrl = (e) => {
    e.preventDefault();
    const trimmed = newUrlInput.trim();
    if (!trimmed) return;
    setChangeUrlOpen(false);
    setLoading(true);
    setCompletedStep(0);
    router.push(`/explore?url=${encodeURIComponent(trimmed)}`);
  };

  const visibleCompetitors = data
    ? showAllCompetitors
      ? data.competitors
      : data.competitors.slice(0, 12)
    : [];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col font-sans">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/pibi-logo.png"
              alt="PiBi Prospect AI"
              className="h-7 w-auto object-contain"
            />
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
              Prospect AI
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {llmUsed && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e6f4f1] border border-[#097391]/25 text-[#097391] text-[11px] font-bold">
              <Sparkles className="w-3 h-3" />
              <span>AI Researched</span>
            </span>
          )}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#097391] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#097391] hover:bg-[#075f78] text-white text-xs font-bold transition-colors"
          >
            <span>Login</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-10 h-10 rounded-full border-3 border-[#097391] border-t-transparent animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-800">
            LLM Researching <span className="text-[#097391]">{urlParam}</span>...
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Analyzing company profile, competitors &amp; buyer campaigns.
          </p>
        </div>
      ) : error || !data ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <p className="text-sm font-bold text-red-600 mb-3">{error || "Website not found"}</p>
          <form onSubmit={handleAnalyzeNewUrl} className="flex items-center gap-2 max-w-md w-full">
            <input
              type="text"
              value={newUrlInput}
              onChange={(e) => setNewUrlInput(e.target.value)}
              placeholder="Paste website, e.g., pibitech.com"
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#097391]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#097391] hover:bg-[#075f78] text-white text-sm font-bold cursor-pointer transition-colors"
            >
              Analyze
            </button>
          </form>
        </div>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row max-w-[1400px] w-full mx-auto">
          {/* Left Sidebar (Matching Explee 3-Step Sidebar) */}
          <aside className="w-full lg:w-72 bg-white border-b lg:border-b-0 lg:border-r border-slate-200/90 p-5 flex flex-col gap-5 shrink-0">
            {/* Company Title + Live Logo + Live Badge */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-md bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 p-0.5">
                  {!logoError && (data.logoUrl || data.faviconUrl) ? (
                    <img
                      src={data.logoUrl || data.faviconUrl}
                      alt={data.companyName}
                      onError={() => setLogoError(true)}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Globe className="w-3.5 h-3.5 text-[#097391]" />
                  )}
                </span>
                <span className="text-sm font-extrabold text-slate-900 truncate">
                  {data.companyName}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold shrink-0">
                Live
              </span>
            </div>

            {/* Step 1: Research your company */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className={`w-full flex items-center gap-2 text-left text-xs font-bold px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${activeStep === 1 ? "bg-slate-100 text-slate-900" : "text-slate-700 hover:bg-slate-50"
                  }`}
              >
                {renderStepBadge(1)}
                <span>1. Research your company</span>
              </button>

              <p className="text-xs text-slate-600 leading-relaxed px-1">
                {data.summary}
              </p>

              <div className="space-y-1.5 text-[11px] px-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Employees</span>
                  <span className="font-semibold text-slate-800">{data.employees}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Location</span>
                  <span className="font-semibold text-slate-800">{data.location}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Traffic</span>
                  <span className="font-semibold text-[#097391]">{data.traffic}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setChangeUrlOpen((v) => !v)}
                className="w-full py-2 px-3 rounded-lg bg-[#097391] hover:bg-[#075f78] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Replace URL?
              </button>

              {changeUrlOpen && (
                <form onSubmit={handleAnalyzeNewUrl} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newUrlInput}
                    onChange={(e) => setNewUrlInput(e.target.value)}
                    placeholder="e.g., supabase.com"
                    className="flex-1 min-w-0 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#097391]"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1.5 rounded-lg bg-[#097391] hover:bg-[#075f78] text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    Go
                  </button>
                </form>
              )}

              <div className="px-1">
                <div className="flex items-center -space-x-1.5">
                  {AVATAR_INITIALS.map((init, i) => (
                    <span
                      key={init}
                      className={`w-6 h-6 rounded-md border border-white text-[9px] font-bold text-white flex items-center justify-center ${i % 3 === 0
                          ? "bg-[#097391]"
                          : i % 3 === 1
                            ? "bg-[#059669]"
                            : "bg-slate-700"
                        }`}
                    >
                      {init}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">and 11 more</p>
              </div>
            </div>

            {/* Step 2 & Step 3 */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className={`w-full flex items-center gap-2 text-left text-xs font-bold px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${activeStep === 2 ? "bg-slate-100 text-slate-900" : "text-slate-700 hover:bg-slate-50"
                  }`}
              >
                {renderStepBadge(2)}
                <span>2. Explore competitors</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className={`w-full flex items-center gap-2 text-left text-xs font-bold px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${activeStep === 3 ? "bg-slate-100 text-slate-900" : "text-slate-700 hover:bg-slate-50"
                  }`}
              >
                {renderStepBadge(3)}
                <span>3. Define campaigns</span>
              </button>

              <div className="space-y-1.5 pt-1">
                {data.campaigns.map((camp) => (
                  <button
                    key={camp.name}
                    type="button"
                    onClick={() => setActiveStep(3)}
                    className="w-full flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 hover:bg-slate-100/70 px-3 py-2 text-xs cursor-pointer transition-colors text-left"
                  >
                    <span className="font-semibold text-slate-700 truncate">{camp.name}</span>
                    <span className="text-slate-400 font-bold shrink-0">{camp.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Right Content */}
          <main className="flex-1 p-6 sm:p-8 lg:p-10">
            <div className="max-w-5xl">
              {/* Step 1: Research your company (Image 1) */}
              {activeStep === 1 && (
                <>
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-6">
                    Research your company
                  </h1>

                  {completedStep < 1 ? (
                    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-10 flex flex-col items-center justify-center text-center">
                      <Loader2 className="w-7 h-7 animate-spin text-[#097391] mb-3" />
                      <p className="text-sm font-bold text-slate-800">
                        Researching {data.companyName}...
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Gathering company profile, traffic trends &amp; keywords.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-6">
                      {/* Header Row */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-xl border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0 p-1.5">
                            {!logoError && (data.logoUrl || data.faviconUrl) ? (
                              <img
                                src={data.logoUrl || data.faviconUrl}
                                alt={data.companyName}
                                onError={() => setLogoError(true)}
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <Globe className="w-6 h-6 text-[#097391]" />
                            )}
                          </div>
                          <div>
                            <h2 className="text-lg font-extrabold text-slate-900">
                              {data.companyName}
                            </h2>
                            <p className="text-xs text-slate-400">{data.domain}</p>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 rounded-md bg-[#097391] px-2.5 py-1 text-xs font-bold text-white shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Found</span>
                        </span>
                      </div>

                      <p className="text-sm text-slate-700 leading-relaxed">
                        {data.summary}
                      </p>

                      {/* Stat Pills */}
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-700">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span>{data.employees} emp</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-700">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{data.location}</span>
                        </span>
                      </div>

                      {/* MONTHLY TRAFFIC */}
                      <div className="pt-2">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            MONTHLY TRAFFIC
                          </p>
                          <span className="text-xs font-bold text-[#097391]">
                            {data.traffic}
                          </span>
                        </div>

                        <div className="grid grid-cols-9 items-end gap-2 h-28 pt-4">
                          {(data.monthlyTrafficSeries || [12, 18, 34, 24, 42, 40, 68, 86, 52]).map(
                            (val, idx, arr) => {
                              const isLast = idx === arr.length - 1;
                              const lastTrafficLabel = String(data.traffic || "12K").split("/")[0];
                              const baseNum = Number(lastTrafficLabel.replace(/[^0-9.]/g, "")) || 12;
                              const suffix = lastTrafficLabel.replace(/[0-9.\s]/g, "") || "K";
                              const lastBarVal = Math.max(1, arr[arr.length - 1] || 1);
                              const barLabel = isLast
                                ? lastTrafficLabel
                                : `${Math.max(1, Math.round((val / lastBarVal) * baseNum))}${suffix}`;

                              return (
                                <div
                                  key={idx}
                                  className="group flex flex-col items-center justify-end h-full cursor-pointer"
                                >
                                  <span
                                    className={`text-[10px] font-bold text-[#097391] mb-1 transition-opacity ${isLast ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                      }`}
                                  >
                                    {barLabel}
                                  </span>
                                  <div
                                    className={`w-full rounded-t-sm transition-colors duration-150 ${isLast
                                        ? "bg-[#097391]"
                                        : "bg-slate-200/90 group-hover:bg-[#097391]"
                                      }`}
                                    style={{ height: `${Math.max(10, Math.min(100, val))}%` }}
                                  />
                                </div>
                              );
                            }
                          )}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5">
                          <span>May 2025</span>
                          <span>Sep 2026</span>
                        </div>
                      </div>

                      {/* KEYWORDS */}
                      <div className="pt-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                          KEYWORDS
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {(data.keywords || []).map((kw) => (
                            <span
                              key={kw}
                              className="rounded-md border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setActiveStep(2)}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#097391] hover:bg-[#075f78] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                        >
                          <span>Next: Explore competitors</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Step 2: Explore competitors (Image 2) */}
              {activeStep === 2 && (
                <>
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-6">
                    Explore competitors
                  </h1>

                  {completedStep < 2 ? (
                    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-10 flex flex-col items-center justify-center text-center">
                      <Loader2 className="w-7 h-7 animate-spin text-[#097391] mb-3" />
                      <p className="text-sm font-bold text-slate-800">
                        Exploring competitors for {data.companyName}...
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Mapping buyer search queries &amp; market competitors.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-7">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          YOUR PRODUCT
                        </p>
                        <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
                          {data.product.headline}
                        </h2>
                        <ul className="mt-3 space-y-2">
                          {data.product.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                            >
                              <Check className="w-4 h-4 text-[#097391] shrink-0 mt-0.5" />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                          HOW BUYERS SEARCH
                        </p>
                        <div className="flex flex-wrap gap-2.5">
                          {data.buyerSearches.map((phrase) => (
                            <span
                              key={phrase}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs font-medium text-slate-700"
                            >
                              <Search className="w-3.5 h-3.5 text-slate-400" />
                              <span>{phrase}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2.5 mb-3">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            COMPETITORS
                          </p>
                          <span className="inline-flex items-center gap-1 rounded bg-[#097391] px-2 py-0.5 text-[10px] font-bold text-white">
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>{data.competitors.length} found</span>
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                          {visibleCompetitors.map((comp) => (
                            <div
                              key={comp}
                              className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-2.5 hover:border-slate-300 transition-colors"
                            >
                              <img
                                src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(comp)}&sz=64`}
                                alt={comp}
                                className="w-5 h-5 rounded-md object-contain shrink-0 bg-white border border-slate-200/60 p-0.5"
                              />
                              <span className="text-xs font-medium text-slate-800 truncate">
                                {comp}
                              </span>
                            </div>
                          ))}
                        </div>

                        {data.competitors.length > 12 && (
                          <button
                            type="button"
                            onClick={() => setShowAllCompetitors((prev) => !prev)}
                            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            <span>
                              {showAllCompetitors
                                ? "Show less"
                                : `+${data.competitors.length - 12} more`}
                            </span>
                            {showAllCompetitors ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setActiveStep(3)}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#097391] hover:bg-[#075f78] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                        >
                          <span>Next: Define campaigns</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Step 3: Define campaigns (Image 3) */}
              {activeStep === 3 && (
                <>
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-6">
                    Define campaigns
                  </h1>

                  {completedStep < 3 ? (
                    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-10 flex flex-col items-center justify-center text-center">
                      <Loader2 className="w-7 h-7 animate-spin text-[#097391] mb-3" />
                      <p className="text-sm font-bold text-slate-800">
                        Defining ICP campaigns...
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Building target segments, pain points &amp; qualification criteria.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {data.campaigns.map((camp, idx) => {
                          const CampIcon =
                            idx === 0 ? TrendingUp : idx === 1 ? Rocket : Target;
                          return (
                            <div
                              key={camp.name}
                              className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 flex flex-col justify-between gap-4"
                            >
                              <div className="space-y-4">
                                <div className="flex items-center gap-2.5">
                                  <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                                    <CampIcon className="w-4 h-4" />
                                  </span>
                                  <h2 className="text-sm font-extrabold text-slate-900">
                                    {camp.name}
                                  </h2>
                                </div>

                                <div>
                                  <div className="flex items-baseline justify-between gap-2">
                                    <div className="flex items-baseline gap-1.5">
                                      <span className="text-2xl font-black text-slate-900">
                                        {camp.count}
                                      </span>
                                      <span className="text-xs text-slate-400">companies</span>
                                    </div>
                                    <span className="text-[11px] font-medium text-slate-400">
                                      {camp.marketSharePct}% of your market
                                    </span>
                                  </div>
                                  <div className="mt-2 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-[#097391] rounded-full"
                                      style={{
                                        width: `${Math.min(100, Math.max(10, camp.marketSharePct * 2.5))}%`
                                      }}
                                    />
                                  </div>
                                </div>

                                <p className="text-xs text-slate-700 leading-relaxed">
                                  {camp.description}
                                </p>

                                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                    PAIN
                                  </p>
                                  <p className="text-xs font-medium text-slate-700">
                                    {camp.pain}
                                  </p>
                                </div>

                                <div>
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                                    CRITERIA
                                  </p>
                                  <ul className="space-y-1.5">
                                    {(camp.criteria || []).map((cr) => (
                                      <li
                                        key={cr}
                                        className="flex items-start gap-2 text-xs text-slate-700"
                                      >
                                        <Check className="w-3.5 h-3.5 text-[#097391] shrink-0 mt-0.5" />
                                        <span>{cr}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>

                              <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                                {(camp.sampleCompanies || []).map((sample) => (
                                  <span
                                    key={sample}
                                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                                  >
                                    {sample}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-6 flex justify-end">
                        <Link
                          href="/login"
                          className="inline-flex items-center gap-2 rounded-xl bg-[#097391] hover:bg-[#075f78] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors"
                        >
                          <span>Launch Campaigns in Prospect AI</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </main>
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center text-sm text-slate-500">
          Loading website explorer...
        </div>
      }
    >
      <ExploreWorkspaceContent />
    </Suspense>
  );
}
