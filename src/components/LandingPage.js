"use client";

import React, { useState, useEffect, useRef } from "react";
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
  RotateCcw,
  BookOpen,
  Code,
  Settings,
  UserCheck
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
                    src="/pibi-logo.png"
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
                onClick={onLaunchProspectAI}
                className="rounded-xl bg-[#097391] hover:bg-[#075f78] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#097391]/25 hover:scale-105 transition-all cursor-pointer flex items-center gap-2 group active:scale-95"
                title="Launch Prospect AI Platform"
              >
                <Sparkles className="w-4 h-4 text-cyan-200 transition-transform group-hover:rotate-12" />
                <span>Launch Prospect AI</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Hero Section (Blurred CRM Banner + Boxless Open ICP Orbit Showcase) */}
      <section id="platform" className="relative -mt-[86px] overflow-hidden">
        {/* Top Hero Banner (inset-0 backdrop covers only top headline, CTAs & stats cleanly) */}
        <div className="relative isolate pt-[124px] pb-14 sm:pt-[140px] sm:pb-16 overflow-hidden">
          {/* Blurred CRM Pipeline, Customer Nodes & Revenue Analytics Backdrop */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
            <img
              src="/hero-crm.jpg"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center blur-[3px] scale-[1.03] saturate-[1.12]"
            />
            {/* Focused Center Contrast Vignette so text pops sharply while CRM Kanban cards & pipeline charts remain clearly visible */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#071729]/30 via-transparent to-[#071729]/25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(7,23,41,0.58)_0%,rgba(7,23,41,0.22)_58%,rgba(7,23,41,0.08)_100%)]" />
            {/* Smooth Fade into #fdfdfd right above the Open Showcase */}
            <div className="absolute inset-x-0 bottom-0 h-28 sm:h-36 bg-gradient-to-b from-transparent via-[#fdfdfd]/85 to-[#fdfdfd]" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
            {/* Main Hero Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-black leading-tight tracking-tight text-white max-w-5xl text-balance drop-shadow-[0_4px_22px_rgba(0,0,0,0.45)]">
              Turn Live Buying Signals into{" "}
              <span className="bg-gradient-to-r from-[#38bdf8] via-[#2dd4bf] to-[#34d399] bg-clip-text text-transparent">
                Predictable Revenue Pipeline
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mt-6 text-slate-100 max-w-2xl text-base md:text-lg font-medium leading-relaxed text-balance drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
              A unified platform that connects autonomous prospect discovery, waterfall enrichment, and multi-angle AI outreach into one powerful system. Scale faster and stay profitable.
            </p>

            {/* Hero CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <button
                onClick={onLaunchProspectAI}
                className="inline-flex items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#0ea5e9] via-[#097391] to-[#059669] hover:brightness-110 border border-cyan-300/40 text-white px-8 py-4 font-black shadow-[0_14px_34px_rgba(6,182,212,0.38)] transition-all hover:scale-105 cursor-pointer active:scale-95"
              >
                <Sparkles className="w-5 h-5 text-cyan-200" />
                <span>Launch Prospect AI</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={onExploreHub}
                className="inline-flex items-center justify-center gap-3 rounded-full border border-white bg-white/95 hover:bg-white px-8 py-4 text-[#0f172a] font-black shadow-[0_12px_30px_rgba(0,0,0,0.24)] transition-all hover:scale-[1.02] cursor-pointer active:scale-95"
              >
                <Zap className="w-4 h-4 text-[#097391]" />
                <span>Explore Live Hub</span>
              </button>
            </div>

            {/* Micro Stat Highlights with Left Border in Elevated Frosted Glass Card */}
            <div className="mt-10 inline-flex flex-wrap items-center justify-center gap-6 md:gap-12 text-left rounded-2xl bg-white/95 backdrop-blur-xl border border-white shadow-[0_18px_45px_rgba(7,21,38,0.28)] px-6 py-4 sm:px-10 sm:py-5">
              <div className="border-l-4 border-[#059669] pl-4">
                <p className="text-2xl md:text-4xl font-black text-[#0f172a]">3x</p>
                <p className="text-[10px] md:text-xs font-bold text-slate-600 uppercase tracking-widest">Pipeline Growth</p>
              </div>
              <div className="border-l-4 border-[#2563eb] pl-4">
                <p className="text-2xl md:text-4xl font-black text-[#0f172a]">98%</p>
                <p className="text-[10px] md:text-xs font-bold text-slate-600 uppercase tracking-widest">Verified Accuracy</p>
              </div>
              <div className="border-l-4 border-[#0f172a] pl-4">
                <p className="text-2xl md:text-4xl font-black text-[#0f172a]">Zero</p>
                <p className="text-[10px] md:text-xs font-bold text-slate-600 uppercase tracking-widest">Manual SDR Admin</p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Open Hero Showcase (Left Heading | Orbit <-> Green String <-> Account Research) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-8 sm:pb-16 text-left">
              <div
                ref={orbitStageRef}
                className="relative grid grid-cols-1 lg:grid-cols-[240px_360px_minmax(0,1fr)] xl:grid-cols-[265px_390px_minmax(0,1fr)] items-center gap-6 lg:gap-4 xl:gap-7"
              >
                {/* Plain Smooth String SVG Connector (Desktop: Glowing Selected Company -> Account Research) */}
                {waveCoords && waveCoords.x2 > waveCoords.x1 + 10 && (
                  <svg
                    className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible"
                    fill="none"
                  >
                    <defs>
                      <linearGradient
                        id="icpStringGrad"
                        gradientUnits="userSpaceOnUse"
                        x1={waveCoords.x1}
                        y1={waveCoords.y1}
                        x2={waveCoords.x2}
                        y2={waveCoords.y2}
                      >
                        <stop offset="0%" stopColor="#10B981" />
                        <stop offset="100%" stopColor="#0D9488" />
                      </linearGradient>
                    </defs>

                    <path
                      d={buildStringPath(
                        waveCoords.x1,
                        waveCoords.y1,
                        waveCoords.x2,
                        waveCoords.y2
                      )}
                      stroke="url(#icpStringGrad)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle
                      cx={waveCoords.x1}
                      cy={waveCoords.y1}
                      r="3.5"
                      fill="#10B981"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  </svg>
                )}

                {/* LEFT SIDE: Find ICP Heading + Subtitle */}
                <div className="text-center lg:text-left flex flex-col justify-center">
                  <h2 className="text-2xl sm:text-3xl xl:text-[32px] font-black text-[#0f172a] leading-[1.15] tracking-tight">
                    <span className="underline decoration-[#059669]/80 decoration-[2.5px] underline-offset-[6px]">
                      Find ICP companies and contacts
                    </span>
                  </h2>
                  <p className="mt-4 text-sm sm:text-[15px] text-slate-600 font-medium leading-relaxed">
                    Stop spending hours searching LinkedIn. Prospect AI delivers accurate company and decision-maker data and automates account research to fuel your prospecting.
                  </p>
                </div>

                {/* CENTER: Spacious Mirrored PiBi Brand Orbit */}
                <div className="flex items-center justify-center select-none">
                  <div className="relative w-full max-w-[390px] aspect-[430/410]">
                    {/* SVG Right-Curving Orbital Arc around PiBi Circle */}
                    <svg
                      viewBox="0 0 430 410"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      fill="none"
                    >
                      <path
                        d="M 135 32.3 A 178 178 0 0 1 135 377.7"
                        stroke="#CBD5E1"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                    </svg>

                    {/* Static Role Pills along the Outer Curve */}
                    <span
                      className="absolute -translate-x-1/2 -translate-y-1/2 bg-[#F3EFFF] text-slate-600 border border-[#E4DCF9] text-[11px] font-semibold px-3.5 py-1 rounded-full shadow-2xs pointer-events-none whitespace-nowrap rotate-[22deg]"
                      style={{ left: "79%", top: "14.5%" }}
                    >
                      Influencer
                    </span>
                    <span
                      className="absolute -translate-x-1/2 -translate-y-1/2 bg-[#F1F2F4] text-slate-500 border border-slate-200/80 text-[11px] font-semibold px-3.5 py-1 rounded-full shadow-2xs pointer-events-none whitespace-nowrap -rotate-[34deg]"
                      style={{ left: "79%", top: "85.5%" }}
                    >
                      Executive
                    </span>

                    {/* Clean Pure-White Central PiBi Logo Circle (Positioned Left of the Arc) */}
                    <div
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-[96px] h-[96px] sm:w-[112px] sm:h-[112px] rounded-full bg-white shadow-[0_16px_45px_rgba(15,23,42,0.12)] border border-slate-100 flex items-center justify-center p-2.5 pointer-events-none z-10 overflow-hidden"
                      style={{ left: "21.4%", top: "50%" }}
                    >
                      <img
                        src="/brands/pibi-orbit.png"
                        alt="PiBi Prospect AI"
                        className="w-full h-full object-contain rounded-full"
                      />
                    </div>

                    {/* 5 Spacious Brand Circles curving Right of the PiBi Logo */}
                    {ORBIT_COMPANIES.map((company) => {
                      const isSelected = company.id === selectedOrbitCompanyId;
                      const circleDim = company.sizePx;
                      return (
                        <React.Fragment key={company.id}>
                          {/* Outer Emerald/Teal Aura Glow ONLY for Selected Company */}
                          {isSelected && (
                            <div
                              className="absolute rounded-full bg-gradient-to-tr from-emerald-400/55 via-teal-400/50 to-green-300/55 blur-md pointer-events-none z-10 animate-icp-aura"
                              style={{
                                left: `${company.leftPct}%`,
                                top: `${company.topPct}%`,
                                width: `${circleDim + 32}px`,
                                height: `${circleDim + 32}px`
                              }}
                            />
                          )}

                          <button
                            ref={(el) => {
                              orbitCompanyRefs.current[company.id] = el;
                            }}
                            type="button"
                            onClick={() => setSelectedOrbitCompanyId(company.id)}
                            title={`${company.name}${isSelected ? " (Selected ICP Match)" : " — Click to preview Account Research"}`}
                            className={`absolute rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 focus:outline-none ${isSelected
                              ? "z-20 animate-icp-pop"
                              : "-translate-x-1/2 -translate-y-1/2 z-10 hover:scale-105 opacity-95"
                              }`}
                            style={{
                              left: `${company.leftPct}%`,
                              top: `${company.topPct}%`,
                              width: `${company.wideWidthPx || circleDim}px`,
                              height: `${circleDim}px`
                            }}
                          >
                            {/* Inner Circular Plate (carries glow & border cleanly) */}
                            <span
                              className={`relative rounded-full flex items-center justify-center transition-all duration-300 ${isSelected
                                ? "animate-icp-glow"
                                : "ring-1 ring-slate-200/90 shadow-xs"
                                }`}
                              style={{
                                width: `${circleDim}px`,
                                height: `${circleDim}px`
                              }}
                            >
                              <img
                                src={company.src}
                                alt={company.name}
                                className={
                                  company.wideWidthPx
                                    ? "max-w-none h-[58px] w-[88px] object-contain pointer-events-none"
                                    : "w-full h-full rounded-full object-cover pointer-events-none"
                                }
                              />

                              {/* Glowing Pop Tick Badge ONLY on Selected Company */}
                              {isSelected && (
                                <span
                                  className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#4EA031] text-white border-2 border-white flex items-center justify-center shadow-[0_0_12px_rgba(34,197,94,0.85)] z-30"
                                  aria-label="Matched ICP"
                                >
                                  <Check className="w-3 h-3 stroke-[3.5]" />
                                </span>
                              )}

                              {/* Active "ICP Match" Pill tucked neatly on the Selected Company */}
                              {isSelected && (
                                <span
                                  className={`absolute ${company.pillPosition === "left"
                                    ? "right-full mr-2.5 top-1/2 -translate-y-1/2"
                                    : company.pillPosition === "top"
                                      ? "left-1/2 -translate-x-1/2 -top-7"
                                      : "left-1/2 -translate-x-1/2 -bottom-6"
                                    } inline-flex items-center gap-1 bg-[#F0FDF4] text-[#3F8326] border border-[#55A638] text-[9.5px] font-bold px-2 py-0.5 rounded-full shadow-[0_0_12px_rgba(85,166,56,0.35)] whitespace-nowrap z-30 pointer-events-none`}
                                >
                                  <CheckCircle2 className="w-2.5 h-2.5 text-[#4EA031]" />
                                  <span>ICP Match</span>
                                </span>
                              )}
                            </span>
                          </button>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                {/* Mobile Plain Vertical String Connector */}
                <div className="flex lg:hidden justify-center -my-2 pointer-events-none">
                  <svg width="24" height="36" viewBox="0 0 24 36" fill="none">
                    <path
                      d="M 12 2 L 12 34"
                      stroke="#10B981"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle cx="12" cy="32" r="3" fill="#10B981" />
                  </svg>
                </div>

                {/* RIGHT: Bigger Dynamic Account Research Panel */}
                <div className="relative bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 flex flex-col justify-between shadow-[0_10px_32px_rgba(15,23,42,0.05)] min-w-0">
                  {/* Plain Receiver Anchor Dot on Left Border */}
                  <div
                    ref={researchAnchorRef}
                    className="hidden lg:flex items-center justify-center absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-emerald-500 z-20"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  </div>

                  {/* Visual Illustration Area */}
                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-5 pt-1 pb-4">
                    {/* Stacked Tilted Account Research Card (Updates Logo & Company Name) */}
                    <div className="relative w-[140px] h-[130px] shrink-0">
                      <div className="absolute inset-0 bg-white/80 border border-slate-200/80 rounded-2xl -rotate-6 -translate-x-1.5 translate-y-1 shadow-2xs" />
                      <div className="relative h-full bg-white border border-slate-100 rounded-2xl shadow-[0_12px_32px_rgba(15,23,42,0.08)] rotate-2 flex flex-col items-center justify-center p-3.5 gap-2 transition-all duration-300">
                        <span className="text-[13px] font-semibold text-slate-600 leading-tight text-center">
                          Account
                          <br />
                          Research
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="w-6.5 h-6.5 rounded-full overflow-hidden border border-slate-200 flex items-center justify-center bg-white shrink-0 shadow-2xs">
                            <img
                              src={activeOrbitCompany.src}
                              alt={activeOrbitCompany.name}
                              className={
                                activeOrbitCompany.wideWidthPx
                                  ? "w-full h-full object-contain p-0.5"
                                  : "w-full h-full object-cover"
                              }
                            />
                          </span>
                          <span className="text-[13px] font-bold text-slate-900 tracking-tight truncate max-w-[84px]">
                            {activeOrbitCompany.name}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-[#3F8326] bg-[#F0FDF4] border border-[#55A638]/40 px-2 py-0.5 rounded-full whitespace-nowrap">
                          {activeOrbitCompany.research.icpScore} ICP Match
                        </span>
                      </div>
                    </div>

                    {/* Checklist & Enriched ICP Contacts Row */}
                    <div className="w-full max-w-[320px] xl:flex-1 min-w-0 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full overflow-hidden border border-slate-200 bg-white flex items-center justify-center shrink-0">
                            <img
                              src={activeOrbitCompany.src}
                              alt={activeOrbitCompany.name}
                              className={
                                activeOrbitCompany.wideWidthPx
                                  ? "w-full h-full object-contain p-0.5"
                                  : "w-full h-full object-cover"
                              }
                            />
                          </span>
                          <span className="text-xs sm:text-[13px] font-bold text-slate-800">
                            {activeOrbitCompany.name} Account
                          </span>
                        </div>
                      </div>

                      {accountResearchSteps.map(({ key, label, detail, Icon, progress, done }) => (
                        <div key={key} className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <Icon className={`w-3.5 h-3.5 shrink-0 ${done ? "text-slate-400" : "text-[#55a638]"}`} />
                              <span className={`text-[11.5px] font-medium whitespace-nowrap ${done ? "text-slate-600" : "text-[#4f9a35] font-semibold"}`}>
                                {label}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className={`text-[10.5px] truncate max-w-[125px] ${done ? "text-slate-500 font-medium" : "text-[#4f9a35] font-semibold"}`}>
                                {detail}
                              </span>
                              {done ? (
                                <Check className="w-3.5 h-3.5 text-[#4f9a35] shrink-0" />
                              ) : (
                                <Settings className="w-3.5 h-3.5 text-slate-400 animate-spin [animation-duration:6s] shrink-0" />
                              )}
                            </div>
                          </div>
                          <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#55a638] rounded-full transition-all duration-500"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      ))}

                      {/* Overlapping Avatar Circles + Dynamic "+N" + Loader */}
                      <div className="flex items-center gap-2 pt-1.5">
                        <div className="flex items-center -space-x-1.5">
                          {RESEARCH_AVATARS.map((av) => (
                            <div
                              key={av.id}
                              className="w-6.5 h-6.5 rounded-full border-2 border-white overflow-hidden shadow-2xs shrink-0"
                              style={{ backgroundColor: av.bg }}
                            >
                              <svg viewBox="0 0 24 24" className="w-full h-full">
                                <circle cx="12" cy="8.5" r="4" fill={av.skin} />
                                <path d="M8 7.5c0-2.5 1.8-4.2 4-4.2s4 1.7 4 4.2c-.8-1.4-2.2-2-4-2s-3.2.6-4 2z" fill={av.hair} />
                                <path d="M4.5 22c.8-4 3.6-6.2 7.5-6.2s6.7 2.2 7.5 6.2H4.5z" fill={av.shirt} />
                              </svg>
                            </div>
                          ))}
                          <span className="w-6.5 h-6.5 rounded-full bg-slate-200 border-2 border-white text-slate-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                            +{activeOrbitCompany.research.extraContacts}
                          </span>
                        </div>

                        {/* Radial Spoke Spinner */}
                        <svg className="w-4 h-4 text-slate-800 animate-spin [animation-duration:2.4s]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                          <line x1="12" y1="2.5" x2="12" y2="5.5" />
                          <line x1="12" y1="18.5" x2="12" y2="21.5" opacity="0.35" />
                          <line x1="4.9" y1="4.9" x2="7.1" y2="7.1" opacity="0.85" />
                          <line x1="16.9" y1="16.9" x2="19.1" y2="19.1" opacity="0.45" />
                          <line x1="2.5" y1="12" x2="5.5" y2="12" opacity="0.7" />
                          <line x1="18.5" y1="12" x2="21.5" y2="12" opacity="0.25" />
                          <line x1="4.9" y1="19.1" x2="7.1" y2="16.9" opacity="0.55" />
                          <line x1="16.9" y1="7.1" x2="19.1" y2="4.9" opacity="0.95" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Text Copy inside Right Panel */}
                  <div className="pt-3 border-t border-slate-200/70">
                    <h3 className="text-lg sm:text-xl font-bold text-[#0f172a] leading-snug underline decoration-[#0f172a]/85 decoration-[1.5px] underline-offset-4">
                      Automate account research
                    </h3>
                    <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                      Skip manual research delays. Prospect AI delivers instant {activeOrbitCompany.research.highlight} insights for <strong className="text-slate-800 font-semibold">{activeOrbitCompany.name}</strong> to accelerate your outreach.
                    </p>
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
                      onClick={onLaunchProspectAI}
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

            {/* Replay Sequence Button */}
            <div className="mt-5 flex items-center justify-center">
              <button
                type="button"
                onClick={startStepSequence}
                className="w-10 h-10 rounded-xl bg-[#059669]/10 hover:bg-[#059669]/20 text-[#059669] border border-[#059669]/20 transition-all flex items-center justify-center cursor-pointer shadow-xs active:scale-95"
                title="Replay sequence"
              >
                <RotateCcw className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* 3 Step Cards */}
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch pt-2 min-h-[380px]">

            {/* Step 1 */}
            <div
              className={`relative rounded-3xl p-7 sm:p-8 border-2 transition-all duration-700 flex flex-col justify-between overflow-hidden ${activeStep === 1
                ? "bg-gradient-to-b from-teal-50 via-white to-teal-50/50 border-teal-500 ring-4 ring-teal-500/20 shadow-xl shadow-teal-600/15 scale-[1.02] z-10"
                : "bg-white/95 border-teal-300/80 shadow-sm hover:border-teal-400 hover:shadow-md"
                }`}
            >
              {/* Progress Line on active reveal */}
              {activeStep === 1 && (
                <div className="absolute top-0 left-0 right-0 h-1.5 overflow-hidden bg-teal-100">
                  <div className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 w-full animate-pulse" />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="relative">
                    {activeStep === 1 && (
                      <span className="absolute -inset-1 rounded-2xl bg-teal-400/40 animate-ping" />
                    )}
                    <div className="w-12 h-12 rounded-2xl font-black text-xl flex items-center justify-center bg-[#097391] text-white shadow-md shadow-[#097391]/30 ring-4 ring-[#097391]/15">
                      1
                    </div>
                  </div>

                  <span className="text-[11px] font-black tracking-widest uppercase px-3 py-1 rounded-full border bg-teal-600 text-white border-teal-700 shadow-2xs flex items-center gap-1.5">
                    {activeStep === 1 && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                    <span>Step 01</span>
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
              className={`relative rounded-3xl p-7 sm:p-8 border-2 transition-all duration-700 flex flex-col justify-between overflow-hidden ${revealedCount >= 2
                ? "opacity-100 translate-y-0 scale-100 " +
                (activeStep === 2
                  ? "bg-gradient-to-b from-teal-50 via-white to-teal-50/50 border-teal-500 ring-4 ring-teal-500/20 shadow-xl shadow-teal-600/15 scale-[1.02] z-10"
                  : "bg-white/95 border-teal-300/80 shadow-sm hover:border-teal-400 hover:shadow-md")
                : "opacity-0 translate-y-8 scale-90 pointer-events-none invisible md:visible"
                }`}
            >
              {/* Progress Line on active reveal */}
              {activeStep === 2 && (
                <div className="absolute top-0 left-0 right-0 h-1.5 overflow-hidden bg-teal-100">
                  <div className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 w-full animate-pulse" />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="relative">
                    {activeStep === 2 && (
                      <span className="absolute -inset-1 rounded-2xl bg-teal-400/40 animate-ping" />
                    )}
                    <div className="w-12 h-12 rounded-2xl font-black text-xl flex items-center justify-center bg-[#097391] text-white shadow-md shadow-[#097391]/30 ring-4 ring-[#097391]/15">
                      2
                    </div>
                  </div>

                  <span className="text-[11px] font-black tracking-widest uppercase px-3 py-1 rounded-full border bg-teal-600 text-white border-teal-700 shadow-2xs flex items-center gap-1.5">
                    {activeStep === 2 && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                    <span>Step 02</span>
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
              className={`relative rounded-3xl p-7 sm:p-8 border-2 transition-all duration-700 flex flex-col justify-between overflow-hidden ${revealedCount >= 3
                ? "opacity-100 translate-y-0 scale-100 " +
                (activeStep === 3
                  ? "bg-gradient-to-b from-teal-50 via-white to-teal-50/50 border-teal-500 ring-4 ring-teal-500/20 shadow-xl shadow-teal-600/15 scale-[1.02] z-10"
                  : "bg-white/95 border-teal-300/80 shadow-sm hover:border-teal-400 hover:shadow-md")
                : "opacity-0 translate-y-8 scale-90 pointer-events-none invisible md:visible"
                }`}
            >
              {/* Progress Line on active reveal */}
              {activeStep === 3 && (
                <div className="absolute top-0 left-0 right-0 h-1.5 overflow-hidden bg-teal-100">
                  <div className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 w-full animate-pulse" />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="relative">
                    {activeStep === 3 && (
                      <span className="absolute -inset-1 rounded-2xl bg-teal-400/40 animate-ping" />
                    )}
                    <div className="w-12 h-12 rounded-2xl font-black text-xl flex items-center justify-center bg-[#097391] text-white shadow-md shadow-[#097391]/30 ring-4 ring-[#097391]/15">
                      3
                    </div>
                  </div>

                  <span className="text-[11px] font-black tracking-widest uppercase px-3 py-1 rounded-full border bg-teal-600 text-white border-teal-700 shadow-2xs flex items-center gap-1.5">
                    {activeStep === 3 && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                    <span>Step 03</span>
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
                onClick={onLaunchProspectAI}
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
    </div>
  );
}
