"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";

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
    `w-full h-11 rounded-[10px] border px-3.5 text-[15px] text-slate-900 bg-white transition-all focus:outline-none focus:ring-4 ${
      errors[field]
        ? "border-red-600 focus:border-red-600 focus:ring-red-100"
        : "border-slate-200 focus:border-[#097391] focus:ring-[#097391]/15"
    }`;

  return (
    <div
      className="min-h-screen bg-white text-slate-900 grid grid-cols-1 lg:grid-cols-2 font-sans"
      onKeyDown={handleKeyDown}
    >
      {/* Left Side Panel */}
      <aside className="hidden lg:flex flex-col justify-between bg-[#F8FAFC] border-r border-slate-200 px-14 py-10">
        <Link href="/" className="flex items-center gap-2.5 w-fit">
          <img
            src="/pibi-logo.png"
            alt="PiBi Prospect AI"
            className="h-8 w-auto object-contain"
          />
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
            Prospect AI
          </span>
        </Link>

        <div className="my-auto py-12">
          <h2 className="text-[32px] leading-[1.2] font-extrabold tracking-[-0.01em] text-slate-900 max-w-[420px] mb-3.5">
            Your next customers are already in the data.
          </h2>
          <p className="text-[15px] text-slate-500 max-w-[420px] mb-7">
            Sign in to pick up your campaigns, check replies, and find new
            leads.
          </p>
          <div className="flex gap-3 flex-wrap">
            <div className="bg-white border border-slate-200 rounded-[14px] px-[18px] py-3.5 min-w-[130px] shadow-2xs">
              <b className="block text-[22px] font-extrabold text-[#097391]">
                105M+
              </b>
              <span className="text-[13px] text-slate-500">companies</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-[14px] px-[18px] py-3.5 min-w-[130px] shadow-2xs">
              <b className="block text-[22px] font-extrabold text-[#059669]">
                218M+
              </b>
              <span className="text-[13px] text-slate-500">
                local businesses
              </span>
            </div>
          </div>
        </div>

        <div className="text-[13px] text-slate-500">
          © {new Date().getFullYear()} Prospect AI
        </div>
      </aside>

      {/* Right Main Card */}
      <main className="flex items-start lg:items-center justify-center px-5 sm:px-6 py-8 lg:py-12">
        <div className="w-full max-w-[400px]">
          {/* Mobile Brand Header */}
          <Link href="/" className="lg:hidden flex items-center gap-2 mb-8 w-fit">
            <img
              src="/pibi-logo.png"
              alt="PiBi Prospect AI"
              className="h-7 w-auto object-contain"
            />
            <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
              Prospect AI
            </span>
          </Link>

          {/* Sign in view */}
          {view === "sign" && (
            <section>
              <h1 className="text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-slate-900 mb-1.5">
                Welcome back
              </h1>
              <p className="text-[15px] text-slate-500 mb-7">
                Sign in to your Prospect AI account.
              </p>

              <button
                type="button"
                onClick={() =>
                  setBanner("Google sign-in isn't connected in this preview.")
                }
                className="w-full h-[46px] rounded-[10px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 text-[15px] font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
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

              <div className="flex items-center gap-3 text-[13px] text-slate-500 my-[18px]">
                <span className="flex-1 h-px bg-slate-200" />
                <span>or sign in with email</span>
                <span className="flex-1 h-px bg-slate-200" />
              </div>

              {banner && (
                <div
                  role="alert"
                  className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-3.5 py-2.5 text-[13.5px] mb-[18px]"
                >
                  {banner}
                </div>
              )}

              <div className="mb-[18px]">
                <label
                  htmlFor="si-email"
                  className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                >
                  Work email
                </label>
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
                {errors.email && (
                  <p className="text-red-600 text-[12.5px] mt-1.5">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="mb-[18px]">
                <div className="flex justify-between items-baseline mb-1.5">
                  <label
                    htmlFor="si-pw"
                    className="block text-[13.5px] font-semibold text-slate-900"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      switchView("forgot");
                    }}
                    className="text-[13.5px] font-semibold text-[#097391] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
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
                <label className="flex gap-2.5 items-center text-[13.5px] text-slate-600 cursor-pointer">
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
                className="w-full h-[46px] rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-[15px] font-bold shadow-md shadow-[#097391]/20 cursor-pointer transition-all disabled:opacity-70 disabled:cursor-wait"
              >
                {submitting ? "Signing in…" : "Sign in"}
              </button>

              <p className="text-center text-slate-500 mt-6 text-sm">
                New to Prospect AI?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[#097391] hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </section>
          )}

          {/* Forgot password view */}
          {view === "forgot" && (
            <section>
              <button
                type="button"
                onClick={() => switchView("sign")}
                className="text-[13.5px] font-semibold text-[#097391] hover:underline mb-5 cursor-pointer"
              >
                ← Back to sign in
              </button>
              <h1 className="text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-slate-900 mb-1.5">
                Reset your password
              </h1>
              <p className="text-[15px] text-slate-500 mb-7">
                Enter your email and we&apos;ll send you a link to choose a new
                password.
              </p>

              <div className="mb-[18px]">
                <label
                  htmlFor="si-femail"
                  className="block text-[13.5px] font-semibold text-slate-900 mb-1.5"
                >
                  Work email
                </label>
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
                {errors.forgotEmail && (
                  <p className="text-red-600 text-[12.5px] mt-1.5">
                    {errors.forgotEmail}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleSendReset}
                className="w-full h-[46px] rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-[15px] font-bold shadow-md shadow-[#097391]/20 cursor-pointer transition-all"
              >
                Send reset link
              </button>
            </section>
          )}

          {/* Reset link sent view */}
          {view === "sent" && (
            <section>
              <div className="w-16 h-16 rounded-full bg-[#059669] text-white grid place-items-center mb-5 shadow-md shadow-emerald-600/20">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>
              <h1 className="text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-slate-900 mb-1.5">
                Check your inbox
              </h1>
              <p className="text-[15px] text-slate-500 mb-7">
                If an account exists for{" "}
                <b className="text-slate-900">{sentTo}</b>, a reset link is on
                its way. It expires in 30 minutes.
              </p>

              <button
                type="button"
                onClick={() => switchView("sign")}
                className="w-full h-[46px] rounded-[10px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 text-[15px] font-bold cursor-pointer transition-colors"
              >
                Back to sign in
              </button>

              <p className="text-center text-slate-500 mt-6 text-sm">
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
            </section>
          )}

          {/* Signed in success view */}
          {view === "ok" && (
            <section>
              <div className="w-16 h-16 rounded-full bg-[#059669] text-white grid place-items-center mb-5 shadow-md shadow-emerald-600/20">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>
              <h1 className="text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-slate-900 mb-1.5">
                You&apos;re signed in
              </h1>
              <p className="text-[15px] text-slate-500 mb-7">
                Taking you to your dashboard.
              </p>

              <button
                type="button"
                onClick={() => router.push("/login")}
                className="w-full h-[46px] rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-[15px] font-bold shadow-md shadow-[#097391]/20 cursor-pointer transition-all"
              >
                Go to dashboard
              </button>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
