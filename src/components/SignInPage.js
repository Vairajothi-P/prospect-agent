"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  Database,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  UserCheck
} from "lucide-react";

const MAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignInPage() {
  const router = useRouter();
  const [view, setView] = useState("sign"); // "sign" | "forgot" | "sent" | "ok"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resendText, setResendText] = useState("send it again");

  const emailRef = useRef(null);
  const pwRef = useRef(null);
  const forgotRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.sessionStorage.getItem("pibi_prefill_login");
    if (!raw) return;
    window.sessionStorage.removeItem("pibi_prefill_login");
    Promise.resolve().then(() => {
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.email) setEmail(parsed.email);
        if (parsed?.password) setPassword(parsed.password);
      } catch {
        // ignore invalid payload
      }
    });
  }, []);

  const clearError = (key) => {
    setBanner("");
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const switchView = (nextView) => {
    setBanner("");
    setErrors({});
    setView(nextView);
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  };

  const handleSignIn = async () => {
    const nextErr = {};
    if (!MAIL_RE.test(email.trim())) {
      nextErr.email = "Enter a valid email, like you@company.com.";
    }
    if (!password) {
      nextErr.password = "Enter your password.";
    }
    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      if (nextErr.email && emailRef.current) emailRef.current.focus();
      else if (nextErr.password && pwRef.current) pwRef.current.focus();
      return;
    }

    setBanner("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/team/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBanner(data.error || "Invalid email or password.");
        setSubmitting(false);
        return;
      }

      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(
          "pibi_team_role",
          data.user?.role || data.team || "admin"
        );
      }
      router.replace(data.redirectTo || "/admin-panel");
    } catch {
      setBanner("Unable to reach server. Please try again.");
      setSubmitting(false);
    }
  };

  const handleSendReset = () => {
    if (!MAIL_RE.test(forgotEmail.trim())) {
      setErrors({ forgotEmail: "Enter the email you signed up with." });
      if (forgotRef.current) forgotRef.current.focus();
      return;
    }
    setSentTo(forgotEmail.trim());
    setResendText("send it again");
    switchView("sent");
  };

  const handleKeyDown = (e) => {
    if (e.key !== "Enter" || e.target.tagName === "BUTTON") return;
    if (view === "sign") handleSignIn();
    else if (view === "forgot") handleSendReset();
  };

  const inputClass = (field) =>
    `w-full h-12 rounded-xl border pl-11 pr-4 text-[15px] text-slate-900 bg-slate-50/70 focus:bg-white transition-all focus:outline-none focus:ring-4 ${
      errors[field]
        ? "border-red-600 focus:border-red-600 focus:ring-red-100"
        : "border-slate-200 focus:border-[#097391] focus:ring-[#097391]/15"
    }`;

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#F1F8FA] via-[#F8FAFC] to-[#E6F4F6] text-slate-900 flex flex-col font-sans relative overflow-hidden"
      onKeyDown={handleKeyDown}
    >
      {/* Subtle decorative background shapes */}
      <div className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-[#097391]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#0d9488]/10 blur-3xl" />

      {/* Top Bar (desktop only) */}
      <header className="hidden lg:flex relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-7 pb-2 items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img
            src="/pibi-logo.png"
            alt="PiBi Prospect AI"
            className="h-9 w-auto object-contain"
          />
          <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
            Prospect AI
          </span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-white border border-slate-200/80 shadow-2xs text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          Back to Home
        </Link>
      </header>

      {/* Main 2-column centered layout */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-5 sm:px-10 py-8 flex flex-col justify-center">
        {/* Mobile Sign In Heading */}
        <div className="lg:hidden text-center mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Sign in
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Access your Prospect AI workspace
          </p>
        </div>
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Value Prop Column (desktop only) */}
          <section className="hidden lg:block space-y-7">
            <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-white border border-teal-200/80 text-[#097391] text-sm font-bold shadow-2xs">
              B2B Prospecting Platform
            </span>

            <div>
              <h2 className="text-4xl sm:text-5xl lg:text-[52px] leading-[1.12] font-extrabold tracking-tight text-slate-900">
                Your next customers are{" "}
                <span className="text-[#097391]">already in the data.</span>
              </h2>
              <p className="text-base sm:text-[17px] text-slate-600 mt-5 max-w-lg leading-relaxed">
                Sign in to pick up your campaigns, check replies, and discover
                verified decision-makers across industries.
              </p>
            </div>

            <div className="space-y-5 pt-2">
              {[
                {
                  icon: Building2,
                  title: "105M+ Companies",
                  desc: "Verified firmographics, tech stack & decision-maker contacts."
                },
                {
                  icon: Database,
                  title: "218M+ Local Businesses",
                  desc: "Live Google Maps & regional prospecting with instant enrichment."
                },
                {
                  icon: Sparkles,
                  title: "AI Scribe & Pipeline Sync",
                  desc: "Personalized outreach drafts and stage-wise CRM handoffs."
                }
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#097391]" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {feat.title}
                      </h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right Elevated Sign-in Card */}
          <section className="flex justify-center lg:justify-end">
            <div className="w-full max-w-[480px] bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-200/60 px-8 sm:px-10 pt-11 pb-9 relative mt-4 lg:mt-0">
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 w-14 h-14 rounded-2xl bg-white border border-slate-200/80 shadow-md flex items-center justify-center">
                <UserCheck className="w-6 h-6 text-[#097391]" />
              </div>

              {/* Sign in view */}
              {view === "sign" && (
                <div>
                  <div className="text-center mb-6">
                    <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-900">
                      Welcome back
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                      Sign in to your Prospect AI account.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setBanner("Google sign-in isn't connected in this preview.")
                    }
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 text-sm font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 48 48" aria-hidden="true">
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"
                      />
                    </svg>
                    Continue with Google
                  </button>

                  <div className="flex items-center gap-3 text-xs text-slate-400 my-4">
                    <span className="flex-1 h-px bg-slate-200" />
                    <span>or sign in with email</span>
                    <span className="flex-1 h-px bg-slate-200" />
                  </div>

                  {banner && (
                    <div
                      role="alert"
                      className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-3.5 py-2.5 text-xs font-medium mb-4"
                    >
                      {banner}
                    </div>
                  )}

                  <div className="mb-4">
                    <label
                      htmlFor="si-email"
                      className="block text-sm font-semibold text-slate-700 mb-1.5"
                    >
                      Work Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={emailRef}
                        id="si-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          clearError("email");
                        }}
                        className={inputClass("email")}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-600 text-xs mt-1.5">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="mb-4">
                    <div className="flex justify-between items-baseline mb-1.5">
                      <label
                        htmlFor="si-pw"
                        className="block text-sm font-semibold text-slate-700"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(email);
                          switchView("forgot");
                        }}
                        className="text-xs font-semibold text-[#097391] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={pwRef}
                        id="si-pw"
                        type={showPw ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          clearError("password");
                        }}
                        className={`${inputClass("password")} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        aria-label={showPw ? "Hide password" : "Show password"}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPw ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-red-600 text-xs mt-1.5">
                        {errors.password}
                      </p>
                    )}
                  </div>

                  <div className="mb-5">
                    <label className="flex gap-2.5 items-center text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                        className="w-4 h-4 accent-[#097391]"
                      />
                      <span>Keep me signed in on this device</span>
                    </label>
                  </div>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSignIn}
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-[15px] font-bold shadow-md shadow-[#097391]/20 cursor-pointer transition-all disabled:opacity-70 disabled:cursor-wait"
                  >
                    {submitting ? "Signing in…" : "Sign In"}
                  </button>

                  <p className="text-center text-slate-500 mt-5 text-sm">
                    New to Prospect AI?{" "}
                    <Link
                      href="/register?fresh=1"
                      className="font-semibold text-[#097391] hover:underline"
                    >
                      Create an account
                    </Link>
                  </p>
                </div>
              )}

              {/* Forgot password view */}
              {view === "forgot" && (
                <div>
                  <button
                    type="button"
                    onClick={() => switchView("sign")}
                    className="text-xs font-semibold text-[#097391] hover:underline mb-4 cursor-pointer"
                  >
                    ← Back to sign in
                  </button>
                  <h1 className="text-2xl font-extrabold text-slate-900 mb-1.5">
                    Reset your password
                  </h1>
                  <p className="text-sm text-slate-500 mb-6">
                    Enter your email and we&apos;ll send you a link to choose a
                    new password.
                  </p>

                  <div className="mb-5">
                    <label
                      htmlFor="si-femail"
                      className="block text-sm font-semibold text-slate-700 mb-1.5"
                    >
                      Work Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={forgotRef}
                        id="si-femail"
                        type="email"
                        autoComplete="email"
                        placeholder="you@company.com"
                        value={forgotEmail}
                        onChange={(e) => {
                          setForgotEmail(e.target.value);
                          clearError("forgotEmail");
                        }}
                        className={inputClass("forgotEmail")}
                      />
                    </div>
                    {errors.forgotEmail && (
                      <p className="text-red-600 text-xs mt-1.5">
                        {errors.forgotEmail}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleSendReset}
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-[15px] font-bold shadow-md shadow-[#097391]/20 cursor-pointer transition-all"
                  >
                    Send reset link
                  </button>
                </div>
              )}

              {/* Reset link sent view */}
              {view === "sent" && (
                <div>
                  <div className="w-14 h-14 rounded-full bg-[#059669] text-white grid place-items-center mx-auto mb-5 shadow-md shadow-emerald-600/20">
                    <Check className="w-7 h-7 stroke-[3]" />
                  </div>
                  <h1 className="text-2xl font-extrabold text-center text-slate-900 mb-1.5">
                    Check your inbox
                  </h1>
                  <p className="text-sm text-center text-slate-500 mb-6">
                    If an account exists for{" "}
                    <b className="text-slate-900">{sentTo}</b>, a reset link is
                    on its way. It expires in 30 minutes.
                  </p>

                  <button
                    type="button"
                    onClick={() => switchView("sign")}
                    className="w-full h-12 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 text-[15px] font-bold cursor-pointer transition-colors"
                  >
                    Back to sign in
                  </button>

                  <p className="text-center text-slate-500 mt-5 text-sm">
                    Didn&apos;t get it? Check spam, or{" "}
                    <button
                      type="button"
                      onClick={() => setResendText("link sent again")}
                      className="font-semibold text-[#097391] hover:underline cursor-pointer"
                    >
                      {resendText}
                    </button>
                    .
                  </p>
                </div>
              )}

              {/* Signed in success view */}
              {view === "ok" && (
                <div>
                  <div className="w-14 h-14 rounded-full bg-[#059669] text-white grid place-items-center mx-auto mb-5 shadow-md shadow-emerald-600/20">
                    <Check className="w-7 h-7 stroke-[3]" />
                  </div>
                  <h1 className="text-2xl font-extrabold text-center text-slate-900 mb-1.5">
                    You&apos;re signed in
                  </h1>
                  <p className="text-sm text-center text-slate-500 mb-6">
                    Taking you to your dashboard.
                  </p>

                  <button
                    type="button"
                    onClick={() => router.push("/login")}
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-[15px] font-bold shadow-md shadow-[#097391]/20 cursor-pointer transition-all"
                  >
                    Go to dashboard
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
