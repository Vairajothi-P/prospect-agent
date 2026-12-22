"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Zap,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Building2,
  Users,
  Target,
  Mail,
  ShieldCheck,
  Database,
  BarChart3,
  ExternalLink,
  ChevronRight,
  Globe,
  Briefcase,
  Layers,
  Bot,
  Search,
  Lock,
  Unlock,
  Check,
  BookOpen,
  Code,
  Settings,
  UserCheck,
  X
} from "lucide-react";

// Integration Brand Logos for Workflow Visual
function SalesforceLogo({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#00A1E0">
      <path d="M10.15 4.77a6.22 6.22 0 0 1 5.38 0 5.25 5.25 0 0 1 4.54 3.73 4.9 4.9 0 0 1 2.93 4.5 4.9 4.9 0 0 1-4.9 4.9h-14A4.1 4.1 0 0 1 0 13.8a4.1 4.1 0 0 1 2.37-3.69 5.8 5.8 0 0 1 3.2-5.06 6.3 6.3 0 0 1 4.58-.28Z" />
    </svg>
  );
}

function HubSpotLogo({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#FF7A59">
      <path d="M18.5 7.2a3 3 0 0 0-2.3-2.9V3.5a1.5 1.5 0 1 0-3 0v.8a3 3 0 0 0-2.3 2.9 3 3 0 0 0 1.2 2.4l-2 3.6a2.7 2.7 0 0 0-.9-.2 2.7 2.7 0 1 0 2.7 2.7 2.7 2.7 0 0 0-.2-1l2-3.6a3 3 0 0 0 1.2.2 3 3 0 0 0 1.2-.2l3.4 2a2 2 0 1 0 1.5-2.6l-3.4-2a3 3 0 0 0-.6-1.9M14.7 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z" />
    </svg>
  );
}

function SlackLogo({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#4A154B">
      <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z" />
    </svg>
  );
}

function buildStringPath(x1, y1, x2, y2) {
  const midX = (x1 + x2) / 2;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${midX.toFixed(1)} ${y1.toFixed(1)}, ${midX.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

const ORBIT_COMPANIES = [
  {
    id: "beatoven",
    name: "beatoven.ai",
    src: "/brands/beatoven.png",
    leftPct: 39.5,
    topPct: 11.0,
    sizePx: 52,
    pillPosition: "left",
    research: {
      icpScore: "94%",
      basicInfo: "Generative Audio • AI",
      recentNews: "Creator API v2 Launch",
      techStack: "PyTorch • Next.js • GCP",
      findingIcp: "Partnerships & CTO",
      icpProgress: 56,
      extraContacts: 5,
      highlight: "creator audio AI & tech-stack"
    }
  },
  {
    id: "longshot",
    name: "LongShot",
    src: "/brands/longshot.png",
    leftPct: 56.5,
    topPct: 27.0,
    sizePx: 54,
    wideWidthPx: 84,
    pillPosition: "bottom",
    research: {
      icpScore: "96%",
      basicInfo: "AI Content • Martech",
      recentNews: "FactGPT Enterprise",
      techStack: "TypeScript • HubSpot",
      findingIcp: "VP Marketing, Growth",
      icpProgress: 68,
      extraContacts: 6,
      highlight: "content automation & buyer intent"
    }
  },
  {
    id: "convin",
    name: "Convin",
    src: "/brands/convin.png",
    leftPct: 62.8,
    topPct: 50.0,
    sizePx: 70,
    pillPosition: "bottom",
    research: {
      icpScore: "99%",
      basicInfo: "Contact Center AI • SaaS",
      recentNews: "Voice AI Suite Rollout",
      techStack: "AWS • Python • Salesforce",
      findingIcp: "VP Sales & RevOps",
      icpProgress: 62,
      extraContacts: 8,
      highlight: "conversation intelligence & RevOps"
    }
  },
  {
    id: "listnr",
    name: "Listnr",
    src: "/brands/listnr.png",
    leftPct: 56.5,
    topPct: 73.0,
    sizePx: 52,
    pillPosition: "top",
    research: {
      icpScore: "92%",
      basicInfo: "AI Voice & TTS • SaaS",
      recentNews: "142+ Studio Languages",
      techStack: "Node.js • AWS • Stripe",
      findingIcp: "Director of Product",
      icpProgress: 50,
      extraContacts: 4,
      highlight: "voice synthesis & product growth"
    }
  },
  {
    id: "postify",
    name: "PostifyAI",
    src: "/brands/postify.png",
    leftPct: 39.5,
    topPct: 89.0,
    sizePx: 52,
    pillPosition: "left",
    research: {
      icpScore: "95%",
      basicInfo: "Social Growth AI • B2B",
      recentNews: "Agency Workflow Suite",
      techStack: "React • Tailwind • Vercel",
      findingIcp: "CMOs & Founders",
      icpProgress: 74,
      extraContacts: 7,
      highlight: "B2B social workflow & founder signals"
    }
  }
];

const RESEARCH_AVATARS = [
  { id: 1, bg: "#FEF3C7", skin: "#F1C27D", hair: "#4A2C2A", shirt: "#EA580C" },
  { id: 2, bg: "#E0E7FF", skin: "#8D5524", hair: "#1E1B4B", shirt: "#0D9488" },
  { id: 3, bg: "#FCE7F3", skin: "#FFDBAC", hair: "#7C2D12", shirt: "#2563EB" },
  { id: 4, bg: "#DCFCE7", skin: "#C68642", hair: "#1F2937", shirt: "#DB2777" },
  { id: 5, bg: "#F1F5F9", skin: "#F1C27D", hair: "#0F172A", shirt: "#334155" }
];

export default function LandingPage({ onLaunchProspectAI, onExploreHub, isDarkMode = false }) {
  const router = useRouter();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [urlSuggestions, setUrlSuggestions] = useState([]);
  const [showUrlDropdown, setShowUrlDropdown] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const urlSearchWrapperRef = useRef(null);
  const [activeWorkflowCard, setActiveWorkflowCard] = useState(0);
  const [selectedOrbitCompanyId, setSelectedOrbitCompanyId] = useState("convin");
  const orbitStageRef = useRef(null);
  const orbitCompanyRefs = useRef({});
  const researchAnchorRef = useRef(null);
  const [waveCoords, setWaveCoords] = useState(null);

  // Staggered Reveal Sequence: Step 1 -> Step 2 -> Step 3 (plays ONCE on arrival; replays only on button press)
  const [revealedCount, setRevealedCount] = useState(1);
  const [activeStep, setActiveStep] = useState(1);
  const workflowSectionRef = useRef(null);
  const timerRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  const startStepSequence = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRevealedCount(1); // Step 1 alone
    setActiveStep(1);

    timerRef.current = setTimeout(() => {
      setRevealedCount(2); // Step 2 reveals
      setActiveStep(2);

      timerRef.current = setTimeout(() => {
        setRevealedCount(3); // Step 3 reveals
        setActiveStep(3);

        // After Step 3 completes, settle all 3 cards permanently (NO auto-loop)
        timerRef.current = setTimeout(() => {
          setActiveStep(null);
        }, 1800);
      }, 1500);
    }, 1400);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Runs only ONE time when user reaches this section
        if (entries[0].isIntersecting && !hasAnimatedRef.current) {
          hasAnimatedRef.current = true;
          startStepSequence();
        }
      },
      { threshold: 0.2 }
    );

    if (workflowSectionRef.current) {
      observer.observe(workflowSectionRef.current);
    } else {
      hasAnimatedRef.current = true;
      startStepSequence();
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      observer.disconnect();
    };
  }, []);

  const activeOrbitCompany =
    ORBIT_COMPANIES.find((c) => c.id === selectedOrbitCompanyId) || ORBIT_COMPANIES[2];

  useEffect(() => {
    const q = websiteUrl.trim();
    if (q.length < 1) {
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/v1/explore/suggest?q=${encodeURIComponent(q)}`);
        const json = await res.json();
        if (active && json.success && Array.isArray(json.suggestions)) {
          setUrlSuggestions(json.suggestions);
          setActiveSuggestionIdx(-1);
        }
      } catch {
        // ignore autocomplete network error
      }
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [websiteUrl]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        urlSearchWrapperRef.current &&
        !urlSearchWrapperRef.current.contains(e.target)
      ) {
        setShowUrlDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleSelectWebsiteSuggestion = (domain) => {
    setWebsiteUrl(domain);
    setShowUrlDropdown(false);
    router.push(`/explore?url=${encodeURIComponent(domain)}`);
  };

  // Recompute wave string anchor points between the glowing selected company and Account Research panel
  useEffect(() => {
    const updateWave = () => {
      const stageEl = orbitStageRef.current;
      const companyEl = orbitCompanyRefs.current[selectedOrbitCompanyId];
      const anchorEl = researchAnchorRef.current;
      if (!stageEl || !companyEl || !anchorEl) return;

      const sRect = stageEl.getBoundingClientRect();
      const cRect = companyEl.getBoundingClientRect();
      const aRect = anchorEl.getBoundingClientRect();

      if (sRect.width === 0 || aRect.width === 0) return;

      const activeMeta =
        ORBIT_COMPANIES.find((c) => c.id === selectedOrbitCompanyId) || ORBIT_COMPANIES[2];
      const halfWidth = (activeMeta.wideWidthPx || activeMeta.sizePx) / 2;
      const centerX = cRect.left + cRect.width / 2 - sRect.left;
      const x1 = centerX + halfWidth + 6;
      const y1 = cRect.top + cRect.height / 2 - sRect.top;
      const x2 = aRect.left + aRect.width / 2 - sRect.left;
      const y2 = aRect.top + aRect.height / 2 - sRect.top;

      setWaveCoords({ x1, y1, x2, y2 });
    };

    const raf = requestAnimationFrame(updateWave);
    const t = setTimeout(updateWave, 260);
    window.addEventListener("resize", updateWave);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      window.removeEventListener("resize", updateWave);
    };
  }, [selectedOrbitCompanyId]);

  const accountResearchSteps = [
    {
      key: "info",
      label: "Basic company info",
      detail: activeOrbitCompany.research.basicInfo,
      Icon: Building2,
      progress: 100,
      done: true
    },
    {
      key: "news",
      label: "Recent company news",
      detail: activeOrbitCompany.research.recentNews,
      Icon: BookOpen,
      progress: 100,
      done: true
    },
    {
      key: "tech",
      label: "Company Tech-stack",
      detail: activeOrbitCompany.research.techStack,
      Icon: Code,
      progress: 100,
      done: true
    },
    {
      key: "icp",
      label: "Finding ICP at company",
      detail: activeOrbitCompany.research.findingIcp,
      Icon: UserCheck,
      progress: activeOrbitCompany.research.icpProgress,
      done: false
    }
  ];

  return (
    <div className="min-h-screen bg-[#fdfdfd] text-[#0f172a] flex flex-col font-sans selection:bg-[#059669] selection:text-white relative overflow-x-hidden">
      {/* Background Dot Texture & Multi-Corner Glow Effects (from reference) */}
      <div className="fixed inset-0 pointer-events-none -z-20 opacity-35 bg-[radial-gradient(#cbd5e1_0.75px,transparent_0.75px)] [background-size:24px_24px]" />
      <div className="fixed inset-0 pointer-events-none -z-10 opacity-80 [background-image:radial-gradient(at_0_0,#2563eb08_0,#0000_50%),radial-gradient(at_100%_0,#05966908_0,#0000_50%),radial-gradient(at_100%_100%,#2563eb08_0,#0000_50%),radial-gradient(at_0_100%,#05966908_0,#0000_50%)]" />

      {/* 1. Floating Pill Header (Matching https://landing-page-crm-eosin.vercel.app/) */}
      <header className="sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-xl px-5 py-3.5 shadow-lg shadow-slate-200/40">
            {/* Left: Brand Logo & Title */}
            <div className="w-full md:w-auto flex items-center justify-between">
              <div
                onClick={onLaunchProspectAI}
                className="flex items-center gap-3 cursor-pointer group select-none"
              >
                <div className="w-10 h-10 rounded-xl overflow-hidden shadow-xs border border-slate-100 flex items-center justify-center bg-white shrink-0">
                  <img
                    src="/pibi-logo.webp"
                    alt="Logo"
                    className="w-full h-full object-contain p-1 transition-transform group-hover:scale-105"
                  />
                </div>
                <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
                  Prospect AI
                </span>
              </div>
            </div>

            {/* Center: Navigation Links */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-semibold">
              <a href="#platform" className="text-slate-600 hover:text-[#059669] transition-colors">
                Platform
              </a>
              <a href="#features" className="text-slate-600 hover:text-[#059669] transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-slate-600 hover:text-[#059669] transition-colors">
                How It Works
              </a>
              <a href="#roi" className="text-slate-600 hover:text-[#059669] transition-colors">
                ROI &amp; Metrics
              </a>
              <a href="#testimonials" className="text-slate-600 hover:text-[#059669] transition-colors">
                Customers
              </a>
            </nav>

            {/* Right: Actions */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => router.push("/sign-in")}
                className="rounded-xl border border-[#097391]/30 bg-white hover:bg-teal-50/70 px-5 py-2.5 text-sm font-bold text-[#097391] shadow-2xs transition-all cursor-pointer active:scale-95"
                title="Sign in"
              >
                Sign in
              </button>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="rounded-xl bg-[#097391] hover:bg-[#075f78] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#097391]/25 hover:scale-105 transition-all cursor-pointer flex items-center gap-2 group active:scale-95"
                title="Login"
              >
                <span>Login</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Hero Section (Left-Aligned Editorial Typography + Right Concentric Orbit Rings) */}
      <section id="platform" className="relative overflow-hidden">
        {/* Top Hero Banner */}
        <div className="relative isolate pt-10 pb-12 sm:pt-14 sm:pb-16 overflow-hidden">
          {/* Clean Light Canvas + Right-Side Concentric Orbital Rings & Signal Dots */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
            <div className="absolute inset-0 bg-gradient-to-b from-[#f4f7fa] via-[#f8fafc] to-[#fdfdfd]" />
            <svg
              viewBox="0 0 720 560"
              className="hidden sm:block absolute right-0 top-0 h-full w-full md:w-[68%] opacity-90"
              preserveAspectRatio="xMaxYMid slice"
              fill="none"
            >
              {/* Concentric Orbital Rings */}
              <circle cx="650" cy="245" r="135" stroke="#e2e8f0" strokeWidth="1.2" />
              <circle cx="650" cy="245" r="215" stroke="#e2e8f0" strokeWidth="1.2" />
              <circle cx="650" cy="245" r="295" stroke="#e2e8f0" strokeWidth="1.2" />
              <circle cx="650" cy="245" r="375" stroke="#e2e8f0" strokeWidth="1.2" />
              <circle cx="650" cy="245" r="455" stroke="#e2e8f0" strokeWidth="1.2" />
              <circle cx="650" cy="245" r="535" stroke="#e2e8f0" strokeWidth="1.2" />

              {/* Highlighted Teal Arc Segments along the Rings */}
              <path
                d="M 412 315 A 295 295 0 0 0 475 428"
                stroke="#097391"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M 552 55 A 215 215 0 0 1 650 30"
                stroke="#097391"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Teal & Indigo Signal Nodes along Concentric Orbits */}
              <circle cx="350" cy="70" r="5.5" fill="#4f46e5" />
              <circle cx="490" cy="180" r="6" fill="#097391" />
              <circle cx="585" cy="82" r="7" fill="#097391" />
              <circle cx="242" cy="272" r="5.5" fill="#4f46e5" />
              <circle cx="428" cy="356" r="5.5" fill="#097391" />
              <circle cx="592" cy="396" r="5.5" fill="#4f46e5" />
            </svg>
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#fdfdfd]" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
            <div className="max-w-2xl">
              {/* Main Hero Headline (Left-Aligned) */}
              <h1 className="text-4xl sm:text-5xl md:text-[58px] font-black leading-[1.08] tracking-tight text-[#0f172a]">
                Turn Live Buying Signals into{" "}
                <span className="text-[#097391]">
                  Predictable Revenue Pipeline
                </span>
              </h1>

              {/* Subtitle */}
              <p className="mt-5 text-slate-600 max-w-xl text-base md:text-[17px] font-medium leading-relaxed">
                A unified platform that connects autonomous prospect discovery, waterfall enrichment, and multi-angle AI outreach into one powerful system. Scale faster and stay profitable.
              </p>

              {/* Explee-Style Website URL Search Bar + Live Autocomplete Dropdown */}
              <div ref={urlSearchWrapperRef} className="mt-7 max-w-md relative z-30">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (
                      showUrlDropdown &&
                      activeSuggestionIdx >= 0 &&
                      urlSuggestions[activeSuggestionIdx]
                    ) {
                      handleSelectWebsiteSuggestion(urlSuggestions[activeSuggestionIdx].domain);
                      return;
                    }
                    const cleaned = websiteUrl.trim();
                    if (!cleaned) return;
                    setShowUrlDropdown(false);
                    router.push(`/explore?url=${encodeURIComponent(cleaned)}`);
                  }}
                >
                  <div className="flex items-center rounded-xl border-2 border-[#0f172a] bg-white p-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] focus-within:border-[#059669] transition-colors">
                    <input
                      type="text"
                      value={websiteUrl}
                      onFocus={() => {
                        if (websiteUrl.trim().length >= 1) setShowUrlDropdown(true);
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setWebsiteUrl(val);
                        if (val.trim().length >= 1) {
                          setShowUrlDropdown(true);
                        } else {
                          setShowUrlDropdown(false);
                          setUrlSuggestions([]);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (!showUrlDropdown || urlSuggestions.length === 0) return;
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setActiveSuggestionIdx((prev) =>
                            prev < urlSuggestions.length - 1 ? prev + 1 : 0
                          );
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          setActiveSuggestionIdx((prev) =>
                            prev > 0 ? prev - 1 : urlSuggestions.length - 1
                          );
                        } else if (e.key === "Escape") {
                          setShowUrlDropdown(false);
                        }
                      }}
                      placeholder="Paste your website, e.g., pibitech.com"
                      className="flex-1 bg-transparent px-3.5 py-2 text-sm text-[#0f172a] placeholder:text-slate-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Analyze website"
                      className="w-10 h-10 rounded-lg bg-slate-100 hover:bg-[#059669] text-slate-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>

                {showUrlDropdown && urlSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden divide-y divide-slate-100">
                    {urlSuggestions.map((item, idx) => {
                      const isActive = idx === activeSuggestionIdx;
                      return (
                        <button
                          key={item.domain}
                          type="button"
                          onClick={() => handleSelectWebsiteSuggestion(item.domain)}
                          className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${isActive ? "bg-slate-100" : "hover:bg-slate-50"
                            }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={item.logo}
                              alt={item.name}
                              className="w-5 h-5 rounded object-contain shrink-0 bg-white border border-slate-100"
                            />
                            <span className="text-xs sm:text-sm font-bold text-[#0f172a] shrink-0">
                              {item.name}
                            </span>
                            <span className="text-xs text-slate-400 truncate">
                              {item.description}
                            </span>
                          </div>
                          <span className="text-xs text-slate-400 font-mono shrink-0">
                            {item.domain}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Hero CTAs */}
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => router.push("/register")}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#097391] hover:bg-[#075f78] text-white px-7 py-3.5 text-sm sm:text-base font-bold shadow-lg shadow-[#097391]/25 transition-all hover:scale-[1.02] cursor-pointer active:scale-95"
                >
                  <span>Launch Prospect AI</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => router.push("/register")}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 px-7 py-3.5 text-[#0f172a] text-sm sm:text-base font-bold shadow-2xs transition-all hover:border-slate-300 cursor-pointer active:scale-95"
                >
                  <Zap className="w-4 h-4 text-orange-500 fill-orange-500" />
                  <span>Explore</span>
                </button>
              </div>

              {/* Micro Stat Highlights with Left Border */}
              <div className="mt-10 flex flex-wrap items-center gap-8 md:gap-12 text-left">
                <div className="border-l-4 border-[#059669] pl-4">
                  <p className="text-2xl md:text-3xl font-black text-[#0f172a]">3x</p>
                  <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-widest">Pipeline Growth</p>
                </div>
                <div className="border-l-4 border-[#2563eb] pl-4">
                  <p className="text-2xl md:text-3xl font-black text-[#0f172a]">98%</p>
                  <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-widest">Verified Accuracy</p>
                </div>
                <div className="border-l-4 border-[#0f172a] pl-4">
                  <p className="text-2xl md:text-3xl font-black text-[#0f172a]">Zero</p>
                  <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-widest">Manual SDR Admin</p>
                </div>
              </div>
            </div>

            {/* Right: Floating Tilted Prospect AI Engine Card (Matching Img 1) */}
            <div className="hidden lg:flex items-center justify-center shrink-0 pr-2 xl:pr-6">
              <div className="w-[330px] rounded-2xl border border-slate-200/85 bg-white/95 backdrop-blur-md shadow-[0_18px_45px_rgba(15,23,42,0.08)] p-5 rotate-[2.5deg] hover:rotate-0 transition-transform duration-300">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0f172a]">
                    <Sparkles className="w-3.5 h-3.5 text-[#097391]" />
                    <span>Prospect AI Engine</span>
                  </span>
                  <span className="bg-[#e6f4f1] text-[#097391] text-[10.5px] font-bold px-2.5 py-0.5 rounded-full">
                    Live ICP Engine
                  </span>
                </div>

                <div className="mt-3.5 space-y-3">
                  {[
                    { initials: "ER", bg: "bg-[#097391]", name: "Elena Rostova", company: "CloudNova Systems", score: "98% ICP" },
                    { initials: "AP", bg: "bg-[#4f46e5]", name: "Arthur Pendelton", company: "Acme Corp", score: "95% ICP" },
                    { initials: "SL", bg: "bg-[#0f172a]", name: "Sarah Lin", company: "LogiFlow Logistics", score: "92% ICP" }
                  ].map((row) => (
                    <div key={row.initials} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`w-7 h-7 rounded-full ${row.bg} text-white text-[10px] font-extrabold flex items-center justify-center shrink-0`}>
                          {row.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0f172a] truncate">{row.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">{row.company}</p>
                        </div>
                      </div>
                      <span className="bg-[#e6f4f1] text-[#097391] text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shrink-0">
                        {row.score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Open Hero Showcase (Left Heading | Minimalist Node Graph | Compact Account Research Card) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14 sm:pt-8 sm:pb-20 text-left">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-6 xl:gap-10">
            {/* LEFT: Find ICP Heading + Subtitle */}
            <div className="lg:col-span-4 text-left flex flex-col justify-center">
              <h2 className="text-3xl sm:text-4xl font-black text-[#0f172a] leading-[1.12] tracking-tight">
                Find ICP companies and contacts
              </h2>
              <p className="mt-4 text-sm sm:text-[15px] text-slate-600 font-medium leading-relaxed max-w-sm">
                Stop spending hours searching LinkedIn. Prospect AI delivers accurate company and decision-maker data and automates account research to fuel your prospecting.
              </p>
            </div>

            {/* CENTER: Minimalist Connected Node Graph */}
            <div className="lg:col-span-4 flex items-center justify-center select-none">
              <div className="relative w-full max-w-[340px] aspect-square">
                {/* Subtle Network Connecting Lines */}
                <svg
                  viewBox="0 0 340 340"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  fill="none"
                >
                  {/* PiBi center (72, 178) to nodes */}
                  <line x1="72" y1="178" x2="116" y2="54" stroke="#e2e8f0" strokeWidth="1.2" />
                  <line x1="72" y1="178" x2="176" y2="114" stroke="#cbd5e1" strokeWidth="1.4" />
                  <line x1="72" y1="178" x2="264" y2="178" stroke="#e2e8f0" strokeWidth="1.2" strokeDasharray="3 3" />
                  <line x1="72" y1="178" x2="176" y2="250" stroke="#e2e8f0" strokeWidth="1.2" />
                  <line x1="72" y1="178" x2="112" y2="296" stroke="#e2e8f0" strokeWidth="1.2" />
                  <line x1="176" y1="114" x2="264" y2="178" stroke="#e2e8f0" strokeWidth="1.2" />
                  <line x1="264" y1="178" x2="176" y2="250" stroke="#e2e8f0" strokeWidth="1.2" />
                </svg>

                {/* Role Pills */}
                <span
                  className="absolute -translate-x-1/2 -translate-y-1/2 bg-[#e6f4f1] text-[#097391] text-[11px] font-semibold px-3 py-1 rounded-full pointer-events-none whitespace-nowrap"
                  style={{ left: "83%", top: "17%" }}
                >
                  Influencer
                </span>
                <span
                  className="absolute -translate-x-1/2 -translate-y-1/2 bg-[#e6f4f1] text-[#097391] text-[11px] font-semibold px-3 py-1 rounded-full pointer-events-none whitespace-nowrap"
                  style={{ left: "83%", top: "84%" }}
                >
                  Executive
                </span>

                {/* Central PiBi Node */}
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-white border-2 border-[#097391] shadow-xs flex items-center justify-center p-2 pointer-events-none z-10 overflow-hidden"
                  style={{ left: "21%", top: "52%" }}
                >
                  <img
                    src="/brands/pibi-orbit.png"
                    alt="PiBi"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>

                {/* 5 Interactive Company Nodes */}
                {[
                  { id: "beatoven", left: "34%", top: "16%", size: 48 },
                  { id: "longshot", left: "52%", top: "33.5%", size: 78 },
                  { id: "convin", left: "78%", top: "52%", size: 78 },
                  { id: "listnr", left: "52%", top: "73.5%", size: 60 },
                  { id: "postify", left: "33%", top: "87%", size: 54 }
                ].map((pos) => {
                  const company = ORBIT_COMPANIES.find((c) => c.id === pos.id);
                  if (!company) return null;
                  const isSelected = company.id === selectedOrbitCompanyId;

                  return (
                    <button
                      key={company.id}
                      type="button"
                      onClick={() => setSelectedOrbitCompanyId(company.id)}
                      title={`${company.name} — Click to preview Account Research`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 focus:outline-none ${isSelected
                        ? "z-20 border-2 border-[#097391] bg-white shadow-md scale-105"
                        : "z-10 border border-slate-200/90 bg-white shadow-xs hover:border-[#097391]/50 hover:scale-105"
                        }`}
                      style={{
                        left: pos.left,
                        top: pos.top,
                        width: `${pos.size}px`,
                        height: `${pos.size}px`
                      }}
                    >
                      <img
                        src={company.src}
                        alt={company.name}
                        className={
                          company.wideWidthPx
                            ? "w-[82%] h-[65%] object-contain pointer-events-none"
                            : "w-full h-full rounded-full object-cover pointer-events-none"
                        }
                      />

                      {isSelected && (
                        <span
                          className="absolute -top-1 -right-0.5 w-5 h-5 rounded-full bg-[#097391] text-white border-2 border-white flex items-center justify-center shadow-xs z-30"
                          aria-label="Matched ICP"
                        >
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}

                      {isSelected && (
                        <span className="absolute left-1/2 -translate-x-1/2 -bottom-7 inline-flex items-center bg-[#e6f4f1] text-[#097391] text-[10.5px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap z-30 pointer-events-none">
                          ICP Match
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Compact Account Research Card (Matching Img 1) */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_14px_40px_rgba(15,23,42,0.06)] p-6">
                {/* Top Row: Company Account + ICP Match Pill */}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-extrabold text-[#0f172a] leading-snug">
                    {activeOrbitCompany.name}
                    <br />
                    Account
                  </h3>
                  <span className="inline-flex items-center text-center bg-[#e6f4f1] text-[#097391] text-[11px] font-bold px-3 py-1.5 rounded-full leading-tight shrink-0">
                    Account Research •
                    <br />
                    {activeOrbitCompany.research.icpScore} ICP Match
                  </span>
                </div>

                {/* 4 Progress Steps */}
                <div className="mt-5 space-y-3.5">
                  {accountResearchSteps.map(({ key, label, detail, progress, done }) => (
                    <div key={key} className="space-y-1.5">
                      <div className="grid grid-cols-2 items-start gap-3 text-xs">
                        <span
                          className={
                            done
                              ? "text-slate-600 font-medium leading-snug"
                              : "text-[#097391] font-semibold leading-snug"
                          }
                        >
                          {label}
                        </span>
                        <span className="text-slate-500 font-medium text-left leading-snug">
                          {detail}
                          {done ? " ✓" : ""}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#097391] rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Divider & Summary */}
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <h4 className="text-base font-extrabold text-[#0f172a] leading-snug">
                    Automate account research
                  </h4>
                  <p className="mt-2 text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                    Skip manual research delays. Prospect AI delivers instant{" "}
                    {activeOrbitCompany.research.highlight} insights for{" "}
                    <strong className="text-slate-900 font-semibold">
                      {activeOrbitCompany.name}
                    </strong>{" "}
                    to accelerate your outreach.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Workflow Visualization (Features & Bento Section - Styling matching Section 2 of reference) */}
      <section id="features" className="py-12 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-10 max-w-3xl mx-auto">
            <span className="inline-block px-4 py-2 rounded-lg text-xs font-bold mb-4 bg-[#059669]/10 text-[#059669] border border-[#059669]/20 uppercase tracking-widest">
              Autonomous Intent Pipeline
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1e293b] leading-tight tracking-tight">
              Keep existing workflows intact. Prospect AI enriches your stack with live signals.
            </h2>
            <p className="mt-4 text-base md:text-lg text-slate-600 font-medium">
              Consolidate existing accounts, continuously enrich contacts with high-intent buying signals, and automatically trigger outreach across your revenue stack.
            </p>
          </div>

          {/* 3-Stage Pipeline Diagram (Responsive Grid: Zero Horizontal Clipping) */}
          <div className="relative flex flex-col xl:grid xl:grid-cols-[224px_48px_minmax(0,1fr)_24px_248px] 2xl:grid-cols-[248px_60px_minmax(0,1fr)_32px_272px] xl:items-center gap-4 xl:gap-2.5 2xl:gap-3.5 my-4">

            {/* STAGE 1 (LEFT): Centralize account data from multiple sources */}
            <div className="w-full min-w-0 flex flex-col">
              <div className="text-center xl:text-left mb-2">
                <span className="text-xs font-extrabold text-[#1e293b] block">
                  Centralize account data
                </span>
                <span className="text-[11px] font-medium text-slate-400 block">
                  from multiple sources
                </span>
              </div>

              <div className="bg-white rounded-2xl p-4 border-2 border-teal-500 ring-2 ring-teal-500/20 shadow-md hover:shadow-lg transition-all flex flex-col gap-3">
                {/* Integration Logos Row */}
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <div className="w-6 h-6 rounded-lg bg-sky-50 flex items-center justify-center p-1 shadow-2xs" title="Salesforce">
                    <SalesforceLogo className="w-4 h-4" />
                  </div>
                  <div className="w-6 h-6 rounded-lg bg-orange-50 flex items-center justify-center p-1 shadow-2xs" title="HubSpot">
                    <HubSpotLogo className="w-4 h-4" />
                  </div>
                  <div className="w-6 h-6 rounded-lg bg-slate-900 text-white font-black text-[9px] flex items-center justify-center shadow-2xs" title="Pipedrive">
                    P
                  </div>
                  <div className="w-6 h-6 rounded-lg bg-purple-50 flex items-center justify-center p-1 shadow-2xs" title="Slack">
                    <SlackLogo className="w-4 h-4" />
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-[#1e293b]">CRM &amp; Existing Leads</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    Automatically ingests existing accounts, cleans duplicates, and synchronizes status in real-time.
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5 text-[10.5px]">
                  <div className="flex items-center justify-between gap-1 text-slate-600 font-semibold">
                    <span>Database:</span>
                    <span className="text-[#059669] bg-[#059669]/10 px-1.5 py-0.5 rounded font-bold border border-[#059669]/20 whitespace-nowrap">
                      ✓ Dedup Active
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1 text-slate-600 font-semibold">
                    <span>Webhook:</span>
                    <span className="text-[#2563eb] bg-[#2563eb]/10 px-1.5 py-0.5 rounded font-bold border border-[#2563eb]/20 whitespace-nowrap">
                      200 OK Live
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* CONNECTOR 1: Flow into Center with Circular Node Icons */}
            <div className="hidden xl:flex items-center justify-center relative">
              <div className="flex flex-col items-center gap-1.5">
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100/90 rounded-lg border border-slate-200 shadow-2xs">
                  <div className="w-5 h-5 rounded bg-white border border-slate-200 flex items-center justify-center text-[#059669] shadow-2xs" title="Multi-Source Ingestion">
                    <Layers className="w-3 h-3" />
                  </div>
                  <div className="w-5 h-5 rounded bg-white border border-slate-200 flex items-center justify-center text-[#2563eb] shadow-2xs" title="Data Enrichment">
                    <Database className="w-3 h-3" />
                  </div>
                  <div className="w-5 h-5 rounded bg-white border border-slate-200 flex items-center justify-center text-amber-500 shadow-2xs" title="Signal Intelligence">
                    <Zap className="w-3 h-3" />
                  </div>
                  <div className="w-5 h-5 rounded bg-white border border-slate-200 flex items-center justify-center text-[#059669] shadow-2xs" title="ICP Qualification">
                    <Target className="w-3 h-3" />
                  </div>
                </div>
                {/* Connecting Line with Arrow */}
                <div className="flex items-center gap-0.5 text-[#059669]">
                  <div className="h-0.5 w-6 bg-[#097391] rounded-full" />
                  <ArrowRight className="w-3 h-3 text-[#059669] shrink-0" />
                </div>
              </div>
            </div>

            {/* STAGE 2 (CENTER): Enrich and prioritize contacts (Main Window Mockup) */}
            <div className="w-full min-w-0">
              <div className="text-center xl:text-left mb-2">
                <span className="text-xs font-extrabold text-[#1e293b] block">
                  Enrich and prioritize contacts
                </span>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Automated ICP matching with verified buying intent
                </span>
              </div>

              {/* Center Window Mockup with Teal Border */}
              <div className="bg-white rounded-2xl border-2 border-[#059669] shadow-lg overflow-hidden ring-4 ring-[#059669]/10">
                {/* Window Header */}
                <div className="bg-slate-50 px-3.5 py-2 border-b border-slate-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400 shrink-0" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
                    <span className="text-xs font-bold text-[#1e293b] ml-1.5 flex items-center gap-1 truncate">
                      <Sparkles className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                      <span className="truncate">Prospect AI Engine</span>
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-[#059669] bg-[#059669]/10 px-2 py-0.5 rounded-md border border-[#059669]/20 whitespace-nowrap shrink-0">
                    Live ICP Engine
                  </span>
                </div>

                {/* Window Body */}
                <div className="p-3 sm:p-3.5 flex flex-col gap-2.5">
                  <div className="text-center sm:text-left">
                    <h5 className="text-xs sm:text-sm font-extrabold text-[#1e293b]">
                      Consolidate accounts and build list with ICP contacts
                    </h5>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Matches multi-product personas against real-time verified company signals
                    </p>
                  </div>

                  {/* Micro Table of Enriched Contacts (Compact spacing fits container cleanly without desktop scrollbars) */}
                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/50">
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-100/70 text-[9.5px] font-extrabold text-slate-500 uppercase tracking-wider">
                          <th className="py-2 px-2 whitespace-nowrap">Contact</th>
                          <th className="py-2 px-2 whitespace-nowrap">Company</th>
                          <th className="py-2 px-2 whitespace-nowrap">Role</th>
                          <th className="py-2 px-1.5 text-center whitespace-nowrap">ICP Match</th>
                          <th className="py-2 px-2 text-right whitespace-nowrap">Intent Trigger</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 bg-white">
                        <tr className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2 px-2 font-bold text-[#1e293b] whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-[#097391] text-white font-extrabold text-[9px] flex items-center justify-center shrink-0">ER</span>
                              <span>Elena Rostova</span>
                            </div>
                          </td>
                          <td className="py-2 px-2 text-slate-700 font-semibold whitespace-nowrap">CloudNova Systems</td>
                          <td className="py-2 px-2 text-slate-500 whitespace-nowrap">VP of RevOps</td>
                          <td className="py-2 px-1.5 text-center whitespace-nowrap">
                            <span className="text-[10px] font-extrabold text-[#059669] bg-[#059669]/10 px-1.5 py-0.5 rounded border border-[#059669]/20 whitespace-nowrap">
                              98% ICP
                            </span>
                          </td>
                          <td className="py-2 px-2 text-right font-semibold text-[#059669] whitespace-nowrap">
                            🔥 Promoted (10m)
                          </td>
                        </tr>

                        <tr className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2 px-2 font-bold text-[#1e293b] whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-[#2563eb] text-white font-extrabold text-[9px] flex items-center justify-center shrink-0">AP</span>
                              <span>Arthur Pendelton</span>
                            </div>
                          </td>
                          <td className="py-2 px-2 text-slate-700 font-semibold whitespace-nowrap">Acme Corp</td>
                          <td className="py-2 px-2 text-slate-500 whitespace-nowrap">Target Lead</td>
                          <td className="py-2 px-1.5 text-center whitespace-nowrap">
                            <span className="text-[10px] font-extrabold text-[#059669] bg-[#059669]/10 px-1.5 py-0.5 rounded border border-[#059669]/20 whitespace-nowrap">
                              95% ICP
                            </span>
                          </td>
                          <td className="py-2 px-2 text-right font-semibold text-amber-600 whitespace-nowrap">
                            ⚡ $35M Series B
                          </td>
                        </tr>

                        <tr className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2 px-2 font-bold text-[#1e293b] whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-purple-600 text-white font-extrabold text-[9px] flex items-center justify-center shrink-0">SL</span>
                              <span>Sarah Lin</span>
                            </div>
                          </td>
                          <td className="py-2 px-2 text-slate-700 font-semibold whitespace-nowrap">LogiFlow Logistics</td>
                          <td className="py-2 px-2 text-slate-500 whitespace-nowrap">CIO</td>
                          <td className="py-2 px-1.5 text-center whitespace-nowrap">
                            <span className="text-[10px] font-extrabold text-[#059669] bg-[#059669]/10 px-1.5 py-0.5 rounded border border-[#059669]/20 whitespace-nowrap">
                              92% ICP
                            </span>
                          </td>
                          <td className="py-2 px-2 text-right font-semibold text-[#2563eb] whitespace-nowrap">
                            💼 Tech Eval RFQ
                          </td>
                        </tr>

                        <tr className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2 px-2 font-bold text-[#1e293b] whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-[#1e293b] text-white font-extrabold text-[9px] flex items-center justify-center shrink-0">MV</span>
                              <span>Marcus Vance</span>
                            </div>
                          </td>
                          <td className="py-2 px-2 text-slate-700 font-semibold whitespace-nowrap">DataScale IO</td>
                          <td className="py-2 px-2 text-slate-500 whitespace-nowrap">Director Product</td>
                          <td className="py-2 px-1.5 text-center whitespace-nowrap">
                            <span className="text-[10px] font-extrabold text-[#059669] bg-[#059669]/10 px-1.5 py-0.5 rounded border border-[#059669]/20 whitespace-nowrap">
                              90% ICP
                            </span>
                          </td>
                          <td className="py-2 px-2 text-right font-semibold text-slate-600 whitespace-nowrap">
                            👥 Hiring 12 SDRs
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Window Bottom Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-slate-500 font-medium whitespace-nowrap">
                      Showing 4 of <strong>1,420 Enriched ICP Contacts</strong>
                    </span>
                    <button
                      onClick={() => router.push("/register")}
                      className="text-xs font-bold text-[#059669] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <span>Launch Prospect AI</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CONNECTOR 2: Arrow leading into Action Cards */}
            <div className="hidden xl:flex items-center justify-center">
              <div className="flex items-center gap-0.5 text-[#059669]">
                <div className="h-0.5 w-3.5 2xl:w-5 bg-[#097391] rounded-full" />
                <ArrowRight className="w-3 h-3 text-[#059669] shrink-0" />
              </div>
            </div>

            {/* STAGE 3 (RIGHT): Action Cards Stack */}
            <div className="w-full min-w-0 flex flex-col">
              <div className="text-center xl:text-left mb-2">
                <span className="text-xs font-extrabold text-[#1e293b] block">
                  Actionable Revenue Handoff
                </span>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Click to switch action trigger
                </span>
              </div>

              {/* 3 Action Cards (Clickable Fan Carousel - Sized to fit cleanly inside container) */}
              <div className="flex flex-col gap-2.5">
                {/* Card 1: Push event-related lead data / signals */}
                <div
                  onClick={() => setActiveWorkflowCard(0)}
                  className={`rounded-2xl p-3.5 border-2 border-teal-500 transition-all cursor-pointer ${activeWorkflowCard === 0
                    ? "bg-white ring-2 ring-teal-500/35 shadow-lg z-10"
                    : "bg-white ring-1 ring-teal-500/15 shadow-sm hover:shadow-md"
                    }`}
                >
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                    <SalesforceLogo className="w-4 h-4" />
                    <HubSpotLogo className="w-4 h-4" />
                    <span className="w-4 h-4 rounded-full bg-slate-900 text-white font-black text-[9px] flex items-center justify-center">P</span>
                    <SlackLogo className="w-4 h-4" />
                  </div>
                  <h4 className="text-[13px] font-extrabold text-slate-900 mt-2 leading-snug">
                    Push event-related lead data/ signals to event attendees in your company
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    Instantly notifies assigned account owners with verified mobile numbers and LinkedIn URLs.
                  </p>
                </div>

                {/* Card 2: Send job change alerts for AEs/CSMs */}
                <div
                  onClick={() => setActiveWorkflowCard(1)}
                  className={`rounded-2xl p-3.5 border-2 border-teal-500 transition-all cursor-pointer ${activeWorkflowCard === 1
                    ? "bg-white ring-2 ring-teal-500/35 shadow-lg z-10"
                    : "bg-white ring-1 ring-teal-500/15 shadow-sm hover:shadow-md"
                    }`}
                >
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                    <SalesforceLogo className="w-4 h-4" />
                    <HubSpotLogo className="w-4 h-4" />
                    <span className="w-4 h-4 rounded-full bg-slate-900 text-white font-black text-[9px] flex items-center justify-center">P</span>
                  </div>
                  <h4 className="text-[13px] font-extrabold text-slate-900 mt-2 leading-snug">
                    Send job change alerts for AEs/ CSMs to follow up
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    Monitors former champions joining target accounts to accelerate warm intro opportunities.
                  </p>
                </div>

                {/* Card 3: Send audience list and contacts for marketing campaigns */}
                <div
                  onClick={() => setActiveWorkflowCard(2)}
                  className={`rounded-2xl p-3.5 border-2 border-teal-500 transition-all cursor-pointer ${activeWorkflowCard === 2
                    ? "bg-white ring-2 ring-teal-500/35 shadow-lg z-10"
                    : "bg-white ring-1 ring-teal-500/15 shadow-sm hover:shadow-md"
                    }`}
                >
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                    <SalesforceLogo className="w-4 h-4" />
                    <HubSpotLogo className="w-4 h-4" />
                    <span className="w-4 h-4 rounded-full bg-slate-900 text-white font-black text-[9px] flex items-center justify-center">P</span>
                  </div>
                  <h4 className="text-[13px] font-extrabold text-slate-900 mt-2 leading-snug">
                    Send audience list and contacts for marketing &amp; SDR campaigns
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    Deploys high-converting multi-angle AI Scribe pitches directly into your outbound cadence.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. How It Works (3 Steps Sequence - Exact Design & Palette from Reference) */}
      <section
        id="how-it-works"
        ref={workflowSectionRef}
        className="py-16 sm:py-20 bg-white/60 border-t border-slate-100 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="inline-block px-4 py-2 rounded-lg text-xs font-bold mb-4 bg-[#059669]/10 text-[#059669] border border-[#059669]/20 uppercase tracking-widest">
              Workflow Sequence
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1e293b] tracking-tight leading-tight">
              From Company Setup to Booked Meetings in 3 Steps
            </h2>
            <p className="mt-4 text-base md:text-lg text-slate-600 font-medium">
              Designed for revenue leaders, founders, and SDR teams who want predictable pipeline without complexity.
            </p>
          </div>

          {/* 3 Step Cards */}
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch pt-2 min-h-[380px]">

            {/* Step 1 */}
            <div
              className={`relative rounded-3xl p-7 sm:p-8 border transition-all duration-500 ease-out flex flex-col justify-between overflow-hidden ${activeStep === 1
                ? "bg-white border-[#097391] shadow-lg shadow-[#097391]/10"
                : "bg-white border-slate-200/90 shadow-sm hover:border-[#097391]/50 hover:shadow-md"
                }`}
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl font-black text-xl flex items-center justify-center bg-[#097391] text-white shadow-sm shadow-[#097391]/25">
                    1
                  </div>

                  <span className="text-[11px] font-black tracking-widest uppercase px-3 py-1 rounded-full border bg-[#e6f4f1] text-[#097391] border-[#097391]/20">
                    Step 01
                  </span>
                </div>

                <h4 className="text-xl font-black text-[#1e293b]">
                  Setup Company &amp; Products
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-medium">
                  Enter your company profile, website, and portfolio. Select your target industries, buyer roles, locations, and customer tiers.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-1.5 text-xs font-semibold text-[#097391]">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#097391] stroke-[3]" />
                  <span>Target Industries &amp; Personas</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#097391] stroke-[3]" />
                  <span>Multi-Product ICP Matrix</span>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div
              className={`relative rounded-3xl p-7 sm:p-8 border transition-all duration-500 ease-out flex flex-col justify-between overflow-hidden ${revealedCount >= 2
                ? "opacity-100 translate-y-0 " +
                (activeStep === 2
                  ? "bg-white border-[#097391] shadow-lg shadow-[#097391]/10"
                  : "bg-white border-slate-200/90 shadow-sm hover:border-[#097391]/50 hover:shadow-md")
                : "opacity-0 translate-y-4 pointer-events-none invisible md:visible"
                }`}
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl font-black text-xl flex items-center justify-center bg-[#097391] text-white shadow-sm shadow-[#097391]/25">
                    2
                  </div>

                  <span className="text-[11px] font-black tracking-widest uppercase px-3 py-1 rounded-full border bg-[#e6f4f1] text-[#097391] border-[#097391]/20">
                    Step 02
                  </span>
                </div>

                <h4 className="text-xl font-black text-[#1e293b]">
                  Match ICP &amp; Buying Signals
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-medium">
                  Prospect AI dynamically scans 450M+ verified profiles matching your criteria, filtering by job change triggers and live funding alerts.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-1.5 text-xs font-semibold text-[#097391]">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#097391] stroke-[3]" />
                  <span>Real-Time Job Change Triggers</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#097391] stroke-[3]" />
                  <span>98% High-Intent ICP Score</span>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div
              className={`relative rounded-3xl p-7 sm:p-8 border transition-all duration-500 ease-out flex flex-col justify-between overflow-hidden ${revealedCount >= 3
                ? "opacity-100 translate-y-0 " +
                (activeStep === 3
                  ? "bg-white border-[#097391] shadow-lg shadow-[#097391]/10"
                  : "bg-white border-slate-200/90 shadow-sm hover:border-[#097391]/50 hover:shadow-md")
                : "opacity-0 translate-y-4 pointer-events-none invisible md:visible"
                }`}
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl font-black text-xl flex items-center justify-center bg-[#097391] text-white shadow-sm shadow-[#097391]/25">
                    3
                  </div>

                  <span className="text-[11px] font-black tracking-widest uppercase px-3 py-1 rounded-full border bg-[#e6f4f1] text-[#097391] border-[#097391]/20">
                    Step 03
                  </span>
                </div>

                <h4 className="text-xl font-black text-[#1e293b]">
                  Generate Pitches &amp; Sync CRM
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-medium">
                  Review tailored AI Scribe outreach angles. Push verified contacts directly to your CRM with automatic duplicate skipping and owner routing.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-1.5 text-xs font-semibold text-[#097391]">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#097391] stroke-[3]" />
                  <span>3 Tailored AI Scribe Angles</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#097391] stroke-[3]" />
                  <span>100% Clean CRM Deduplication</span>
                </div>
              </div>
            </div>

          </div>

          {/* Sequential Step Progress Tracker */}
          <div className="flex items-center justify-center gap-3 mt-8">
            <span className="text-xs font-bold text-slate-400">Sequence Progress:</span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((stepNum) => (
                <div
                  key={stepNum}
                  className={`h-2.5 rounded-full transition-all duration-500 ${revealedCount >= stepNum
                    ? "w-8 bg-[#097391]"
                    : "w-2.5 bg-slate-200"
                    }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Numbers & ROI Section (Button Color Container) */}
      <section id="roi" className="pt-6 pb-6 sm:pt-8 sm:pb-8 bg-transparent">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#097391] rounded-3xl p-8 sm:p-12 text-white shadow-2xl border border-teal-600/40 relative overflow-hidden">
            {/* Subtle inner decorative glows */}
            <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-emerald-400/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-white/20">
              <div className="pt-4 md:pt-0">
                <div className="text-3xl sm:text-5xl font-black text-white tracking-tight">450M+</div>
                <div className="text-xs sm:text-sm font-semibold text-teal-100 mt-2">Verified Decision-Makers</div>
              </div>
              <div className="pt-4 md:pt-0 md:pl-6">
                <div className="text-3xl sm:text-5xl font-black text-white tracking-tight">3.8x</div>
                <div className="text-xs sm:text-sm font-semibold text-teal-100 mt-2">Response Rate Increase</div>
              </div>
              <div className="pt-4 md:pt-0 md:pl-6">
                <div className="text-3xl sm:text-5xl font-black text-white tracking-tight">&lt; 15s</div>
                <div className="text-xs sm:text-sm font-semibold text-teal-100 mt-2">Signal to Outreach</div>
              </div>
              <div className="pt-4 md:pt-0 md:pl-6">
                <div className="text-3xl sm:text-5xl font-black text-white tracking-tight">100%</div>
                <div className="text-xs sm:text-sm font-semibold text-teal-100 mt-2">CRM Deduplication</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Testimonials Section (Styled like Section 3 of reference) */}
      <section id="testimonials" className="scroll-mt-28 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl sm:text-4xl font-extrabold text-[#1e293b] mb-10">
            What customers say
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <blockquote className="p-8 rounded-2xl bg-white border border-slate-200 text-left shadow-lg relative overflow-hidden group transition-all hover:shadow-xl">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#059669]/5 rounded-full -mr-12 -mt-12 group-hover:bg-[#059669]/10 transition-colors" />
              <p className="text-slate-700 text-lg italic leading-relaxed font-medium relative z-10">
                &ldquo;PiBi Prospect AI scaled our qualified pipeline 3x in 60 days. The automated buying signal alerts and instant multi-angle AI pitches are a dream for our SDR team.&rdquo;
              </p>
              <footer className="mt-6 text-base font-bold text-[#1e293b] relative z-10">
                — Elena R., <span className="text-[#059669] font-bold">VP of Revenue Operations</span>
              </footer>
            </blockquote>

            <blockquote className="p-8 rounded-2xl bg-white border border-slate-200 text-left shadow-lg relative overflow-hidden group transition-all hover:shadow-xl">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#2563eb]/5 rounded-full -mr-12 -mt-12 group-hover:bg-[#2563eb]/10 transition-colors" />
              <p className="text-slate-700 text-lg italic leading-relaxed font-medium relative z-10">
                &ldquo;Beautiful UI and 100% clean CRM deduplication. Our reps spend zero time manually scouring LinkedIn and enter every sales call with tailored context.&rdquo;
              </p>
              <footer className="mt-6 text-base font-bold text-[#1e293b] relative z-10">
                — Marcus V., <span className="text-[#2563eb] font-bold">Head of Global Sales</span>
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* 8. Final High-Impact CTA Banner */}
      <section id="demo" className="mt-4 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#097391] rounded-3xl p-10 md:p-14 text-center shadow-2xl relative overflow-hidden border border-teal-600/40">
            {/* Corner glowing blur orbs */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-400/15 rounded-full -ml-32 -mb-32 blur-3xl pointer-events-none" />

            <h3 className="text-3xl md:text-4xl font-bold text-white relative z-10">
              Ready to grow with PiBi Prospect AI?
            </h3>
            <p className="mt-4 text-teal-100 max-w-xl mx-auto relative z-10 font-medium leading-relaxed">
              Setup your company profile in under 2 minutes and start discovering verified high-intent prospects right now. Join high-performing revenue teams already scaling with PiBi.
            </p>
            <div className="mt-8 relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => router.push("/register")}
                className="inline-flex items-center gap-3 rounded-xl bg-white hover:bg-slate-100 text-[#097391] px-8 py-3.5 font-black shadow-2xl transform-gpu hover:scale-105 transition-all cursor-pointer active:scale-95 border border-white"
              >
                <span>Launch Prospect AI ↗</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Clean Modern Multi-Column Footer (Matching Reference Footer) */}
      <footer className="px-6 py-14 border-t border-slate-200 bg-white/60 backdrop-blur-sm" id="footer">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-4">
            <h3 className="text-xs tracking-[0.2em] text-slate-400 uppercase font-black">Contact</h3>
            <p className="text-xl font-extrabold text-[#1e293b]">business@pibitech.com</p>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <button onClick={onLaunchProspectAI} className="text-[#059669] font-bold hover:underline underline-offset-4 cursor-pointer">
                Get Started
              </button>
              <span className="text-slate-200">/</span>
              <a href="https://www.pibitech.com" target="_blank" rel="noreferrer" className="text-slate-500 font-bold hover:underline underline-offset-4">
                Company Website
              </a>
            </div>
          </div>

          <div className="space-y-4 md:border-x border-slate-100 md:px-10">
            <h3 className="text-xs tracking-[0.2em] text-slate-400 uppercase font-black">Platform</h3>
            <div className="flex flex-col gap-2.5 text-sm">
              <button onClick={onLaunchProspectAI} className="text-slate-600 font-semibold hover:text-[#059669] transition-colors text-left cursor-pointer">
                Company Onboarding &amp; ICP Setup
              </button>
              <button onClick={onExploreHub} className="text-slate-600 font-semibold hover:text-[#059669] transition-colors text-left cursor-pointer">
                Live Prospect Hub &amp; Signals
              </button>
            </div>
          </div>

          <div className="space-y-4 md:text-right">
            <h3 className="text-xs tracking-[0.2em] text-slate-400 uppercase font-black">Follow</h3>
            <a
              href="https://in.linkedin.com/company/pi-bi-technologies"
              target="_blank"
              rel="noreferrer"
              className="text-xl font-extrabold text-[#2563eb] hover:text-[#059669] transition-colors inline-block"
            >
              LinkedIn ↗
            </a>
            <p className="text-xs text-slate-400">
              &copy; {new Date().getFullYear()} Pi-Bi info Technologies LLP. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Team Selection Modal (Marketing vs Sales -> opens dedicated login page) */}
      {isLoginModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
          onClick={() => setIsLoginModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 text-left relative animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Close login modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0fdf4] border border-[#bbf7d0] px-2.5 py-0.5 text-[11px] font-bold text-[#15803d]">
                <Sparkles className="w-3 h-3 text-[#16a34a]" />
                <span>Workspace Login</span>
              </span>
              <h3 className="mt-2.5 text-xl font-black text-[#0f172a]">
                Select Your Role
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Choose Super Admin, Admin, Marketing, or Sales to open your login page.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setIsLoginModalOpen(false);
                  router.push("/login/super-admin");
                }}
                className="w-full flex items-center justify-between gap-4 rounded-xl border border-slate-200 hover:border-indigo-600 bg-slate-50/60 hover:bg-indigo-50/70 p-4 transition-all cursor-pointer group text-left"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/10 text-indigo-600 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0f172a] group-hover:text-indigo-600 transition-colors">
                      Super Admin
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Monitoring, Audit Logs &amp; Admin Management
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLoginModalOpen(false);
                  router.push("/login/admin");
                }}
                className="w-full flex items-center justify-between gap-4 rounded-xl border border-slate-200 hover:border-slate-900 bg-slate-50/60 hover:bg-slate-100/80 p-4 transition-all cursor-pointer group text-left"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-900/10 text-slate-900 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0f172a] transition-colors">
                      Admin
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Continue to Admin Login (Company Profile &amp; Hub)
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLoginModalOpen(false);
                  router.push("/login/marketing");
                }}
                className="w-full flex items-center justify-between gap-4 rounded-xl border border-slate-200 hover:border-[#059669] bg-slate-50/60 hover:bg-[#f0fdf4]/70 p-4 transition-all cursor-pointer group text-left"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0f172a] group-hover:text-[#059669] transition-colors">
                      Marketing Team
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Continue to Marketing Team Login
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#059669] group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsLoginModalOpen(false);
                  router.push("/login/sales");
                }}
                className="w-full flex items-center justify-between gap-4 rounded-xl border border-slate-200 hover:border-[#097391] bg-slate-50/60 hover:bg-[#e6f4f1]/60 p-4 transition-all cursor-pointer group text-left"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#097391]/10 text-[#097391] flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0f172a] group-hover:text-[#097391] transition-colors">
                      Sales Team
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Continue to Sales Team Login
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#097391] group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
