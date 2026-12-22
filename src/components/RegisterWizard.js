"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Check,
  Compass,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Plug,
  Search,
  Star,
  Upload,
  X
} from "lucide-react";

const STEPS = [
  { id: 1, title: "Create account", desc: "Your login details" },
  { id: 2, title: "Verify email", desc: "Enter the 6-digit code" },
  { id: 3, title: "Your business", desc: "What you sell" },
  { id: 4, title: "Data sources", desc: "What you will use" },
  { id: 5, title: "Targeting", desc: "Who you want to reach" },
  { id: 6, title: "Review and launch", desc: "Payment and go live" }
];

const DATA_SOURCES = [
  {
    id: "db",
    title: "B2B database",
    desc: "105M+ companies and decision-makers",
    icon: Building2
  },
  {
    id: "maps",
    title: "Google Maps dataset",
    desc: "218M+ local shops, clinics, salons and more",
    icon: MapPin
  },
  {
    id: "explorer",
    title: "Explorer",
    desc: "Search and filter the company graph yourself",
    icon: Compass
  },
  {
    id: "api",
    title: "API",
    desc: "Use company and people data in your own app",
    icon: Plug
  }
];

const SOURCE_NAMES = {
  db: "B2B database",
  maps: "Google Maps dataset",
  explorer: "Explorer",
  api: "API"
};

const TEAM_SIZES = ["Just me", "2–10", "11–50", "50+"];
const MONTHLY_VOLUMES = ["Under 1,000", "1,000–10,000", "10,000+"];

export default function RegisterWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [accountId, setAccountId] = useState(null);
  const [showPw, setShowPw] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [errors, setErrors] = useState({});
  const [mapsLeads, setMapsLeads] = useState([]);
  const [mapsLoading, setMapsLoading] = useState(false);
  const [mapsError, setMapsError] = useState("");
  const [mapsSource, setMapsSource] = useState("");
  const [mapsImporting, setMapsImporting] = useState(false);
  const [mapsImportedMsg, setMapsImportedMsg] = useState("");
  const otpRefs = useRef([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    terms: false,
    otp: ["", "", "", "", "", ""],
    biz: "",
    site: "",
    nosite: false,
    industry: "",
    country: "India",
    teamSize: "",
    sell: "",
    sources: [],
    titles: "",
    targetIndustry: "",
    targetSize: "Any size",
    targetLocation: "",
    category: "",
    city: "",
    onlyWithWebsite: false,
    minRating: "Any",
    useCase: "",
    devEmail: "",
    apiInputMethod: "file",
    apiFileName: "",
    apiFileSize: 0,
    apiFileType: "",
    apiFileData: "",
    apiKey: "",
    emailLang: "English",
    dailyLimit: 200,
    monthlyVolume: "Under 1,000",
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    gst: "",
    lawfulUse: false
  });

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const toggleSource = (id) => {
    setForm((prev) => {
      const exists = prev.sources.includes(id);
      return {
        ...prev,
        sources: exists
          ? prev.sources.filter((s) => s !== id)
          : [...prev.sources, id]
      };
    });
    setErrors((prev) => {
      if (!prev.sources) return prev;
      const next = { ...prev };
      delete next.sources;
      return next;
    });
  };

  const hasSource = (...ids) => ids.some((id) => form.sources.includes(id));

  const validateStep = (n) => {
    const nextErr = {};

    if (n === 1) {
      if (!form.name.trim()) nextErr.name = "This field is required.";
      if (!form.email.trim()) {
        nextErr.email = "This field is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        nextErr.email = "Enter a valid email, like you@company.com.";
      }
      if (!form.password) {
        nextErr.password = "This field is required.";
      } else if (form.password.length < 8) {
        nextErr.password = "Use at least 8 characters.";
      }
      if (!form.terms) nextErr.terms = "Please tick this to continue.";
    }

    if (n === 2) {
      const code = form.otp.join("");
      if (!/^\d{6}$/.test(code)) nextErr.otp = "Enter all 6 digits.";
    }

    if (n === 3) {
      if (!form.biz.trim()) nextErr.biz = "This field is required.";
      if (!form.nosite && !form.site.trim()) {
        nextErr.site = "Enter your website, or tick the box below.";
      }
      if (!form.industry) nextErr.industry = "This field is required.";
      if (!form.teamSize) nextErr.teamSize = "Pick your team size.";
    }

    if (n === 4) {
      if (form.sources.length === 0) {
        nextErr.sources = "Choose at least one data source to continue.";
      }
    }

    if (n === 5) {
      if (hasSource("db", "explorer")) {
        if (!form.titles.trim()) nextErr.titles = "This field is required.";
        if (!form.targetIndustry.trim())
          nextErr.targetIndustry = "This field is required.";
        if (!form.targetLocation.trim())
          nextErr.targetLocation = "This field is required.";
      }
      if (hasSource("maps")) {
        if (!form.category.trim()) nextErr.category = "This field is required.";
        if (!form.city.trim()) nextErr.city = "This field is required.";
      }
      if (hasSource("api")) {
        if (!form.useCase) nextErr.useCase = "This field is required.";
        if (form.apiInputMethod === "file" && !form.apiFileName) {
          nextErr.apiFile = "Please upload a CSV or Excel file.";
        }
        if (form.apiInputMethod === "api_key" && !form.apiKey.trim()) {
          nextErr.apiKey = "Please enter your API key.";
        }
      }
    }

    if (n === 6) {
      if (!form.cardName.trim()) nextErr.cardName = "This field is required.";
      const cleanCard = form.cardNumber.replace(/\s/g, "");
      if (!cleanCard) {
        nextErr.cardNumber = "This field is required.";
      } else if (!/^\d{13,19}$/.test(cleanCard)) {
        nextErr.cardNumber = "Enter the full card number.";
      }
      if (!form.expiry.trim()) {
        nextErr.expiry = "This field is required.";
      } else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry.trim())) {
        nextErr.expiry = "Use the format MM/YY.";
      }
      if (!form.cvv.trim()) {
        nextErr.cvv = "This field is required.";
      } else if (!/^\d{3,4}$/.test(form.cvv.trim())) {
        nextErr.cvv = "Enter the 3 or 4 digit code.";
      }
      if (!form.lawfulUse) nextErr.lawfulUse = "Please tick this to continue.";
    }

    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  // Restore saved registration progress from backend on page refresh
  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedId = window.sessionStorage.getItem("pibi_register_account_id");
    if (!savedId) return;

    let active = true;
    (async () => {
      try {
        const res = await fetch(
          `/api/v1/register/status?accountId=${encodeURIComponent(savedId)}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (!active || !res.ok || !data.success || !data.account) return;
        const acc = data.account;
        if (acc.status === "active") {
          window.sessionStorage.removeItem("pibi_register_account_id");
          return;
        }
        setAccountId(acc.id);
        setForm((prev) => ({
          ...prev,
          name: acc.name || "",
          email: acc.email || "",
          terms: Boolean(acc.terms),
          biz: acc.biz || "",
          site: acc.site || "",
          nosite: Boolean(acc.nosite),
          industry: acc.industry || "",
          country: acc.country || "India",
          teamSize: acc.teamSize || "",
          sell: acc.sell || "",
          sources: Array.isArray(acc.sources) ? acc.sources : [],
          titles: acc.titles || "",
          targetIndustry: acc.targetIndustry || "",
          targetSize: acc.targetSize || "Any size",
          targetLocation: acc.targetLocation || "",
          category: acc.category || "",
          city: acc.city || "",
          onlyWithWebsite: Boolean(acc.onlyWithWebsite),
          minRating: acc.minRating || "Any",
          useCase: acc.useCase || "",
          devEmail: acc.devEmail || "",
          apiInputMethod: acc.apiInputMethod || "file",
          apiFileName: acc.apiFileName || "",
          apiFileSize: Number(acc.apiFileSize || 0),
          apiFileType: acc.apiFileType || "",
          apiKey: acc.apiKey || "",
          emailLang: acc.emailLang || "English",
          dailyLimit: Number(acc.dailyLimit || 200),
          monthlyVolume: acc.monthlyVolume || "Under 1,000",
          cardName: acc.cardName || "",
          expiry: acc.expiry || "",
          gst: acc.gst || "",
          lawfulUse: Boolean(acc.lawfulUse)
        }));
        const resumeStep = Math.min(6, Math.max(1, Number(acc.currentStep || 1)));
        setStep(resumeStep);
      } catch {
        // ignore restore error
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Countdown timer for resend OTP button
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || submitting) return;
    setServerError("");
    setInfoMessage("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/register/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId, email: form.email.trim() })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.retryAfterSeconds) setResendCooldown(data.retryAfterSeconds);
        setServerError(data.error || "Could not resend verification code.");
      } else {
        setResendCooldown(30);
        setInfoMessage(data.message || "A new 6-digit code has been sent to your email.");
        updateField("otp", ["", "", "", "", "", ""]);
      }
    } catch {
      setServerError("Network error while resending code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = async () => {
    if (submitting) return;
    if (!validateStep(step)) return;

    setServerError("");
    setInfoMessage("");
    setSubmitting(true);

    try {
      if (step === 1) {
        const res = await fetch("/api/v1/register/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            terms: form.terms
          })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          if (data.field) setErrors((prev) => ({ ...prev, [data.field]: data.error }));
          else setServerError(data.error || "Failed to create account.");
          return;
        }
        setAccountId(data.accountId);
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem("pibi_register_account_id", data.accountId);
        }
        setResendCooldown(30);
        setInfoMessage(data.message || `We sent a 6-digit code to ${form.email.trim()}.`);
        setStep(2);
      } else if (step === 2) {
        const res = await fetch("/api/v1/register/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountId,
            email: form.email.trim(),
            otp: form.otp.join("")
          })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          if (data.field === "otp") {
            setErrors((prev) => ({ ...prev, otp: data.error || "Invalid verification code." }));
          } else {
            setServerError(data.error || "OTP verification failed.");
          }
          return;
        }
        setInfoMessage("");
        setStep(3);
      } else if (step === 3 || step === 4 || step === 5) {
        const payloadData =
          step === 3
            ? {
                biz: form.biz.trim(),
                site: form.site.trim(),
                nosite: form.nosite,
                industry: form.industry,
                country: form.country,
                teamSize: form.teamSize,
                sell: form.sell.trim()
              }
            : step === 4
              ? { sources: form.sources }
              : {
                  titles: form.titles.trim(),
                  targetIndustry: form.targetIndustry.trim(),
                  targetSize: form.targetSize,
                  targetLocation: form.targetLocation.trim(),
                  category: form.category.trim(),
                  city: form.city.trim(),
                  onlyWithWebsite: form.onlyWithWebsite,
                  minRating: form.minRating,
                  useCase: form.useCase,
                  devEmail: form.devEmail.trim(),
                  apiInputMethod: form.apiInputMethod,
                  apiFileName: form.apiFileName,
                  apiFileSize: form.apiFileSize,
                  apiFileType: form.apiFileType,
                  apiFileData: form.apiFileData,
                  apiKey: form.apiKey.trim(),
                  emailLang: form.emailLang,
                  dailyLimit: form.dailyLimit,
                  monthlyVolume: form.monthlyVolume
                };

        const res = await fetch("/api/v1/register/save", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountId,
            step,
            data: payloadData
          })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          if (data.field) setErrors((prev) => ({ ...prev, [data.field]: data.error }));
          else setServerError(data.error || "Failed to save your details.");
          return;
        }
        setStep(step + 1);
      } else if (step === 6) {
        const res = await fetch("/api/v1/register/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountId,
            cardName: form.cardName.trim(),
            cardNumber: form.cardNumber,
            expiry: form.expiry.trim(),
            cvv: form.cvv.trim(),
            gst: form.gst.trim(),
            lawfulUse: form.lawfulUse
          })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          if (data.field) setErrors((prev) => ({ ...prev, [data.field]: data.error }));
          else setServerError(data.error || "Failed to launch account.");
          return;
        }
        if (typeof window !== "undefined") {
          window.sessionStorage.removeItem("pibi_register_account_id");
          window.sessionStorage.setItem("pibi_team_role", "super_admin");
        }
        router.push(data.redirectTo || "/super-admin");
        return;
      }

      if (typeof window !== "undefined") window.scrollTo(0, 0);
    } catch {
      setServerError("Unable to reach server. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    setServerError("");
    setInfoMessage("");
    setStep((s) => Math.max(1, s - 1));
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  };

  const handleFetchMapsLeads = async () => {
    const category = form.category.trim();
    const city = form.city.trim();
    if (!category || !city) {
      setMapsError("Enter both Business category and City or area first.");
      return;
    }
    setMapsError("");
    setMapsImportedMsg("");
    setMapsLoading(true);
    try {
      const res = await fetch("/api/v1/register/maps-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          city,
          onlyWithWebsite: form.onlyWithWebsite,
          minRating: form.minRating
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setMapsError(data.error || "Could not fetch matching businesses.");
        setMapsLeads([]);
      } else {
        setMapsLeads(Array.isArray(data.leads) ? data.leads : []);
        setMapsSource(data.source || "live_directory");
        if (!data.leads || data.leads.length === 0) {
          setMapsError("No matching businesses found. Try a broader category or city.");
        }
      }
    } catch {
      setMapsError("Network error while searching Google Maps leads.");
    } finally {
      setMapsLoading(false);
    }
  };

  const handleImportMapsLeads = async () => {
    if (mapsLeads.length === 0 || mapsImporting) return;
    setMapsImporting(true);
    setMapsError("");
    setMapsImportedMsg("");
    try {
      const res = await fetch("/api/v1/register/maps-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          importToProspects: true,
          category: form.category.trim(),
          city: form.city.trim(),
          leads: mapsLeads
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setMapsError(data.error || "Failed to import leads to Prospects.");
      } else {
        setMapsImportedMsg(data.message || "Leads imported into Prospects.");
      }
    } catch {
      setMapsError("Network error while importing leads.");
    } finally {
      setMapsImporting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (
      e.key === "Enter" &&
      e.target.tagName !== "TEXTAREA" &&
      e.target.tagName !== "BUTTON" &&
      step < 7
    ) {
      e.preventDefault();
      handleNext();
    }
  };

  const handleOtpChange = (index, rawValue) => {
    const digit = rawValue.replace(/\D/g, "").slice(-1);
    const nextOtp = [...form.otp];
    nextOtp[index] = digit;
    updateField("otp", nextOtp);
    if (digit && otpRefs.current[index + 1]) {
      otpRefs.current[index + 1].focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !form.otp[index] && otpRefs.current[index - 1]) {
      otpRefs.current[index - 1].focus();
    }
  };

  const handleOtpPaste = (e) => {
    const text = (e.clipboardData.getData("text") || "")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const nextOtp = ["", "", "", "", "", ""];
    text.split("").forEach((ch, idx) => {
      nextOtp[idx] = ch;
    });
    updateField("otp", nextOtp);
    const targetIdx = Math.min(text.length, 5);
    if (otpRefs.current[targetIdx]) otpRefs.current[targetIdx].focus();
  };

  const summaryRows = useMemo(() => {
    const rows = [
      { label: "Name", value: form.name || "—" },
      { label: "Email", value: form.email || "—" },
      {
        label: "Business",
        value: form.biz ? `${form.biz} (${form.country})` : "—"
      },
      {
        label: "Data sources",
        value:
          form.sources.length > 0
            ? form.sources.map((s) => SOURCE_NAMES[s]).join(", ")
            : "—"
      }
    ];
    if (hasSource("db", "maps")) {
      rows.push({
        label: "Email limit",
        value: `${form.dailyLimit} per day`
      });
    }
    return rows;
  }, [form]);

  const progressStep = Math.min(step, 6);
  const firstName = form.name.trim().split(" ")[0] || "there";

  const inputClass = (field) =>
    `w-full h-11 rounded-[10px] border px-3.5 text-[15px] text-slate-900 bg-white transition-all focus:outline-none focus:ring-4 ${
      errors[field]
        ? "border-red-600 focus:border-red-600 focus:ring-red-100"
        : "border-slate-200 focus:border-[#097391] focus:ring-[#097391]/15"
    }`;

  return (
    <div
      className="min-h-screen bg-white text-slate-900 grid grid-cols-1 lg:grid-cols-[340px_1fr] font-sans"
      onKeyDown={handleKeyDown}
    >
      {/* Desktop Step Rail */}
      <aside className="hidden lg:flex flex-col bg-[#F8FAFC] border-r border-slate-200 px-8 py-10">
        <Link href="/" className="flex items-center gap-2.5 mb-11 group w-fit">
          <img
            src="/pibi-logo.png"
            alt="PiBi Prospect AI"
            className="h-8 w-auto object-contain"
          />
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
            Prospect AI
          </span>
        </Link>

        <ol className="list-none m-0 p-0">
          {STEPS.map((s, idx) => {
            const isDone = s.id < step;
            const isActive = s.id === step;
            const isLast = idx === STEPS.length - 1;
            return (
              <li
                key={s.id}
                className={`flex gap-3.5 relative ${isLast ? "" : "pb-7"}`}
              >
                {!isLast && (
                  <span
                    className={`absolute left-[15px] top-8 bottom-0.5 w-0.5 ${
                      isDone ? "bg-[#059669]" : "bg-slate-200"
                    }`}
                  />
                )}
                <span
                  className={`relative z-10 flex-none w-8 h-8 rounded-full border-2 grid place-items-center text-[13px] font-bold transition-all ${
                    isDone
                      ? "bg-[#059669] border-[#059669] text-white"
                      : isActive
                        ? "bg-white border-[#097391] text-[#097391] ring-4 ring-teal-50"
                        : "bg-white border-slate-200 text-slate-500"
                  }`}
                >
                  {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : s.id}
                </span>
                <div>
                  <b
                    className={`block text-sm leading-snug ${
                      isDone || isActive ? "text-slate-900" : "text-slate-500"
                    }`}
                  >
                    {s.title}
                  </b>
                  <small className="text-[13px] text-slate-500">{s.desc}</small>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-4 text-[13px] text-slate-500 leading-relaxed">
          Takes about 5 minutes. Your progress stays on this page until you
          finish.
        </p>

        <div className="mt-auto pt-8 border-t border-slate-200/80 text-xs text-slate-500">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-bold text-[#097391] hover:underline"
          >
            Sign in
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col min-h-screen">
        {/* Mobile Progress Bar */}
        <div className="lg:hidden sticky top-0 z-10 bg-white border-b border-slate-200 px-5 py-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[13.5px] font-bold text-slate-900">
              Step {progressStep} of 6: {STEPS[progressStep - 1].title}
            </p>
            <Link
              href="/sign-in"
              className="text-xs font-bold text-[#097391] hover:underline"
            >
              Sign in
            </Link>
          </div>
          <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#097391] to-[#0d9488] transition-all duration-300"
              style={{ width: `${(progressStep / 6) * 100}%` }}
            />
          </div>
        </div>

        <main className="flex-1 flex justify-center px-5 sm:px-6 py-8 lg:py-14">
          <div className="w-full max-w-[520px]">
            {serverError && step < 7 && (
              <div className="mb-5 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-medium text-red-700">
                {serverError}
              </div>
            )}
            {infoMessage && step < 7 && (
              <div className="mb-5 rounded-[10px] border border-teal-200 bg-teal-50/70 px-4 py-3 text-[13.5px] font-medium text-[#097391]">
                {infoMessage}
              </div>
            )}
            {/* Step 1: Create account */}
            {step === 1 && (
              <section>
                <h1 className="text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-slate-900 mb-1.5">
                  Create your account
                </h1>
                <p className="text-[15px] text-slate-500 mb-7">
                  Start with your login details. You can change them later.
                </p>

                <button
                  type="button"
                  onClick={() => updateField("name", form.name || "Priya Raman")}
                  className="w-full h-[46px] rounded-[10px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 text-[15px] font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.615 24 12.255 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.64 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  Continue with Google
                </button>

                <div className="flex items-center gap-3 text-[13px] text-slate-500 my-[18px]">
                  <span className="flex-1 h-px bg-slate-200" />
                  <span>or use your email</span>
                  <span className="flex-1 h-px bg-slate-200" />
                </div>

                <div className="mb-[18px]">
                  <label
                    htmlFor="reg-name"
                    className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                  >
                    Full name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Priya Raman"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    className={inputClass("name")}
                  />
                  {errors.name && (
                    <p className="text-red-600 text-[12.5px] mt-1.5">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="mb-[18px]">
                  <label
                    htmlFor="reg-email"
                    className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                  >
                    Work email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    className={inputClass("email")}
                  />
                  {errors.email && (
                    <p className="text-red-600 text-[12.5px] mt-1.5">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="mb-[18px]">
                  <label
                    htmlFor="reg-pw"
                    className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="reg-pw"
                      type={showPw ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      value={form.password}
                      onChange={(e) => updateField("password", e.target.value)}
                      className={`${inputClass("password")} pr-16`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-1.5 top-1.5 h-8 px-2.5 text-[13px] font-semibold text-[#097391] hover:text-[#075f78] cursor-pointer"
                    >
                      {showPw ? "Hide" : "Show"}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-600 text-[12.5px] mt-1.5">
                      {errors.password}
                    </p>
                  )}
                </div>

                <div className="mb-[18px]">
                  <label className="flex gap-2.5 items-start text-[13.5px] text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.terms}
                      onChange={(e) => updateField("terms", e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#097391]"
                    />
                    <span>
                      I agree to the{" "}
                      <a
                        href="#terms"
                        onClick={(e) => e.preventDefault()}
                        className="font-semibold text-[#097391] hover:underline"
                      >
                        Terms of Use
                      </a>{" "}
                      and{" "}
                      <a
                        href="#privacy"
                        onClick={(e) => e.preventDefault()}
                        className="font-semibold text-[#097391] hover:underline"
                      >
                        Privacy Policy
                      </a>
                      .
                    </span>
                  </label>
                  {errors.terms && (
                    <p className="text-red-600 text-[12.5px] mt-1.5">
                      {errors.terms}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Step 2: Verify email */}
            {step === 2 && (
              <section>
                <h1 className="text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-slate-900 mb-1.5">
                  Verify your email
                </h1>
                <p className="text-[15px] text-slate-500 mb-7">
                  We sent a 6-digit code to{" "}
                  <b className="text-slate-900">{form.email}</b>. Enter it below.
                </p>

                <div className="mb-[18px]">
                  <div className="flex gap-2.5" onPaste={handleOtpPaste}>
                    {form.otp.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpRefs.current[idx] = el;
                        }}
                        inputMode="numeric"
                        maxLength={1}
                        aria-label={`Digit ${idx + 1}`}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className={`w-full h-14 text-center text-[22px] font-bold rounded-[10px] border bg-white text-slate-900 transition-all focus:outline-none focus:ring-4 ${
                          errors.otp
                            ? "border-red-600 focus:border-red-600 focus:ring-red-100"
                            : "border-slate-200 focus:border-[#097391] focus:ring-[#097391]/15"
                        }`}
                      />
                    ))}
                  </div>
                  {errors.otp && (
                    <p className="text-red-600 text-[12.5px] mt-2">
                      {errors.otp}
                    </p>
                  )}
                </div>

                <p className="text-[13px] text-slate-500 mt-3">
                  Didn&apos;t get it? Check spam, or{" "}
                  <button
                    type="button"
                    disabled={resendCooldown > 0 || submitting}
                    onClick={handleResendOtp}
                    className="font-semibold text-[#097391] hover:underline disabled:text-slate-400 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                  >
                    {resendCooldown > 0
                      ? `resend in ${resendCooldown}s`
                      : "resend the code"}
                  </button>
                  .
                </p>
              </section>
            )}

            {/* Step 3: Your business */}
            {step === 3 && (
              <section>
                <h1 className="text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-slate-900 mb-1.5">
                  Tell us about your business
                </h1>
                <p className="text-[15px] text-slate-500 mb-7">
                  We use this to suggest the right data and customers for you.
                </p>

                <div className="mb-[18px]">
                  <label
                    htmlFor="reg-biz"
                    className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                  >
                    Business name
                  </label>
                  <input
                    id="reg-biz"
                    type="text"
                    placeholder="Acme Exports"
                    value={form.biz}
                    onChange={(e) => updateField("biz", e.target.value)}
                    className={inputClass("biz")}
                  />
                  {errors.biz && (
                    <p className="text-red-600 text-[12.5px] mt-1.5">
                      {errors.biz}
                    </p>
                  )}
                </div>

                <div className="mb-[18px]">
                  <label
                    htmlFor="reg-site"
                    className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                  >
                    Website
                  </label>
                  <input
                    id="reg-site"
                    type="text"
                    placeholder="acme.com"
                    disabled={form.nosite}
                    value={form.site}
                    onChange={(e) => updateField("site", e.target.value)}
                    className={`${inputClass("site")} disabled:bg-slate-100 disabled:text-slate-400`}
                  />
                  {errors.site && (
                    <p className="text-red-600 text-[12.5px] mt-1.5">
                      {errors.site}
                    </p>
                  )}
                  <label className="flex gap-2.5 items-center text-[13.5px] text-slate-600 mt-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.nosite}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        updateField("nosite", checked);
                        if (checked) updateField("site", "");
                      }}
                      className="w-4 h-4 accent-[#097391]"
                    />
                    <span>I don&apos;t have a website yet</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="mb-[18px]">
                    <label
                      htmlFor="reg-ind"
                      className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                    >
                      Industry
                    </label>
                    <select
                      id="reg-ind"
                      value={form.industry}
                      onChange={(e) => updateField("industry", e.target.value)}
                      className={inputClass("industry")}
                    >
                      <option value="">Select</option>
                      <option>Software / SaaS</option>
                      <option>Agency / Consulting</option>
                      <option>Manufacturing</option>
                      <option>Retail / E-commerce</option>
                      <option>Healthcare</option>
                      <option>Education</option>
                      <option>Real estate</option>
                      <option>Other</option>
                    </select>
                    {errors.industry && (
                      <p className="text-red-600 text-[12.5px] mt-1.5">
                        {errors.industry}
                      </p>
                    )}
                  </div>

                  <div className="mb-[18px]">
                    <label
                      htmlFor="reg-ctry"
                      className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                    >
                      Country
                    </label>
                    <select
                      id="reg-ctry"
                      value={form.country}
                      onChange={(e) => updateField("country", e.target.value)}
                      className={inputClass("country")}
                    >
                      <option>India</option>
                      <option>United States</option>
                      <option>United Kingdom</option>
                      <option>United Arab Emirates</option>
                      <option>Singapore</option>
                      <option>Australia</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                <div className="mb-[18px]">
                  <span className="block text-[13.5px] font-semibold text-slate-900 mb-2">
                    Team size
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {TEAM_SIZES.map((sz) => {
                      const active = form.teamSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => updateField("teamSize", sz)}
                          className={`rounded-full px-3.5 py-2 text-[13.5px] font-semibold border transition-all cursor-pointer ${
                            active
                              ? "bg-teal-50 border-[#097391] text-[#097391]"
                              : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                  {errors.teamSize && (
                    <p className="text-red-600 text-[12.5px] mt-1.5">
                      {errors.teamSize}
                    </p>
                  )}
                </div>

                <div className="mb-[18px]">
                  <label
                    htmlFor="reg-sell"
                    className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                  >
                    What do you sell?{" "}
                    <span className="font-medium text-slate-500">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    id="reg-sell"
                    placeholder="One or two lines, like: Handmade silk flowers for hotels and event planners."
                    value={form.sell}
                    onChange={(e) => updateField("sell", e.target.value)}
                    className="w-full h-[84px] rounded-[10px] border border-slate-200 px-3.5 py-2.5 text-[15px] text-slate-900 bg-white resize-y focus:outline-none focus:border-[#097391] focus:ring-4 focus:ring-[#097391]/15"
                  />
                </div>
              </section>
            )}

            {/* Step 4: Data sources */}
            {step === 4 && (
              <section>
                <h1 className="text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-slate-900 mb-1.5">
                  Choose your data sources
                </h1>
                <p className="text-[15px] text-slate-500 mb-7">
                  Pick one or more. You can add or change them later.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DATA_SOURCES.map((src) => {
                    const active = form.sources.includes(src.id);
                    const Icon = src.icon;
                    return (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => toggleSource(src.id)}
                        className={`relative text-left rounded-[14px] border-[1.5px] p-4 transition-all cursor-pointer ${
                          active
                            ? "border-[#097391] bg-teal-50/60"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <span
                          className={`absolute top-3 right-3 w-5 h-5 rounded-full border-[1.5px] grid place-items-center transition-colors ${
                            active
                              ? "bg-[#097391] border-[#097391] text-white"
                              : "bg-white border-slate-300 text-transparent"
                          }`}
                        >
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                        <div
                          className={`w-9 h-9 rounded-xl grid place-items-center mb-2.5 ${
                            active
                              ? "bg-[#097391] text-white"
                              : "bg-slate-100 text-[#097391]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <b className="block text-[15px] text-slate-900 mb-0.5">
                          {src.title}
                        </b>
                        <small className="block text-[13px] text-slate-500 leading-snug">
                          {src.desc}
                        </small>
                      </button>
                    );
                  })}
                </div>

                {errors.sources && (
                  <p className="text-red-600 text-[12.5px] mt-2.5">
                    {errors.sources}
                  </p>
                )}

                <p className="mt-4 text-[13px] text-slate-500">
                  Not sure? Choose the B2B database. It suits most businesses
                  selling to other businesses.
                </p>
              </section>
            )}

            {/* Step 5: Targeting */}
            {step === 5 && (
              <section>
                <h1 className="text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-slate-900 mb-1.5">
                  Who do you want to reach?
                </h1>
                <p className="text-[15px] text-slate-500 mb-7">
                  Questions below match the sources you picked.
                </p>

                {hasSource("db", "explorer") && (
                  <div className="border border-slate-200 rounded-[14px] p-[18px] pb-0.5 mb-[18px]">
                    <h3 className="text-[15px] font-bold text-slate-900 mb-3.5 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#097391]" />
                      Companies and decision-makers
                    </h3>
                    <div className="mb-[18px]">
                      <label
                        htmlFor="reg-titles"
                        className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                      >
                        Job titles to target
                      </label>
                      <input
                        id="reg-titles"
                        type="text"
                        placeholder="Founder, Marketing Head, Procurement Manager"
                        value={form.titles}
                        onChange={(e) => updateField("titles", e.target.value)}
                        className={inputClass("titles")}
                      />
                      {errors.titles && (
                        <p className="text-red-600 text-[12.5px] mt-1.5">
                          {errors.titles}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="mb-[18px]">
                        <label
                          htmlFor="reg-tind"
                          className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                        >
                          Target industry
                        </label>
                        <input
                          id="reg-tind"
                          type="text"
                          placeholder="Hotels, Event planners"
                          value={form.targetIndustry}
                          onChange={(e) =>
                            updateField("targetIndustry", e.target.value)
                          }
                          className={inputClass("targetIndustry")}
                        />
                        {errors.targetIndustry && (
                          <p className="text-red-600 text-[12.5px] mt-1.5">
                            {errors.targetIndustry}
                          </p>
                        )}
                      </div>
                      <div className="mb-[18px]">
                        <label
                          htmlFor="reg-tsize"
                          className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                        >
                          Company size
                        </label>
                        <select
                          id="reg-tsize"
                          value={form.targetSize}
                          onChange={(e) =>
                            updateField("targetSize", e.target.value)
                          }
                          className={inputClass("targetSize")}
                        >
                          <option>Any size</option>
                          <option>1–10</option>
                          <option>11–50</option>
                          <option>51–200</option>
                          <option>200+</option>
                        </select>
                      </div>
                    </div>
                    <div className="mb-[18px]">
                      <label
                        htmlFor="reg-tloc"
                        className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                      >
                        Countries or cities
                      </label>
                      <input
                        id="reg-tloc"
                        type="text"
                        placeholder="India, Dubai"
                        value={form.targetLocation}
                        onChange={(e) =>
                          updateField("targetLocation", e.target.value)
                        }
                        className={inputClass("targetLocation")}
                      />
                      {errors.targetLocation && (
                        <p className="text-red-600 text-[12.5px] mt-1.5">
                          {errors.targetLocation}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {hasSource("maps") && (
                  <div className="border border-slate-200 rounded-[14px] p-[18px] pb-0.5 mb-[18px]">
                    <h3 className="text-[15px] font-bold text-slate-900 mb-3.5 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#097391]" />
                      Local businesses
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="mb-[18px]">
                        <label
                          htmlFor="reg-cat"
                          className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                        >
                          Business category
                        </label>
                        <input
                          id="reg-cat"
                          type="text"
                          placeholder="Restaurants, Dental clinics"
                          value={form.category}
                          onChange={(e) =>
                            updateField("category", e.target.value)
                          }
                          className={inputClass("category")}
                        />
                        {errors.category && (
                          <p className="text-red-600 text-[12.5px] mt-1.5">
                            {errors.category}
                          </p>
                        )}
                      </div>
                      <div className="mb-[18px]">
                        <label
                          htmlFor="reg-city"
                          className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                        >
                          City or area
                        </label>
                        <input
                          id="reg-city"
                          type="text"
                          placeholder="Chennai"
                          value={form.city}
                          onChange={(e) => updateField("city", e.target.value)}
                          className={inputClass("city")}
                        />
                        {errors.city && (
                          <p className="text-red-600 text-[12.5px] mt-1.5">
                            {errors.city}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="mb-[18px]">
                      <label className="flex gap-2.5 items-center text-[13.5px] text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.onlyWithWebsite}
                          onChange={(e) =>
                            updateField("onlyWithWebsite", e.target.checked)
                          }
                          className="w-4 h-4 accent-[#097391]"
                        />
                        <span>Only businesses that have a website</span>
                      </label>
                    </div>
                    <div className="mb-[18px]">
                      <label
                        htmlFor="reg-rate"
                        className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                      >
                        Minimum Google rating
                      </label>
                      <select
                        id="reg-rate"
                        value={form.minRating}
                        onChange={(e) =>
                          updateField("minRating", e.target.value)
                        }
                        className={inputClass("minRating")}
                      >
                        <option>Any</option>
                        <option>3.5+</option>
                        <option>4.0+</option>
                        <option>4.5+</option>
                      </select>
                    </div>

                    {/* Live Google Maps Leads Fetch & Import */}
                    <div className="mb-[18px] pt-1">
                      <button
                        type="button"
                        disabled={mapsLoading}
                        onClick={handleFetchMapsLeads}
                        className="w-full h-10 rounded-[10px] border border-[#097391] bg-teal-50/60 hover:bg-[#097391] text-[#097391] hover:text-white text-[13.5px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {mapsLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Fetching matching businesses...</span>
                          </>
                        ) : (
                          <>
                            <Search className="w-4 h-4" />
                            <span>Find Google Maps Leads</span>
                          </>
                        )}
                      </button>

                      {mapsError && (
                        <p className="text-red-600 text-[12.5px] mt-2">
                          {mapsError}
                        </p>
                      )}

                      {mapsImportedMsg && (
                        <p className="text-[#059669] bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-[12.5px] font-semibold mt-2">
                          {mapsImportedMsg}
                        </p>
                      )}

                      {mapsLeads.length > 0 && (
                        <div className="mt-3 rounded-[10px] border border-slate-200 bg-slate-50/60 overflow-hidden">
                          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 bg-white">
                            <span className="text-[12px] font-bold text-slate-800">
                              {mapsLeads.length} matched leads
                              <span className="ml-1.5 text-[10.5px] font-semibold text-[#097391] bg-teal-50 border border-teal-200 px-1.5 py-0.5 rounded">
                                {mapsSource === "google_places"
                                  ? "Google Places"
                                  : "Live Directory"}
                              </span>
                            </span>
                            <button
                              type="button"
                              disabled={mapsImporting}
                              onClick={handleImportMapsLeads}
                              className="px-2.5 py-1 rounded-md bg-[#097391] hover:bg-[#075f78] text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
                            >
                              {mapsImporting
                                ? "Importing..."
                                : `Import to Prospects`}
                            </button>
                          </div>

                          <div className="max-h-64 overflow-y-auto divide-y divide-slate-200/70">
                            {mapsLeads.map((biz) => (
                              <div
                                key={biz.id}
                                className="px-3 py-2.5 bg-white/80 hover:bg-white transition-colors"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-[13px] font-bold text-slate-900 leading-snug">
                                    {biz.name}
                                  </p>
                                  {biz.rating !== null && (
                                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded shrink-0">
                                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                      {biz.rating}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11.5px] text-slate-500 mt-0.5 line-clamp-1">
                                  {biz.address}
                                </p>
                                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] font-medium">
                                  {biz.phone && (
                                    <span className="inline-flex items-center gap-1 text-slate-700">
                                      <Phone className="w-3 h-3 text-slate-400" />
                                      {biz.phone}
                                    </span>
                                  )}
                                  {biz.website && (
                                    <a
                                      href={biz.website}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-[#097391] hover:underline"
                                    >
                                      <Globe className="w-3 h-3" />
                                      Website
                                    </a>
                                  )}
                                  {biz.mapsUrl && (
                                    <a
                                      href={biz.mapsUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-slate-600 hover:text-[#097391] hover:underline"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                      Google Maps
                                    </a>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {hasSource("api") && (
                  <div className="border border-slate-200 rounded-[14px] p-[18px] pb-0.5 mb-[18px]">
                    <h3 className="text-[15px] font-bold text-slate-900 mb-3.5 flex items-center gap-2">
                      <Plug className="w-4 h-4 text-[#097391]" />
                      API access
                    </h3>
                    <div className="mb-[18px]">
                      <label
                        htmlFor="reg-uc"
                        className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                      >
                        What will you build?
                      </label>
                      <select
                        id="reg-uc"
                        value={form.useCase}
                        onChange={(e) => updateField("useCase", e.target.value)}
                        className={inputClass("useCase")}
                      >
                        <option value="">Select</option>
                        <option>Lead generation</option>
                        <option>Data enrichment</option>
                        <option>CRM sync</option>
                        <option>Part of my own product</option>
                      </select>
                      {errors.useCase && (
                        <p className="text-red-600 text-[12.5px] mt-1.5">
                          {errors.useCase}
                        </p>
                      )}
                    </div>
                    <div className="mb-[18px]">
                      <label
                        htmlFor="reg-devmail"
                        className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                      >
                        Developer email{" "}
                        <span className="font-medium text-slate-500">
                          (optional)
                        </span>
                      </label>
                      <input
                        id="reg-devmail"
                        type="email"
                        placeholder="dev@company.com"
                        value={form.devEmail}
                        onChange={(e) =>
                          updateField("devEmail", e.target.value)
                        }
                        className={inputClass("devEmail")}
                      />
                    </div>

                    {/* 2 Options: Upload CSV/Excel File OR Enter API Key */}
                    <div className="mb-[18px]">
                      <span className="block text-[13.5px] font-semibold text-slate-900 mb-2">
                        Data connection method
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                        <button
                          type="button"
                          onClick={() => {
                            updateField("apiInputMethod", "file");
                            setErrors((prev) => {
                              const next = { ...prev };
                              delete next.apiKey;
                              return next;
                            });
                          }}
                          className={`flex items-center gap-2.5 rounded-[10px] border-[1.5px] px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                            form.apiInputMethod === "file"
                              ? "border-[#097391] bg-teal-50/70 text-[#097391]"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          <FileSpreadsheet className="w-4 h-4 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[13px] font-bold leading-tight">
                              Upload CSV / Excel
                            </span>
                            <small className="block text-[11px] opacity-80">
                              .csv, .xlsx, .xls
                            </small>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            updateField("apiInputMethod", "api_key");
                            setErrors((prev) => {
                              const next = { ...prev };
                              delete next.apiFile;
                              return next;
                            });
                          }}
                          className={`flex items-center gap-2.5 rounded-[10px] border-[1.5px] px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                            form.apiInputMethod === "api_key"
                              ? "border-[#097391] bg-teal-50/70 text-[#097391]"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          <KeyRound className="w-4 h-4 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[13px] font-bold leading-tight">
                              API Key
                            </span>
                            <small className="block text-[11px] opacity-80">
                              Connect using key
                            </small>
                          </div>
                        </button>
                      </div>

                      {form.apiInputMethod === "file" ? (
                        <div>
                          {form.apiFileName ? (
                            <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#097391]/40 bg-teal-50/40 px-3.5 py-2.5">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <FileSpreadsheet className="w-5 h-5 text-[#097391] shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-[13px] font-semibold text-slate-900 truncate">
                                    {form.apiFileName}
                                  </p>
                                  <p className="text-[11px] text-slate-500">
                                    {form.apiFileSize
                                      ? `${(form.apiFileSize / 1024).toFixed(1)} KB`
                                      : "Ready to upload"}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  updateField("apiFileName", "");
                                  updateField("apiFileSize", 0);
                                  updateField("apiFileType", "");
                                  updateField("apiFileData", "");
                                }}
                                className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                aria-label="Remove uploaded file"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <label
                              htmlFor="reg-api-file"
                              className={`flex flex-col items-center justify-center rounded-[10px] border-2 border-dashed px-4 py-5 text-center cursor-pointer transition-colors ${
                                errors.apiFile
                                  ? "border-red-500 bg-red-50/40"
                                  : "border-slate-300 bg-slate-50/60 hover:border-[#097391] hover:bg-teal-50/30"
                              }`}
                            >
                              <Upload className="w-5 h-5 text-[#097391] mb-1.5" />
                              <span className="text-[13px] font-semibold text-slate-800">
                                Click to upload CSV or Excel file
                              </span>
                              <span className="text-[11.5px] text-slate-500 mt-0.5">
                                Supports .csv, .xlsx, .xls (max 5 MB)
                              </span>
                              <input
                                id="reg-api-file"
                                type="file"
                                accept=".csv,.xlsx,.xls,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                                className="sr-only"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const lowerName = file.name.toLowerCase();
                                  if (
                                    !lowerName.endsWith(".csv") &&
                                    !lowerName.endsWith(".xlsx") &&
                                    !lowerName.endsWith(".xls")
                                  ) {
                                    setErrors((prev) => ({
                                      ...prev,
                                      apiFile: "Only .csv, .xlsx, or .xls files are allowed."
                                    }));
                                    return;
                                  }
                                  if (file.size > 5 * 1024 * 1024) {
                                    setErrors((prev) => ({
                                      ...prev,
                                      apiFile: "File size must be under 5 MB."
                                    }));
                                    return;
                                  }
                                  const reader = new FileReader();
                                  reader.onload = () => {
                                    const base64 = String(reader.result || "");
                                    setForm((prev) => ({
                                      ...prev,
                                      apiFileName: file.name,
                                      apiFileSize: file.size,
                                      apiFileType: file.type || "application/octet-stream",
                                      apiFileData: base64
                                    }));
                                    setErrors((prev) => {
                                      const next = { ...prev };
                                      delete next.apiFile;
                                      return next;
                                    });
                                  };
                                  reader.readAsDataURL(file);
                                }}
                              />
                            </label>
                          )}
                          {errors.apiFile && (
                            <p className="text-red-600 text-[12.5px] mt-1.5">
                              {errors.apiFile}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div>
                          <label
                            htmlFor="reg-api-key"
                            className="block text-[12.5px] font-semibold text-slate-700 mb-1"
                          >
                            Enter API key
                          </label>
                          <div className="relative">
                            <input
                              id="reg-api-key"
                              type={showApiKey ? "text" : "password"}
                              placeholder="sk_live_xxxxxxxxxxxxxxxx"
                              value={form.apiKey}
                              onChange={(e) => updateField("apiKey", e.target.value)}
                              className={`${inputClass("apiKey")} pr-16 font-mono text-[13.5px]`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowApiKey((v) => !v)}
                              className="absolute right-1.5 top-1.5 h-8 px-2.5 text-[13px] font-semibold text-[#097391] hover:text-[#075f78] cursor-pointer"
                            >
                              {showApiKey ? "Hide" : "Show"}
                            </button>
                          </div>
                          {errors.apiKey && (
                            <p className="text-red-600 text-[12.5px] mt-1.5">
                              {errors.apiKey}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {hasSource("db", "maps") && (
                  <div className="border border-slate-200 rounded-[14px] p-[18px] pb-0.5 mb-[18px]">
                    <h3 className="text-[15px] font-bold text-slate-900 mb-3.5 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#097391]" />
                      Outreach settings
                    </h3>
                    <div className="mb-[18px]">
                      <label
                        htmlFor="reg-lang"
                        className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                      >
                        Email language
                      </label>
                      <select
                        id="reg-lang"
                        value={form.emailLang}
                        onChange={(e) =>
                          updateField("emailLang", e.target.value)
                        }
                        className={inputClass("emailLang")}
                      >
                        <option>English</option>
                        <option>Tamil</option>
                        <option>Hindi</option>
                        <option>Arabic</option>
                        <option>Spanish</option>
                        <option>French</option>
                      </select>
                    </div>
                    <div className="mb-[18px]">
                      <label
                        htmlFor="reg-cap"
                        className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                      >
                        Daily email limit
                      </label>
                      <div className="flex items-center gap-3.5">
                        <input
                          type="range"
                          id="reg-cap"
                          min={50}
                          max={1000}
                          step={50}
                          value={form.dailyLimit}
                          onChange={(e) =>
                            updateField("dailyLimit", Number(e.target.value))
                          }
                          className="flex-1 accent-[#097391]"
                        />
                        <output className="min-w-[92px] text-right font-bold text-slate-900 tabular-nums">
                          {form.dailyLimit} / day
                        </output>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mb-[18px]">
                  <span className="block text-[13.5px] font-semibold text-slate-900 mb-2">
                    Contacts you expect to use each month
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {MONTHLY_VOLUMES.map((vol) => {
                      const active = form.monthlyVolume === vol;
                      return (
                        <button
                          key={vol}
                          type="button"
                          onClick={() => updateField("monthlyVolume", vol)}
                          className={`rounded-full px-3.5 py-2 text-[13.5px] font-semibold border transition-all cursor-pointer ${
                            active
                              ? "bg-teal-50 border-[#097391] text-[#097391]"
                              : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          {vol}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* Step 6: Review and launch */}
            {step === 6 && (
              <section>
                <h1 className="text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-slate-900 mb-1.5">
                  Review and launch
                </h1>
                <p className="text-[15px] text-slate-500 mb-7">
                  Check your setup, then add a payment method.
                </p>

                <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-[14px] px-[18px] py-4 mb-[22px]">
                  {summaryRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex justify-between gap-4 py-1.5 text-sm"
                    >
                      <span className="text-slate-500">{row.label}</span>
                      <b className="text-slate-900 text-right">{row.value}</b>
                    </div>
                  ))}
                </div>

                <div className="mb-[18px]">
                  <label
                    htmlFor="reg-cn"
                    className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                  >
                    Name on card
                  </label>
                  <input
                    id="reg-cn"
                    type="text"
                    autoComplete="cc-name"
                    value={form.cardName}
                    onChange={(e) => updateField("cardName", e.target.value)}
                    className={inputClass("cardName")}
                  />
                  {errors.cardName && (
                    <p className="text-red-600 text-[12.5px] mt-1.5">
                      {errors.cardName}
                    </p>
                  )}
                </div>

                <div className="mb-[18px]">
                  <label
                    htmlFor="reg-cc"
                    className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                  >
                    Card number
                  </label>
                  <input
                    id="reg-cc"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    value={form.cardNumber}
                    onChange={(e) => {
                      const formatted = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 19)
                        .replace(/(.{4})/g, "$1 ")
                        .trim();
                      updateField("cardNumber", formatted);
                    }}
                    className={inputClass("cardNumber")}
                  />
                  {errors.cardNumber && (
                    <p className="text-red-600 text-[12.5px] mt-1.5">
                      {errors.cardNumber}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="mb-[18px]">
                    <label
                      htmlFor="reg-ex"
                      className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                    >
                      Expiry
                    </label>
                    <input
                      id="reg-ex"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM/YY"
                      value={form.expiry}
                      onChange={(e) => {
                        let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                        if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
                        updateField("expiry", v);
                      }}
                      className={inputClass("expiry")}
                    />
                    {errors.expiry && (
                      <p className="text-red-600 text-[12.5px] mt-1.5">
                        {errors.expiry}
                      </p>
                    )}
                  </div>

                  <div className="mb-[18px]">
                    <label
                      htmlFor="reg-cv"
                      className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                    >
                      CVV
                    </label>
                    <input
                      id="reg-cv"
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="123"
                      value={form.cvv}
                      onChange={(e) =>
                        updateField(
                          "cvv",
                          e.target.value.replace(/\D/g, "").slice(0, 4)
                        )
                      }
                      className={inputClass("cvv")}
                    />
                    {errors.cvv && (
                      <p className="text-red-600 text-[12.5px] mt-1.5">
                        {errors.cvv}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mb-[18px]">
                  <label
                    htmlFor="reg-gst"
                    className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                  >
                    GST number{" "}
                    <span className="font-medium text-slate-500">
                      (optional, for invoices)
                    </span>
                  </label>
                  <input
                    id="reg-gst"
                    type="text"
                    placeholder="22AAAAA0000A1Z5"
                    value={form.gst}
                    onChange={(e) => updateField("gst", e.target.value)}
                    className={inputClass("gst")}
                  />
                </div>

                <div className="mb-[18px]">
                  <label className="flex gap-2.5 items-start text-[13.5px] text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.lawfulUse}
                      onChange={(e) =>
                        updateField("lawfulUse", e.target.checked)
                      }
                      className="mt-0.5 w-4 h-4 accent-[#097391]"
                    />
                    <span>
                      I will use this data lawfully and follow email and
                      data-protection rules in the countries I contact.
                    </span>
                  </label>
                  {errors.lawfulUse && (
                    <p className="text-red-600 text-[12.5px] mt-1.5">
                      {errors.lawfulUse}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-[12.5px] text-slate-500 mt-3.5">
                  <Lock className="w-3.5 h-3.5 text-[#097391]" />
                  <span>Payments are encrypted. Cancel anytime.</span>
                </div>
              </section>
            )}

            {/* Step 7: Done */}
            {step === 7 && (
              <section className="text-center py-8">
                <div className="w-[72px] h-[72px] rounded-full bg-[#059669] text-white grid place-items-center mx-auto mb-5 shadow-lg shadow-emerald-600/20">
                  <Check className="w-9 h-9 stroke-[3]" />
                </div>
                <h1 className="text-[28px] font-extrabold text-slate-900 mb-2">
                  You&apos;re all set, {firstName}
                </h1>
                <p className="text-[15px] text-slate-500 mb-7">
                  Your account is ready. We&apos;re preparing your first results
                  now.
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/super-admin")}
                  className="w-full h-[46px] rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-[15px] font-bold shadow-md shadow-[#097391]/20 cursor-pointer transition-all"
                >
                  Go to dashboard
                </button>
              </section>
            )}

            {/* Navigation Footer */}
            {step < 7 && (
              <div className="flex justify-between gap-3 mt-7">
                <button
                  type="button"
                  onClick={handleBack}
                  className={`h-[46px] px-[22px] rounded-[10px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 text-[15px] font-bold cursor-pointer transition-colors ${
                    step === 1 ? "invisible" : "visible"
                  }`}
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleNext}
                  className="h-[46px] px-[22px] rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 disabled:opacity-60 text-white text-[15px] font-bold shadow-md shadow-[#097391]/20 cursor-pointer disabled:cursor-not-allowed transition-all"
                >
                  {submitting
                    ? step === 1
                      ? "Sending code..."
                      : step === 2
                        ? "Verifying..."
                        : step === 6
                          ? "Launching..."
                          : "Saving..."
                    : step === 6
                      ? "Launch my account"
                      : "Continue"}
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
