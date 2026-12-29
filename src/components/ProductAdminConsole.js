"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  Building2,
  Check,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  Headphones,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Package,
  Pencil,
  Settings,
  Shield,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  Users,
  X
} from "lucide-react";

const INITIAL_REGISTRATIONS = [
  {
    id: 1,
    name: "Priya Raman",
    biz: "Silk Bloom Decor",
    email: "priya@silkbloom.in",
    src: "B2B database, Maps",
    at: "Today, 10:42",
    st: "pending",
    details: {
      phone: "+91 98401 22310",
      role: "Founder & Head of Growth",
      website: "https://silkbloom.in",
      industry: "Interior Design & Event Decor",
      companySize: "11–50 employees",
      hqLocation: "Chennai, India",
      targetGeography: "India (Tier 1 & Tier 2 cities), UAE",
      targetProducts: "Corporate event floral installations, luxury wedding decor, boutique hotel styling",
      icp: "Event planners, hospitality procurement managers, corporate admin heads",
      monthlyVolume: "2,500 – 5,000 leads/mo",
      sourceConfig: "Target Regions: Bengaluru, Mumbai, Chennai, Dubai · Categories: Event Venues, Luxury Hotels, Wedding Planners · Radius: 25 km",
      planRequested: "Growth (₹7,999/mo)"
    }
  },
  {
    id: 2,
    name: "Arun Kumar",
    biz: "AK Digital",
    email: "arun.k@gmail.com",
    src: "B2B database",
    at: "Today, 09:15",
    st: "pending",
    details: {
      phone: "+91 97104 88122",
      role: "Managing Partner",
      website: "https://akdigital.co",
      industry: "B2B Performance Marketing Agency",
      companySize: "1–10 employees",
      hqLocation: "Bengaluru, India",
      targetGeography: "United States, UK, Singapore",
      targetProducts: "SEO retainers, paid search management, conversion rate optimization",
      icp: "SaaS founders, D2C e-commerce directors, VP Marketing",
      monthlyVolume: "1,000 – 2,500 leads/mo",
      sourceConfig: "Job Titles: Founder, CMO, VP Marketing, Growth Lead · Industries: SaaS, E-commerce, FinTech · Company Size: 10–200",
      planRequested: "Starter (₹2,999/mo)"
    }
  },
  {
    id: 3,
    name: "Sara Mitchell",
    biz: "NorthPeak Analytics",
    email: "sara@northpeak.io",
    src: "API",
    at: "Yesterday",
    st: "pending",
    details: {
      phone: "+1 (415) 890-4412",
      role: "VP of Revenue Operations",
      website: "https://northpeak.io",
      industry: "Enterprise Data & BI Software",
      companySize: "51–200 employees",
      hqLocation: "Austin, TX, USA",
      targetGeography: "North America, Western Europe",
      targetProducts: "Embedded BI dashboards, warehouse sync connectors, revenue intelligence",
      icp: "VP Engineering, Head of Data, RevOps Directors",
      monthlyVolume: "10,000+ API calls/mo",
      sourceConfig: "API Scope: Company Enrichment + Decision Maker Lookup · Auth: Bearer Token · Webhook URL: https://api.northpeak.io/webhooks/reachly · Rate Limit: 120 req/min",
      planRequested: "Scale (₹19,999/mo)"
    }
  },
  {
    id: 4,
    name: "Meena Iyer",
    biz: "CloudKitchen Co",
    email: "meena@cloudkitchen.co",
    src: "B2B database, Explorer",
    at: "2 days ago",
    st: "approved",
    amt: 4999,
    details: {
      phone: "+91 98200 55190",
      role: "Head of Partnerships",
      website: "https://cloudkitchen.co",
      industry: "FoodTech & Cloud Kitchens",
      companySize: "51–200 employees",
      hqLocation: "Mumbai, India",
      targetGeography: "India (Metro cities)",
      targetProducts: "Franchise kitchen partnerships, corporate catering subscriptions",
      icp: "Corporate HR & Admin heads, commercial real estate brokers, F&B brands",
      monthlyVolume: "2,500 – 5,000 leads/mo",
      sourceConfig: "B2B Filters: Corporate HR, Office Managers · Explorer: Commercial Kitchens & Business Parks across Mumbai, Pune, Delhi NCR",
      planRequested: "Growth (₹4,999/mo)"
    }
  },
  {
    id: 5,
    name: "Test User",
    biz: "asdf",
    email: "asdf@mailinator.com",
    src: "API",
    at: "6 days ago",
    st: "rejected",
    details: {
      phone: "0000000000",
      role: "Tester",
      website: "https://example.com",
      industry: "Other",
      companySize: "1–10 employees",
      hqLocation: "Unknown",
      targetGeography: "Global",
      targetProducts: "Testing API endpoints",
      icp: "Test accounts",
      monthlyVolume: "< 500 calls/mo",
      sourceConfig: "API Scope: Sandbox Test · Webhook URL: — · Disposable email flagged during review",
      planRequested: "Starter (₹2,999/mo)"
    }
  }
];

const INITIAL_CUSTOMERS = [
  {
    name: "Kavya Nair",
    biz: "Urban Roots Interiors",
    email: "kavya@urbanroots.in",
    plan: "Growth",
    used: 412,
    total: 500,
    status: "Active",
    joined: "2026-12-02",
    usage: [210, 150, 52]
  },
  {
    name: "Daniel Cruz",
    biz: "FleetWise",
    email: "daniel@fleetwise.com",
    plan: "Scale",
    used: 3870,
    total: 5000,
    status: "Active",
    joined: "2026-11-18",
    usage: [2200, 1100, 570]
  },
  {
    name: "Rahul Menon",
    biz: "Menon Exports",
    email: "rahul@menonexports.in",
    plan: "Starter",
    used: 100,
    total: 100,
    status: "Out of credits",
    joined: "2026-11-05",
    usage: [60, 40, 0]
  },
  {
    name: "Fatima Noor",
    biz: "BrightDent Supplies",
    email: "fatima@brightdent.ae",
    plan: "Growth",
    used: 260,
    total: 500,
    status: "Active",
    joined: "2026-10-21",
    usage: [150, 110, 0]
  },
  {
    name: "Vikram Rao",
    biz: "Rao Logistics",
    email: "vikram@raologistics.in",
    plan: "Starter",
    used: 85,
    total: 100,
    status: "Suspended",
    joined: "2026-10-02",
    usage: [50, 35, 0]
  },
  {
    name: "Arjun Mehta",
    biz: "Apex Freight",
    email: "arjun@apexfreight.in",
    plan: "Growth",
    used: 340,
    total: 500,
    status: "Active",
    joined: "2026-09-14",
    usage: [200, 100, 40]
  }
];

const INITIAL_PAYMENTS = [
  {
    id: 0,
    customer: "Kavya Nair",
    biz: "Urban Roots Interiors",
    amount: 2999,
    method: "UPI",
    status: "Paid",
    date: "24 Dec 2026"
  },
  {
    id: 1,
    customer: "Daniel Cruz",
    biz: "FleetWise",
    amount: 12999,
    method: "Card",
    status: "Paid",
    date: "21 Dec 2026"
  },
  {
    id: 2,
    customer: "Meena Iyer",
    biz: "CloudKitchen Co",
    amount: 4999,
    method: "Razorpay link",
    status: "Pending",
    date: "22 Dec 2026"
  },
  {
    id: 3,
    customer: "Rahul Menon",
    biz: "Menon Exports",
    amount: 999,
    method: "Card",
    status: "Failed",
    date: "19 Dec 2026"
  },
  {
    id: 4,
    customer: "Fatima Noor",
    biz: "BrightDent Supplies",
    amount: 2999,
    method: "Bank transfer",
    status: "Paid",
    date: "15 Dec 2026"
  }
];

const INITIAL_AUDITS = [
  {
    time: "24 Dec, 10:51",
    admin: "Admin Anita",
    role: "Admin",
    action: "Login",
    details: "Signed in from Chennai",
    ip: "49.37.x.x",
    review: false
  },
  {
    time: "24 Dec, 10:48",
    admin: "Admin Anita",
    role: "Admin",
    action: "Assign leads",
    details: "120 leads to Marketing team",
    ip: "49.37.x.x",
    review: false
  },
  {
    time: "24 Dec, 09:30",
    admin: "Admin Rohan",
    role: "Admin",
    action: "Remove leads",
    details: "Removed 340 leads in one action",
    ip: "103.21.x.x",
    review: true
  },
  {
    time: "23 Dec, 17:12",
    admin: "Admin Anita",
    role: "Admin",
    action: "Push CRM",
    details: "Pushed 85 leads to Zoho CRM",
    ip: "49.37.x.x",
    review: false
  },
  {
    time: "23 Dec, 15:40",
    admin: "Admin Rohan",
    role: "Admin",
    action: "Settings change",
    details: "Daily email limit 200 to 1,000",
    ip: "103.21.x.x",
    review: false
  },
  {
    time: "23 Dec, 11:05",
    admin: "Admin Rohan",
    role: "Admin",
    action: "Unlock",
    details: "Unlocked 600 contacts (credits used: 600)",
    ip: "103.21.x.x",
    review: true
  },
  {
    time: "22 Dec, 18:22",
    admin: "Admin Anita",
    role: "Admin",
    action: "Login",
    details: "Failed sign-in, wrong password",
    ip: "49.37.x.x",
    review: false
  }
];

const INITIAL_PACKS = [
  {
    name: "Starter",
    badge: "Starter Plan",
    subtitle: "Ideal for solo founders and early B2B outreach.",
    credits: 100,
    price: 999,
    unit: "100 credits / mo",
    active: true,
    entitlements: [
      "100 verified prospect unlocks",
      "B2B database & Google Maps access",
      "CSV export & CRM stage sync",
      "1 team admin seat included"
    ],
    billingNote: "Automated Razorpay Billing"
  },
  {
    name: "Growth",
    badge: "Growth Plan",
    subtitle: "Built for scaling marketing & sales pipelines.",
    credits: 500,
    price: 2999,
    unit: "500 credits / mo",
    active: true,
    entitlements: [
      "500 verified prospect unlocks",
      "B2B database, Maps & Explorer access",
      "AI Scribe email drafts & handoffs",
      "Up to 5 team member seats"
    ],
    billingNote: "Automated Razorpay Billing"
  },
  {
    name: "Scale",
    badge: "Scale Plan",
    subtitle: "High-volume enrichment and API access for teams.",
    credits: 5000,
    price: 12999,
    unit: "5,000 credits / mo",
    active: true,
    entitlements: [
      "5,000 verified prospect unlocks",
      "Full API & webhook enrichment access",
      "Priority support & audit exports",
      "Unlimited team member seats"
    ],
    billingNote: "Automated Razorpay Billing"
  }
];

const INITIAL_TICKETS = [
  {
    id: "#1042",
    customer: "Kavya Nair",
    subject: "Can't export leads to CSV",
    status: "Open",
    opened: "Today"
  },
  {
    id: "#1041",
    customer: "Daniel Cruz",
    subject: "Need more API credits",
    status: "Open",
    opened: "Yesterday"
  },
  {
    id: "#1038",
    customer: "Fatima Noor",
    subject: "GST number wrong on invoice",
    status: "Resolved",
    opened: "3 days ago"
  }
];

const INITIAL_TEMPLATES = [
  {
    name: "Registration approved",
    subject: "Your Prospect AI account is approved",
    body: "Hi {{name}}, your account is approved. Pay {{amount}} using this link to get started: {{payment_link}}"
  },
  {
    name: "Registration rejected",
    subject: "About your Prospect AI registration",
    body: "Hi {{name}}, we couldn't approve your registration. Reason: {{reason}}."
  },
  {
    name: "Payment received",
    subject: "We received your payment",
    body: "Hi {{name}}, thanks for your payment. Your account is now active."
  },
  {
    name: "Welcome",
    subject: "Welcome to Prospect AI",
    body: "Hi {{name}}, here is how to run your first search."
  }
];

const INITIAL_SOURCES = [
  {
    name: "B2B database",
    desc: "105M+ companies and decision-makers",
    enabled: true
  },
  {
    name: "Google Maps dataset",
    desc: "218M+ local businesses",
    enabled: true
  },
  {
    name: "Explorer",
    desc: "Search and filter the company graph",
    enabled: true
  },
  {
    name: "API access",
    desc: "CSV upload and API key",
    enabled: false
  }
];

const NAV_ITEMS = [
  { id: "dash", label: "Dashboard", icon: LayoutDashboard },
  { id: "reg", label: "Registrations", icon: FileText },
  { id: "cust", label: "Customers", icon: Building2 },
  { id: "pay", label: "Payments", icon: CreditCard },
  { id: "use", label: "Usage", icon: TrendingUp },
  { id: "aud", label: "Audit log", icon: ShieldAlert },
  { id: "plan", label: "Plans and credits", icon: Package },
  { id: "supp", label: "Support", icon: Headphones },
  { id: "set", label: "Settings", icon: Settings }
];

const PAGE_TITLES = {
  dash: "Dashboard",
  reg: "Registrations",
  cust: "Customers",
  cd: "Customer",
  pay: "Payments",
  use: "Usage",
  aud: "Audit log",
  plan: "Plans and credits",
  supp: "Support",
  set: "Settings"
};

const PAGE_SUBTITLES = {
  dash: "Overall product performance, pending approvals, and recent admin activity.",
  reg: "Review new sign-ups, approve accounts, and send payment links.",
  cust: "Manage active customers, plan usage, credits, and admin logins.",
  cd: "Customer account overview, credit balance, usage breakdown, and payments.",
  pay: "Track subscription payments, send payment links, and manage invoices.",
  use: "Credits consumed across B2B database, Google Maps dataset, and API.",
  aud: "Monitor admin sign-ins, lead assignments, settings changes, and bulk actions.",
  plan: "Configure subscription tiers and credit pack pricing.",
  supp: "Track and resolve customer support tickets.",
  set: "Manage available data sources, security rules, and email templates."
};

const MAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

function StatusBadge({ label, tone = "warn" }) {
  const styles = {
    ok: "bg-emerald-50 text-emerald-700 border-emerald-200",
    paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    info: "bg-teal-50 text-[#097391] border-teal-200",
    approved: "bg-teal-50 text-[#097391] border-teal-200",
    warn: "bg-amber-50 text-amber-800 border-amber-200",
    pending: "bg-amber-50 text-amber-800 border-amber-200",
    bad: "bg-red-50 text-red-700 border-red-200",
    rejected: "bg-red-50 text-red-700 border-red-200"
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-bold whitespace-nowrap ${
        styles[tone] || styles.warn
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export default function ProductAdminConsole() {
  // Auth state
  const [signedIn, setSignedIn] = useState(false);
  const [loginStep, setLoginStep] = useState(1);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPw, setAdminPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loginErrors, setLoginErrors] = useState({});
  const otpRefs = useRef([]);

  // App state
  const [activeNav, setActiveNav] = useState("dash");
  const [selectedCustomerIdx, setSelectedCustomerIdx] = useState(0);
  const [registrations, setRegistrations] = useState(INITIAL_REGISTRATIONS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [audits, setAudits] = useState(INITIAL_AUDITS);
  const [packs, setPacks] = useState(INITIAL_PACKS);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [templates, setTemplates] = useState(INITIAL_TEMPLATES);
  const [dataSources, setDataSources] = useState(INITIAL_SOURCES);
  const [require2fa, setRequire2fa] = useState(true);
  const [autoSignOut, setAutoSignOut] = useState(true);

  const [paymentFilter, setPaymentFilter] = useState("All");
  const [auditFilter, setAuditFilter] = useState("All");

  // Modal & toast state
  const [modal, setModal] = useState(null);
  const [modalInput, setModalInput] = useState("");
  const [modalInput2, setModalInput2] = useState("");
  const [modalError, setModalError] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 3000);
  };

  const adminHandle = useMemo(() => {
    const part = adminEmail.split("@")[0];
    return part || "Product owner";
  }, [adminEmail]);

  const addAudit = (action, details) => {
    setAudits((prev) => [
      {
        time: "Just now",
        admin: adminHandle,
        role: "Super admin",
        action,
        details,
        ip: "—",
        review: false
      },
      ...prev
    ]);
  };

  const pendingCount = useMemo(
    () => registrations.filter((r) => r.st === "pending").length,
    [registrations]
  );

  const handleLoginStep1 = () => {
    const err = {};
    if (!MAIL_RE.test(adminEmail.trim())) {
      err.email = "Enter a valid admin email.";
    }
    if (adminPw.length < 8) {
      err.pw = "Password must be at least 8 characters.";
    }
    setLoginErrors(err);
    if (Object.keys(err).length > 0) return;
    setLoginStep(2);
    setTimeout(() => otpRefs.current[0]?.focus(), 20);
  };

  const handleLoginStep2 = () => {
    if (!/^\d{6}$/.test(otp.join(""))) {
      setLoginErrors({ otp: "Enter all 6 digits." });
      return;
    }
    setLoginErrors({});
    setSignedIn(true);
    setActiveNav("dash");
  };

  const handleOtpChange = (idx, raw) => {
    const val = raw.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    setLoginErrors((prev) => ({ ...prev, otp: "" }));
    if (val && otpRefs.current[idx + 1]) {
      otpRefs.current[idx + 1].focus();
    }
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !otp[idx] && otpRefs.current[idx - 1]) {
      otpRefs.current[idx - 1].focus();
    }
  };

  const handleOtpPaste = (e) => {
    const text = (e.clipboardData.getData("text") || "")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    text.split("").forEach((ch, idx) => {
      next[idx] = ch;
    });
    setOtp(next);
    otpRefs.current[Math.min(text.length, 5)]?.focus();
  };

  const handleSignOut = () => {
    setSignedIn(false);
    setLoginStep(1);
    setAdminPw("");
    setOtp(["", "", "", "", "", ""]);
    setLoginErrors({});
  };

  const openModal = (type, payload, default1 = "", default2 = "") => {
    setModal({ type, payload });
    setModalInput(default1);
    setModalInput2(default2);
    setModalError("");
  };

  const closeModal = () => {
    setModal(null);
    setModalError("");
  };

  const handleDirectApprove = (reg) => {
    const defaultAmt = reg.amt || 4999;
    setRegistrations((prev) =>
      prev.map((r) =>
        r.id === reg.id ? { ...r, st: "approved", amt: defaultAmt } : r
      )
    );
    addAudit(
      "Approve registration",
      `${reg.name} approved, ${inr(defaultAmt)}`
    );
    showToast(`Approved ${reg.name}. Payment link sent to ${reg.email}`);
  };

  // Login screen
  if (!signedIn) {
    return (
      <div
        className="min-h-screen bg-gradient-to-br from-[#F1F8FA] via-[#F8FAFC] to-[#E6F4F6] text-slate-900 flex flex-col font-sans relative overflow-hidden"
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target.tagName === "INPUT") {
            e.preventDefault();
            if (loginStep === 1) handleLoginStep1();
            else handleLoginStep2();
          }
        }}
      >
        {/* Subtle decorative background shapes matching img1 */}
        <div className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-[#097391]/5 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#0d9488]/10 blur-3xl" />

        {/* Top Bar */}
        <header className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-10 pt-5 sm:pt-7 pb-2 flex items-center justify-between gap-2">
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
        <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-10 py-6 sm:py-8 flex items-center">
          <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left Value Prop Column */}
            <section className="space-y-7">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-white border border-teal-200/80 text-[#097391] text-sm font-bold shadow-2xs">
                Product Admin Console
              </span>

              <div>
                <h2 className="text-4xl sm:text-5xl lg:text-[52px] leading-[1.12] font-extrabold tracking-tight text-slate-900">
                  Run your product from{" "}
                  <span className="text-[#097391]">one place.</span>
                </h2>
                <p className="text-base sm:text-[17px] text-slate-600 mt-5 max-w-lg leading-relaxed">
                  Approve customer sign-ups, track payments, manage credit
                  allocations, and monitor admin activity securely.
                </p>
              </div>

              <div className="space-y-5 pt-2">
                {[
                  {
                    icon: Shield,
                    title: "Sign-up Approvals",
                    desc: "Review onboarding requests and issue payment links."
                  },
                  {
                    icon: Users,
                    title: "Customer & Credit Control",
                    desc: "Monitor plan usage, top up credits, and manage access."
                  },
                  {
                    icon: CreditCard,
                    title: "Audit & Billing Ready",
                    desc: "Every admin sign-in and action is logged in real time."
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
                  <Shield className="w-6 h-6 text-[#097391]" />
                </div>

                {loginStep === 1 ? (
                  <div>
                    <div className="text-center mb-7">
                      <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-900">
                        Sign in to Product Admin
                      </h1>
                      <p className="text-sm text-slate-500 mt-1.5">
                        For the Prospect AI owner team only.
                      </p>
                    </div>

                    <div className="mb-5">
                      <label
                        htmlFor="pa-email"
                        className="block text-sm font-semibold text-slate-700 mb-2"
                      >
                        Admin Email
                      </label>
                      <div className="relative">
                        <Mail className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="pa-email"
                          type="email"
                          autoComplete="username"
                          placeholder="owner@prospectai.com"
                          value={adminEmail}
                          onChange={(e) => {
                            setAdminEmail(e.target.value);
                            setLoginErrors((p) => ({ ...p, email: "" }));
                          }}
                          className={`w-full h-12 rounded-xl border pl-11 pr-4 text-[15px] bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-4 transition-colors ${
                            loginErrors.email
                              ? "border-red-600 focus:ring-red-100"
                              : "border-slate-200 focus:border-[#097391] focus:ring-[#097391]/15"
                          }`}
                        />
                      </div>
                      {loginErrors.email && (
                        <p className="text-red-600 text-xs mt-1.5">
                          {loginErrors.email}
                        </p>
                      )}
                    </div>

                    <div className="mb-6">
                      <label
                        htmlFor="pa-pw"
                        className="block text-sm font-semibold text-slate-700 mb-2"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="pa-pw"
                          type={showPw ? "text" : "password"}
                          autoComplete="current-password"
                          placeholder="Your password"
                          value={adminPw}
                          onChange={(e) => {
                            setAdminPw(e.target.value);
                            setLoginErrors((p) => ({ ...p, pw: "" }));
                          }}
                          className={`w-full h-12 rounded-xl border pl-11 pr-11 text-[15px] bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-4 transition-colors ${
                            loginErrors.pw
                              ? "border-red-600 focus:ring-red-100"
                              : "border-slate-200 focus:border-[#097391] focus:ring-[#097391]/15"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw((v) => !v)}
                          aria-label={showPw ? "Hide password" : "Show password"}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showPw ? (
                            <EyeOff className="w-4.5 h-4.5" />
                          ) : (
                            <Eye className="w-4.5 h-4.5" />
                          )}
                        </button>
                      </div>
                      {loginErrors.pw && (
                        <p className="text-red-600 text-xs mt-1.5">
                          {loginErrors.pw}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleLoginStep1}
                      className="w-full h-12 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white font-bold text-[15px] shadow-md shadow-[#097391]/20 cursor-pointer transition-opacity"
                    >
                      Sign In
                    </button>

                    <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200/70 rounded-xl px-3.5 py-3 text-[13px] text-slate-500 mt-5">
                      <Lock className="w-4 h-4 text-[#097391] shrink-0" />
                      <span>Every admin sign-in is recorded in the audit log.</span>
                    </div>

                    <p className="text-xs text-slate-400 text-center mt-4">
                      Preview: any email, 8+ char password &amp; any 6 digits work.
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="text-center mb-6">
                      <h1 className="text-2xl font-extrabold text-slate-900">
                        Enter your 2FA code
                      </h1>
                      <p className="text-sm text-slate-500 mt-1">
                        Open your authenticator app and enter the 6-digit code.
                      </p>
                    </div>

                <div className="mb-4">
                  <div className="flex gap-2" onPaste={handleOtpPaste}>
                    {otp.map((d, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpRefs.current[idx] = el;
                        }}
                        inputMode="numeric"
                        maxLength={1}
                        aria-label={`Digit ${idx + 1}`}
                        value={d}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className={`w-full h-[54px] text-center text-[21px] font-bold rounded-[10px] border bg-white focus:outline-none focus:ring-4 ${
                          loginErrors.otp
                            ? "border-red-600 focus:ring-red-100"
                            : "border-slate-200 focus:border-[#097391] focus:ring-[#097391]/15"
                        }`}
                      />
                    ))}
                  </div>
                  {loginErrors.otp && (
                    <p className="text-red-600 text-[12.5px] mt-1.5">
                      {loginErrors.otp}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleLoginStep2}
                  className="w-full h-11 rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white font-bold text-[14.5px] shadow-md shadow-[#097391]/20 cursor-pointer"
                >
                  Verify and sign in
                </button>

                <p className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => setLoginStep(1)}
                    className="text-[13.5px] font-semibold text-[#097391] hover:underline cursor-pointer"
                  >
                    Back
                  </button>
                </p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
    );
  }

  // Computed dashboard figures
  const paidRevenue = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);
  const awaitingPayment = registrations
    .filter((r) => r.st === "approved")
    .reduce((sum, r) => sum + (r.amt || 0), 0);
  const activeCustomersCount = customers.filter(
    (c) => c.status === "Active"
  ).length;

  const sourceTotals = customers.reduce(
    (acc, c) => [acc[0] + c.usage[0], acc[1] + c.usage[1], acc[2] + c.usage[2]],
    [0, 0, 0]
  );

  const selectedCustomer = customers[selectedCustomerIdx] || customers[0];
  const customerPayments = payments.filter(
    (p) => p.customer === selectedCustomer?.name
  );
  const auditActions = ["All", ...new Set(audits.map((a) => a.action))];
  const currentHighlight = activeNav === "cd" ? "cust" : activeNav;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col lg:flex-row font-sans">
      {/* Sidebar matching AdminPanelView */}
      <aside className="w-full lg:w-64 lg:shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col justify-between lg:sticky lg:top-0 lg:h-screen">
        <div className="p-4 lg:p-5">
          <div className="px-3 py-2 mb-3 lg:mb-5 flex items-center justify-between">
            <h1 className="text-lg font-bold text-[#097391] tracking-tight">
              Product Admin
            </h1>
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = currentHighlight === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-white" : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.id === "reg" && pendingCount > 0 && (
                    <span
                      className={`ml-auto text-[11px] font-bold rounded-full px-2 py-0.5 leading-none ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-teal-50 text-[#097391] border border-teal-200/70"
                      }`}
                    >
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 uppercase">
                {adminHandle.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {adminHandle}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  Product Admin
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <main className="w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {PAGE_TITLES[activeNav]}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {PAGE_SUBTITLES[activeNav]}
            </p>
          </div>

          {/* 1. DASHBOARD */}
          {activeNav === "dash" && (() => {
            const totalCreditsAll = sourceTotals.reduce((a, b) => a + b, 0) || 1;
            const revenueCombo = [
              { label: "Jul", rev: 6200, orders: 4 },
              { label: "Aug", rev: 7400, orders: 7 },
              { label: "Sep", rev: 10200, orders: 5 },
              { label: "Oct", rev: 12800, orders: 9 },
              { label: "Nov", rev: 14900, orders: 8 },
              { label: "Dec", rev: paidRevenue, orders: payments.length }
            ];
            const maxRev = Math.max(...revenueCombo.map((r) => r.rev), 1);
            const maxOrders = Math.max(...revenueCombo.map((r) => r.orders), 1);
            const cw = 420;
            const ch = 165;
            const barW = 28;
            const comboPts = revenueCombo.map((d, i) => {
              const x = 44 + (i * (cw - 88)) / (revenueCombo.length - 1);
              const barH = Math.max(8, (d.rev / maxRev) * (ch - 44));
              const lineY = ch - 26 - (d.orders / maxOrders) * (ch - 52);
              return { ...d, x, barH, barY: ch - 26 - barH, lineY };
            });
            const comboLinePath = comboPts
              .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.lineY}`)
              .join(" ");

            const funnelStages = [
              {
                label: "Total Sign-ups",
                count: registrations.length,
                pct: 100,
                width: "100%",
                bg: "bg-[#097391]"
              },
              {
                label: "Approved / Awaiting Pay",
                count:
                  registrations.filter((r) => r.st === "approved" || r.st === "paid").length +
                  payments.filter((p) => p.status === "Paid").length,
                pct: 80,
                width: "80%",
                bg: "bg-[#3b82f6]"
              },
              {
                label: "Active Paid Customers",
                count: activeCustomersCount,
                pct: Math.round((activeCustomersCount / (registrations.length || 1)) * 100),
                width: "62%",
                bg: "bg-[#10b981]"
              },
              {
                label: "Pending Review",
                count: pendingCount,
                pct: Math.round((pendingCount / (registrations.length || 1)) * 100),
                width: "46%",
                bg: "bg-[#94a3b8]"
              }
            ];

            const top6Accounts = [...customers]
              .map((c) => ({
                ...c,
                pct: Math.min(100, Math.round((c.used / c.total) * 100))
              }))
              .sort((a, b) => b.pct - a.pct)
              .slice(0, 6);

            const barPalette = ["#097391", "#10b981", "#3b82f6", "#097391", "#10b981", "#94a3b8"];

            const sourceShare = [
              {
                label: "B2B database",
                val: sourceTotals[0],
                pct: Math.round((sourceTotals[0] / totalCreditsAll) * 100),
                color: "bg-[#097391]",
                dot: "bg-[#097391]"
              },
              {
                label: "Google Maps",
                val: sourceTotals[1],
                pct: Math.round((sourceTotals[1] / totalCreditsAll) * 100),
                color: "bg-[#10b981]",
                dot: "bg-[#10b981]"
              },
              {
                label: "API & Explorer",
                val: sourceTotals[2],
                pct: Math.max(
                  0,
                  100 -
                    Math.round((sourceTotals[0] / totalCreditsAll) * 100) -
                    Math.round((sourceTotals[1] / totalCreditsAll) * 100)
                ),
                color: "bg-[#3b82f6]",
                dot: "bg-[#3b82f6]"
              }
            ];

            const paymentMethods = ["UPI", "Card", "Bank transfer", "Razorpay link"].map(
              (method) => {
                const matching = payments.filter((p) => p.method === method);
                const amount = matching.reduce((s, p) => s + p.amount, 0);
                return { method, amount, count: matching.length };
              }
            );

            return (
            <div className="space-y-6">
              {/* Row 1: 4 Top KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: "Pending approvals",
                    val: pendingCount,
                    chip: "Needs review"
                  },
                  {
                    label: "Active customers",
                    val: activeCustomersCount,
                    chip: `${customers.length} total`
                  },
                  {
                    label: "Revenue this month",
                    val: inr(paidRevenue),
                    chip: "+27% vs Nov"
                  },
                  {
                    label: "Awaiting payment",
                    val: inr(awaitingPayment),
                    chip: "Unpaid invoices"
                  }
                ].map((s) => (
                  <div
                    key={s.label}
                    className="bg-white rounded-xl border border-slate-200/80 shadow-2xs px-5 py-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-2xl font-bold text-[#097391] tabular-nums leading-tight">
                        {s.val}
                      </p>
                      <span className="text-[10.5px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        {s.chip}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-500 mt-1.5">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Row 2: Combo Bar + Line Chart (img1 style) & Onboarding Funnel (img4 colors) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-6 min-h-[350px] flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Monthly Revenue &amp; Orders
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        6-month collections vs order volume
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#097391] bg-teal-50 border border-teal-200/70 px-2.5 py-1 rounded-full">
                      +27% MoM
                    </span>
                  </div>

                  <svg
                    viewBox={`0 0 ${cw} ${ch}`}
                    className="w-full h-48 overflow-visible"
                  >
                    {[0.25, 0.5, 0.75, 1].map((g) => {
                      const y = ch - 26 - g * (ch - 44);
                      return (
                        <line
                          key={g}
                          x1="22"
                          y1={y}
                          x2={cw - 22}
                          y2={y}
                          stroke="#e2e8f0"
                          strokeWidth="1"
                        />
                      );
                    })}
                    <line
                      x1="22"
                      y1={ch - 26}
                      x2={cw - 22}
                      y2={ch - 26}
                      stroke="#64748b"
                      strokeWidth="1.2"
                    />
                    {comboPts.map((p) => (
                      <g key={p.label}>
                        <rect
                          x={p.x - barW / 2}
                          y={p.barY}
                          width={barW}
                          height={p.barH}
                          rx="3"
                          fill="#097391"
                        />
                        <text
                          x={p.x}
                          y={ch - 8}
                          textAnchor="middle"
                          className="fill-slate-500 text-[10px] font-medium"
                        >
                          {p.label}
                        </text>
                      </g>
                    ))}
                    <path
                      d={comboLinePath}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {comboPts.map((p) => (
                      <circle
                        key={`pt-${p.label}`}
                        cx={p.x}
                        cy={p.lineY}
                        r="4"
                        fill="#ffffff"
                        stroke="#10b981"
                        strokeWidth="2.5"
                      />
                    ))}
                  </svg>

                  <div className="flex items-center justify-center gap-5 pt-2 text-xs font-medium text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3.5 h-2.5 rounded-xs bg-[#097391]" />
                      Revenue (₹)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full border-2 border-[#10b981] bg-white" />
                      Orders
                    </span>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-6 min-h-[350px] flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Onboarding Conversion Funnel
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Sign-up progression to active paid accounts
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#097391] bg-teal-50 border border-teal-200/70 px-2.5 py-1 rounded-full">
                      {registrations.length} applicants
                    </span>
                  </div>

                  <div className="space-y-3">
                    {funnelStages.map((st) => (
                      <div key={st.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                          <span>{st.label}</span>
                          <span className="tabular-nums text-slate-900">
                            {st.count} ({st.pct}%)
                          </span>
                        </div>
                        <div className="w-full flex justify-center bg-slate-100 rounded-lg p-1">
                          <div
                            className={`h-6 rounded-md ${st.bg} transition-all flex items-center justify-center text-[11px] font-bold text-white`}
                            style={{ width: st.width }}
                          >
                            {st.pct}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 3: Top 6 Accounts Horizontal Bar Chart (img6 style) + Stacked Area Chart (img3 style) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-6 min-h-[350px] flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Customer Credit Utilization
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Ranked burn rate across top 6 accounts
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                      Top 6 accounts
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col justify-between border-l-2 border-slate-300 pl-3 py-1">
                    {top6Accounts.map((c, idx) => (
                      <div key={c.email} className="flex items-center gap-3">
                        <span className="w-28 text-xs font-semibold text-slate-700 truncate shrink-0">
                          {c.name}
                        </span>
                        <div className="flex-1 flex items-center gap-2 min-w-0">
                          <div
                            className="h-5 rounded-r-sm transition-all"
                            style={{
                              width: `${Math.max(8, c.pct)}%`,
                              backgroundColor: barPalette[idx % barPalette.length]
                            }}
                          />
                          <span className="text-xs font-bold text-slate-700 tabular-nums shrink-0">
                            {c.pct}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-6 min-h-[350px] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          Data Source Share
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Proportional credit consumption split
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#097391] bg-teal-50 border border-teal-200/70 px-2.5 py-1 rounded-full tabular-nums">
                        {totalCreditsAll.toLocaleString("en-IN")} credits
                      </span>
                    </div>

                    <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-100">
                      {sourceShare.map((seg) => (
                        <div
                          key={seg.label}
                          className={`${seg.color} h-full transition-all`}
                          style={{ width: `${seg.pct}%` }}
                        />
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-medium text-slate-600">
                      {sourceShare.map((seg) => (
                        <span
                          key={seg.label}
                          className="inline-flex items-center gap-1.5"
                        >
                          <span className={`w-2.5 h-2.5 rounded-full ${seg.dot}`} />
                          {seg.label} ({seg.pct}%)
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-4 mt-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-3">
                      Collections by payment method
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {paymentMethods.map((pm) => (
                        <div
                          key={pm.method}
                          className="rounded-lg bg-slate-50/80 border border-slate-100 px-3 py-2.5"
                        >
                          <p className="text-[11px] font-medium text-slate-500">
                            {pm.method}
                          </p>
                          <p className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                            {inr(pm.amount)}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {pm.count} {pm.count === 1 ? "order" : "orders"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-slate-900">
                      Needs your review
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveNav("reg")}
                      className="text-xs font-semibold text-[#097391] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {registrations.filter((r) => r.st === "pending").length ===
                    0 ? (
                      <p className="text-sm text-slate-500 py-2">
                        All caught up.
                      </p>
                    ) : (
                      registrations
                        .filter((r) => r.st === "pending")
                        .map((r) => (
                          <div
                            key={r.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <div>
                              <b className="text-sm text-slate-900">{r.name}</b>
                              <small className="block text-xs text-slate-500">
                                {r.biz} · {r.at}
                              </small>
                            </div>
                            <button
                              type="button"
                              onClick={() => setActiveNav("reg")}
                              className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                            >
                              Review
                            </button>
                          </div>
                        ))
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-slate-900">
                      Recent admin activity
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveNav("aud")}
                      className="text-xs font-semibold text-[#097391] hover:underline cursor-pointer"
                    >
                      Audit log
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {audits.slice(0, 5).map((a, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <div>
                          <b className="text-sm text-slate-900">{a.action}</b>
                          <small className="block text-xs text-slate-500">
                            {a.admin} · {a.details}
                          </small>
                        </div>
                        <small className="text-xs text-slate-400 shrink-0">
                          {a.time}
                        </small>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            );
          })()}

          {/* 2. REGISTRATIONS */}
          {activeNav === "reg" && (
            <div>
              <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[620px]">
                  <thead>
                    <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                      <th className="py-3.5 px-5">Applicant</th>
                      <th className="py-3.5 px-4">Data sources</th>
                      <th className="py-3.5 px-4">Submitted</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-5 text-right w-48">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {registrations.map((r) => {
                      const label =
                        r.st === "pending"
                          ? "Pending review"
                          : r.st === "approved"
                            ? "Awaiting payment"
                            : r.st === "rejected"
                              ? "Rejected"
                              : "Paid";
                      return (
                        <tr
                          key={r.id}
                          onClick={() => setSelectedRegistration(r)}
                          className="hover:bg-slate-50/70 cursor-pointer transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <span className="text-slate-700 font-normal">
                              {r.name} · {r.biz}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">{r.src}</td>
                          <td className="py-3.5 px-4 text-slate-600">{r.at}</td>
                          <td className="py-3.5 px-4">
                            <StatusBadge label={label} tone={r.st} />
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            {r.st === "pending" ? (
                              <div className="inline-flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openModal("reject", r);
                                  }}
                                  className="h-8 px-3 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-bold cursor-pointer"
                                >
                                  Reject
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDirectApprove(r);
                                  }}
                                  className="h-8 px-3 rounded-lg bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-xs font-bold cursor-pointer"
                                >
                                  Approve
                                </button>
                              </div>
                            ) : r.st === "approved" ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  showToast(`Payment link sent again to ${r.email}`);
                                }}
                                className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                              >
                                Resend link
                              </button>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-2.5 text-xs text-slate-500">
                Approved customers receive a payment link and get access after
                they pay.
              </p>
            </div>
          )}

          {/* 3. CUSTOMERS */}
          {activeNav === "cust" && (
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[620px]">
                <thead>
                  <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 px-5">Customer</th>
                    <th className="py-3.5 px-4">Plan</th>
                    <th className="py-3.5 px-4">Credits used</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Joined</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {customers.map((c, idx) => (
                    <tr key={c.email} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <b className="text-slate-900">{c.name}</b>
                        <small className="block text-xs text-slate-500">
                          {c.biz}
                        </small>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{c.plan}</td>
                      <td className="py-3 px-4 text-slate-700 tabular-nums">
                        {c.used.toLocaleString("en-IN")} /{" "}
                        {c.total.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge
                          label={c.status}
                          tone={
                            c.status === "Active"
                              ? "ok"
                              : c.status === "Suspended"
                                ? "bad"
                                : "warn"
                          }
                        />
                      </td>
                      <td className="py-3 px-4 text-slate-600">{c.joined}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCustomerIdx(idx);
                            setActiveNav("cd");
                          }}
                          className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 3B. CUSTOMER DETAIL */}
          {activeNav === "cd" && selectedCustomer && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setActiveNav("cust")}
                className="text-xs font-semibold text-[#097391] hover:underline cursor-pointer"
              >
                ← All customers
              </button>

              <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    {selectedCustomer.name} · {selectedCustomer.biz}
                  </h3>
                  <StatusBadge
                    label={selectedCustomer.status}
                    tone={
                      selectedCustomer.status === "Active"
                        ? "ok"
                        : selectedCustomer.status === "Suspended"
                          ? "bad"
                          : "warn"
                    }
                  />
                </div>

                <dl className="grid grid-cols-[110px_1fr] gap-y-2 gap-x-3 text-sm">
                  <dt className="text-slate-500">Email</dt>
                  <dd className="font-semibold text-slate-900">
                    {selectedCustomer.email}
                  </dd>
                  <dt className="text-slate-500">Plan</dt>
                  <dd className="font-semibold text-slate-900">
                    {selectedCustomer.plan}
                  </dd>
                  <dt className="text-slate-500">Joined</dt>
                  <dd className="font-semibold text-slate-900">
                    {selectedCustomer.joined}
                  </dd>
                </dl>

                <div className="flex flex-wrap gap-2.5 mt-4">
                  <button
                    type="button"
                    onClick={() => openModal("addcr", selectedCustomerIdx, "1000")}
                    className="h-8 px-3.5 rounded-lg bg-gradient-to-r from-[#097391] to-[#0d9488] text-white text-xs font-bold cursor-pointer"
                  >
                    Add credits
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal("newadm", selectedCustomerIdx)}
                    className="h-8 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    Create admin login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...customers];
                      const target = next[selectedCustomerIdx];
                      const wasSuspended = target.status === "Suspended";
                      target.status = wasSuspended ? "Active" : "Suspended";
                      setCustomers(next);
                      addAudit(
                        wasSuspended ? "Enable account" : "Suspend account",
                        `${target.name}${wasSuspended ? " re-enabled" : " suspended"}`
                      );
                      showToast(
                        `${target.name}${wasSuspended ? " is active again" : " suspended"}`
                      );
                    }}
                    className={`h-8 px-3.5 rounded-lg border text-xs font-bold cursor-pointer ${
                      selectedCustomer.status === "Suspended"
                        ? "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                        : "border-red-200 bg-white hover:bg-red-50 text-red-700"
                    }`}
                  >
                    {selectedCustomer.status === "Suspended"
                      ? "Enable account"
                      : "Suspend account"}
                  </button>
                </div>
              </div>

              {(() => {
                const usedPct = Math.min(
                  100,
                  Math.round(
                    (selectedCustomer.used / (selectedCustomer.total || 1)) * 100
                  )
                );
                const ringR = 34;
                const ringCirc = 2 * Math.PI * ringR;
                const ringStroke =
                  usedPct > 85 ? "#f59e0b" : "#097391";
                return (
                  <div className="grid grid-cols-1 lg:grid-cols-[195px_1fr_1fr] gap-4 items-stretch">
                    <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-4 flex flex-col items-center justify-between text-center">
                      <h3 className="text-sm font-bold text-slate-900">
                        Credits used
                      </h3>
                      <div className="relative w-24 h-24 my-2">
                        <svg
                          viewBox="0 0 88 88"
                          className="w-full h-full -rotate-90"
                        >
                          <circle
                            cx="44"
                            cy="44"
                            r={ringR}
                            fill="none"
                            stroke="#e2e8f0"
                            strokeWidth="9"
                          />
                          <circle
                            cx="44"
                            cy="44"
                            r={ringR}
                            fill="none"
                            stroke={ringStroke}
                            strokeWidth="9"
                            strokeLinecap="round"
                            strokeDasharray={`${(usedPct / 100) * ringCirc} ${ringCirc}`}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-base font-bold text-slate-900 tabular-nums leading-none">
                            {usedPct}%
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 tabular-nums">
                        <b className="text-slate-900">
                          {selectedCustomer.used.toLocaleString("en-IN")}
                        </b>{" "}
                        / {selectedCustomer.total.toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-5">
                      <h3 className="text-base font-bold text-slate-900 mb-2">
                        Usage by source
                      </h3>
                      <div className="divide-y divide-slate-100 text-sm">
                        {[
                          "B2B database",
                          "Google Maps dataset",
                          "API and Explorer"
                        ].map((srcName, i) => (
                          <div
                            key={srcName}
                            className="flex items-center justify-between py-2"
                          >
                            <span className="text-slate-600">{srcName}</span>
                            <b className="text-slate-900 tabular-nums">
                              {selectedCustomer.usage[i].toLocaleString("en-IN")}
                            </b>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-5">
                      <h3 className="text-base font-bold text-slate-900 mb-2">
                        Payments
                      </h3>
                      {customerPayments.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          No payments yet.
                        </p>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {customerPayments.map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center justify-between gap-3 py-2.5"
                            >
                              <div>
                                <b className="text-sm text-slate-900">
                                  {inr(p.amount)}
                                </b>
                                <small className="block text-xs text-slate-500">
                                  {p.method} · {p.date}
                                </small>
                              </div>
                              <StatusBadge
                                label={p.status}
                                tone={
                                  p.status === "Paid"
                                    ? "ok"
                                    : p.status === "Failed"
                                      ? "bad"
                                      : "warn"
                                }
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* 4. PAYMENTS */}
          {activeNav === "pay" && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-3.5 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-500">
                  Filter by payment status
                </span>
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  aria-label="Filter by status"
                  className="h-9 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:border-[#097391] cursor-pointer"
                >
                  {["All", "Paid", "Pending", "Failed", "Refunded"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                      <th className="py-3.5 px-5">Customer</th>
                      <th className="py-3.5 px-4">Amount</th>
                      <th className="py-3.5 px-4">Method</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {payments
                      .filter(
                        (p) => paymentFilter === "All" || p.status === paymentFilter
                      )
                      .map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => openModal("invoice", p)}
                              className="font-bold text-[#097391] hover:underline cursor-pointer text-left"
                            >
                              {p.customer}
                            </button>
                            <small className="block text-xs text-slate-500">
                              {p.biz}
                            </small>
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            {inr(p.amount)}
                          </td>
                          <td className="py-3 px-4 text-slate-700">
                            {p.method}
                          </td>
                          <td className="py-3 px-4">
                            <StatusBadge
                              label={p.status}
                              tone={
                                p.status === "Paid"
                                  ? "ok"
                                  : p.status === "Failed"
                                    ? "bad"
                                    : p.status === "Refunded"
                                      ? "info"
                                      : "warn"
                              }
                            />
                          </td>
                          <td className="py-3 px-4 text-slate-600">{p.date}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500">
                Select a customer name to open the invoice.
              </p>
            </div>
          )}

          {/* 5. USAGE */}
          {activeNav === "use" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "B2B database", val: sourceTotals[0] },
                  { label: "Google Maps dataset", val: sourceTotals[1] },
                  { label: "API and Explorer", val: sourceTotals[2] },
                  {
                    label: "Total credits used",
                    val: sourceTotals.reduce((a, b) => a + b, 0)
                  }
                ].map((s) => (
                  <div
                    key={s.label}
                    className="bg-white rounded-xl border border-slate-200/80 shadow-2xs px-5 py-4"
                  >
                    <p className="text-2xl font-bold text-[#097391] tabular-nums leading-tight">
                      {s.val.toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-1">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                      <th className="py-3.5 px-5">Customer</th>
                      <th className="py-3.5 px-4">B2B</th>
                      <th className="py-3.5 px-4">Maps</th>
                      <th className="py-3.5 px-4">API</th>
                      <th className="py-3.5 px-5">Credits used</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {customers.map((c) => {
                      const pct = Math.min(100, (c.used / c.total) * 100);
                      return (
                        <tr key={c.email} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <b className="text-slate-900">{c.name}</b>
                            <small className="block text-xs text-slate-500">
                              {c.biz}
                            </small>
                          </td>
                          <td className="py-3 px-4 text-slate-700 tabular-nums">
                            {c.usage[0]}
                          </td>
                          <td className="py-3 px-4 text-slate-700 tabular-nums">
                            {c.usage[1]}
                          </td>
                          <td className="py-3 px-4 text-slate-700 tabular-nums">
                            {c.usage[2]}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-xs font-semibold text-slate-700 tabular-nums">
                              {c.used.toLocaleString("en-IN")} /{" "}
                              {c.total.toLocaleString("en-IN")}
                            </span>
                            <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1.5">
                              <div
                                className={`h-full ${
                                  c.used / c.total > 0.85
                                    ? "bg-amber-500"
                                    : "bg-[#097391]"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500">
                Click Customers to open a customer and see usage, payments and
                account actions.
              </p>
            </div>
          )}

          {/* 6. AUDIT LOG */}
          {activeNav === "aud" && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-3.5 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-500">
                  Filter by action type
                </span>
                <select
                  value={auditFilter}
                  onChange={(e) => setAuditFilter(e.target.value)}
                  aria-label="Filter by action"
                  className="h-9 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:border-[#097391] cursor-pointer"
                >
                  {auditActions.map((act) => (
                    <option key={act}>{act}</option>
                  ))}
                </select>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[620px]">
                  <thead>
                    <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                      <th className="py-3.5 px-5">Time</th>
                      <th className="py-3.5 px-4">Admin</th>
                      <th className="py-3.5 px-4">Action</th>
                      <th className="py-3.5 px-4">Details</th>
                      <th className="py-3.5 px-5">IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {audits
                      .filter(
                        (a) => auditFilter === "All" || a.action === auditFilter
                      )
                      .map((a, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                            {a.time}
                          </td>
                          <td className="py-3 px-4 text-slate-800 font-medium">
                            {a.admin}
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center gap-2">
                              {a.action}
                              {a.review && (
                                <StatusBadge label="Review" tone="warn" />
                              )}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-700">
                            {a.details}
                          </td>
                          <td className="py-3 px-4 text-slate-500">{a.ip}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500">
                &ldquo;Review&rdquo; marks bulk actions such as mass removes or
                large unlocks.
              </p>
            </div>
          )}

          {/* 7. PLANS & CREDITS */}
          {activeNav === "plan" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {packs.map((p, i) => (
                <div
                  key={p.name}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-teal-50 text-[#097391] border border-teal-200/70 text-xs font-bold">
                        {p.badge}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-xs font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {p.active ? "Active" : "Paused"}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900">
                      {p.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {p.subtitle}
                    </p>

                    <div className="mt-5 rounded-xl bg-slate-50/80 border border-slate-100 px-4 py-4 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-[#097391] tabular-nums">
                        {inr(p.price)}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {p.credits.toLocaleString("en-IN")} credits / mo
                      </span>
                    </div>

                    <div className="mt-5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                        Included entitlements
                      </p>
                      <ul className="space-y-2.5">
                        {p.entitlements.map((ent) => (
                          <li
                            key={ent}
                            className="flex items-start gap-2 text-xs text-slate-700"
                          >
                            <Check className="w-3.5 h-3.5 text-[#097391] shrink-0 mt-0.5" />
                            <span>{ent}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-4 mt-6 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-400 font-medium">
                      {p.billingNote}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        openModal("editplan", i, String(p.price), String(p.credits))
                      }
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer shrink-0 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 text-slate-500" />
                      Adjust Pricing
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 8. SUPPORT */}
          {activeNav === "supp" && (
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 px-5">Ticket</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Subject</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Opened</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {tickets.map((t, i) => (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {t.id}
                      </td>
                      <td className="py-3 px-4 text-slate-700">{t.customer}</td>
                      <td className="py-3 px-4 text-slate-800">{t.subject}</td>
                      <td className="py-3 px-4">
                        <StatusBadge
                          label={t.status}
                          tone={t.status === "Open" ? "warn" : "ok"}
                        />
                      </td>
                      <td className="py-3 px-4 text-slate-600">{t.opened}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...tickets];
                            const isOpen = next[i].status === "Open";
                            next[i] = {
                              ...next[i],
                              status: isOpen ? "Resolved" : "Open"
                            };
                            setTickets(next);
                            addAudit(
                              `Support ticket ${isOpen ? "resolved" : "reopened"}`,
                              `${t.id} ${t.customer}`
                            );
                            showToast(
                              `Ticket ${t.id}${isOpen ? " resolved" : " reopened"}`
                            );
                          }}
                          className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          {t.status === "Open" ? "Mark resolved" : "Reopen"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 9. SETTINGS */}
          {activeNav === "set" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-6">
                <h3 className="text-base font-bold text-slate-900 mb-3">
                  Data sources
                </h3>
                <div className="divide-y divide-slate-100">
                  {dataSources.map((d, idx) => (
                    <div
                      key={d.name}
                      className="flex items-center justify-between gap-4 py-3.5"
                    >
                      <div>
                        <b className="text-sm text-slate-900">{d.name}</b>
                        <small className="block text-xs text-slate-500">
                          {d.desc}
                        </small>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={d.enabled}
                        aria-label={d.name}
                        onClick={() => {
                          const next = [...dataSources];
                          const turnedOn = !next[idx].enabled;
                          next[idx] = { ...next[idx], enabled: turnedOn };
                          setDataSources(next);
                          showToast(
                            `${d.name}${turnedOn ? " turned on" : " turned off"}`
                          );
                        }}
                        className={`relative w-11 h-[26px] rounded-full transition-colors cursor-pointer shrink-0 ${
                          d.enabled ? "bg-[#097391]" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`absolute top-[3px] left-[3px] w-5 h-5 rounded-full bg-white transition-transform ${
                            d.enabled ? "translate-x-[18px]" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-6">
                <h3 className="text-base font-bold text-slate-900 mb-3">
                  Security
                </h3>
                <div className="divide-y divide-slate-100">
                  <div className="flex items-center justify-between gap-4 py-3.5">
                    <div>
                      <b className="text-sm text-slate-900">
                        Require 2-step code for admins
                      </b>
                      <small className="block text-xs text-slate-500">
                        Recommended for everyone with admin access
                      </small>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={require2fa}
                      aria-label="Require 2-step code"
                      onClick={() => setRequire2fa((v) => !v)}
                      className={`relative w-11 h-[26px] rounded-full transition-colors cursor-pointer shrink-0 ${
                        require2fa ? "bg-[#097391]" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`absolute top-[3px] left-[3px] w-5 h-5 rounded-full bg-white transition-transform ${
                          require2fa ? "translate-x-[18px]" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-3.5">
                    <div>
                      <b className="text-sm text-slate-900">
                        Auto sign-out after 30 minutes idle
                      </b>
                      <small className="block text-xs text-slate-500">
                        Protects shared computers
                      </small>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={autoSignOut}
                      aria-label="Auto sign-out"
                      onClick={() => setAutoSignOut((v) => !v)}
                      className={`relative w-11 h-[26px] rounded-full transition-colors cursor-pointer shrink-0 ${
                        autoSignOut ? "bg-[#097391]" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`absolute top-[3px] left-[3px] w-5 h-5 rounded-full bg-white transition-transform ${
                          autoSignOut ? "translate-x-[18px]" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-6">
                <h3 className="text-base font-bold text-slate-900 mb-3">
                  Email templates
                </h3>
                <div className="divide-y divide-slate-100">
                  {templates.map((t, idx) => (
                    <div
                      key={t.name}
                      className="flex items-center justify-between gap-4 py-3.5"
                    >
                      <div>
                        <b className="text-sm text-slate-900">{t.name}</b>
                        <small className="block text-xs text-slate-500">
                          {t.subject}
                        </small>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openModal("template", idx, t.subject, t.body)
                        }
                        className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer shrink-0"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {modal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="w-full max-w-[430px] bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {modal.type === "approve" && (
              <>
                <h3 className="text-lg font-extrabold text-slate-900 mb-1">
                  Approve {modal.payload.name}
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  They will get a payment link by email.
                </p>
                <div className="mb-4">
                  <label className="block text-[13.5px] font-semibold text-slate-900 mb-1.5">
                    Amount to charge (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    placeholder="e.g. 4999"
                    value={modalInput}
                    onChange={(e) => {
                      setModalInput(e.target.value);
                      setModalError("");
                    }}
                    className="w-full h-11 rounded-[10px] border border-slate-200 px-3.5 text-sm focus:outline-none focus:border-[#097391]"
                  />
                  {modalError && (
                    <p className="text-red-600 text-xs mt-1">{modalError}</p>
                  )}
                </div>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-white text-sm font-bold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const amt = Number(modalInput);
                      if (!amt || amt < 1) {
                        setModalError("Enter the amount to charge.");
                        return;
                      }
                      setRegistrations((prev) =>
                        prev.map((r) =>
                          r.id === modal.payload.id
                            ? { ...r, st: "approved", amt }
                            : r
                        )
                      );
                      addAudit(
                        "Approve registration",
                        `${modal.payload.name} approved, ${inr(amt)}`
                      );
                      closeModal();
                      showToast(
                        `Approved. Payment link sent to ${modal.payload.email}`
                      );
                    }}
                    className="flex-1 h-10 rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] text-white text-sm font-bold cursor-pointer"
                  >
                    Approve and send link
                  </button>
                </div>
              </>
            )}

            {modal.type === "reject" && (
              <>
                <h3 className="text-lg font-extrabold text-slate-900 mb-1">
                  Reject {modal.payload.name}
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  Enter a description for rejecting this registration.
                </p>
                <div className="mb-4">
                  <label className="block text-[13.5px] font-semibold text-slate-900 mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Enter rejection reason or notes..."
                    value={modalInput}
                    onChange={(e) => {
                      setModalInput(e.target.value);
                      setModalError("");
                    }}
                    className="w-full rounded-[10px] border border-slate-200 p-3 text-sm bg-white focus:outline-none focus:border-[#097391] resize-none"
                  />
                  {modalError && (
                    <p className="text-red-600 text-xs mt-1">{modalError}</p>
                  )}
                </div>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-white text-sm font-bold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!modalInput.trim()) {
                        setModalError("Enter a description.");
                        return;
                      }
                      setRegistrations((prev) =>
                        prev.map((r) =>
                          r.id === modal.payload.id
                            ? { ...r, st: "rejected", rejectReason: modalInput.trim() }
                            : r
                        )
                      );
                      addAudit(
                        "Reject registration",
                        `${modal.payload.name} rejected`
                      );
                      closeModal();
                      showToast("Registration rejected");
                    }}
                    className="flex-1 h-10 rounded-[10px] border border-red-200 bg-red-600 hover:bg-red-700 text-white text-sm font-bold cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </>
            )}

            {modal.type === "invoice" && (
              <>
                <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                  Invoice INV-{1001 + modal.payload.id}
                </h3>
                <div className="mb-4">
                  <StatusBadge
                    label={modal.payload.status}
                    tone={
                      modal.payload.status === "Paid"
                        ? "ok"
                        : modal.payload.status === "Failed"
                          ? "bad"
                          : modal.payload.status === "Refunded"
                            ? "info"
                            : "warn"
                    }
                  />
                </div>
                <dl className="grid grid-cols-[100px_1fr] gap-y-2 gap-x-3 text-sm mb-5">
                  <dt className="text-slate-500">Customer</dt>
                  <dd className="font-semibold text-slate-900">
                    {modal.payload.customer}
                  </dd>
                  <dt className="text-slate-500">Business</dt>
                  <dd className="font-semibold text-slate-900">
                    {modal.payload.biz}
                  </dd>
                  <dt className="text-slate-500">Amount</dt>
                  <dd className="font-semibold text-slate-900">
                    {inr(modal.payload.amount)}
                  </dd>
                  <dt className="text-slate-500">Method</dt>
                  <dd className="font-semibold text-slate-900">
                    {modal.payload.method}
                  </dd>
                  <dt className="text-slate-500">Date</dt>
                  <dd className="font-semibold text-slate-900">
                    {modal.payload.date}
                  </dd>
                </dl>
                <div className="flex gap-2.5">
                  {modal.payload.status === "Paid" && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          showToast(
                            `Invoice INV-${1001 + modal.payload.id} downloaded`
                          )
                        }
                        className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-white text-sm font-bold text-slate-700 cursor-pointer"
                      >
                        Download invoice
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPayments((prev) =>
                            prev.map((p) =>
                              p.id === modal.payload.id
                                ? { ...p, status: "Refunded" }
                                : p
                            )
                          );
                          addAudit(
                            "Refund payment",
                            `${modal.payload.customer}, ${inr(modal.payload.amount)}`
                          );
                          closeModal();
                          showToast("Refund recorded");
                        }}
                        className="flex-1 h-10 rounded-[10px] border border-red-200 bg-red-50 text-red-700 text-sm font-bold cursor-pointer"
                      >
                        Refund
                      </button>
                    </>
                  )}
                  {modal.payload.status === "Pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          addAudit("Send payment link", modal.payload.customer);
                          closeModal();
                          showToast(
                            `Payment link sent to ${modal.payload.customer}`
                          );
                        }}
                        className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-white text-sm font-bold text-slate-700 cursor-pointer"
                      >
                        Resend link
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPayments((prev) =>
                            prev.map((p) =>
                              p.id === modal.payload.id
                                ? { ...p, status: "Paid" }
                                : p
                            )
                          );
                          addAudit(
                            "Mark payment as paid",
                            `${modal.payload.customer}, ${inr(modal.payload.amount)}`
                          );
                          closeModal();
                          showToast("Marked as paid");
                        }}
                        className="flex-1 h-10 rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] text-white text-sm font-bold cursor-pointer"
                      >
                        Mark as paid
                      </button>
                    </>
                  )}
                  {modal.payload.status === "Failed" && (
                    <button
                      type="button"
                      onClick={() => {
                        addAudit("Send payment link", modal.payload.customer);
                        closeModal();
                        showToast(
                          `Payment link sent to ${modal.payload.customer}`
                        );
                      }}
                      className="flex-1 h-10 rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] text-white text-sm font-bold cursor-pointer"
                    >
                      Send new payment link
                    </button>
                  )}
                  {modal.payload.status === "Refunded" && (
                    <button
                      type="button"
                      onClick={closeModal}
                      className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-white text-sm font-bold text-slate-700 cursor-pointer"
                    >
                      Close
                    </button>
                  )}
                </div>
              </>
            )}

            {modal.type === "template" && (
              <>
                <h3 className="text-lg font-extrabold text-slate-900 mb-1">
                  {templates[modal.payload].name}
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Use {"{{name}}"}, {"{{amount}}"}, {"{{payment_link}}"} and{" "}
                  {"{{reason}}"} where they fit.
                </p>
                <div className="mb-3">
                  <label className="block text-[13.5px] font-semibold text-slate-900 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={modalInput}
                    onChange={(e) => {
                      setModalInput(e.target.value);
                      setModalError("");
                    }}
                    className="w-full h-10 rounded-[10px] border border-slate-200 px-3 text-sm focus:outline-none focus:border-[#097391]"
                  />
                  {modalError && (
                    <p className="text-red-600 text-xs mt-1">{modalError}</p>
                  )}
                </div>
                <div className="mb-4">
                  <label className="block text-[13.5px] font-semibold text-slate-900 mb-1">
                    Message
                  </label>
                  <textarea
                    value={modalInput2}
                    onChange={(e) => setModalInput2(e.target.value)}
                    className="w-full h-32 rounded-[10px] border border-slate-200 p-3 text-sm focus:outline-none focus:border-[#097391]"
                  />
                </div>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-white text-sm font-bold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!modalInput.trim()) {
                        setModalError("Subject can't be empty.");
                        return;
                      }
                      const next = [...templates];
                      next[modal.payload] = {
                        ...next[modal.payload],
                        subject: modalInput.trim(),
                        body: modalInput2
                      };
                      setTemplates(next);
                      addAudit("Edit email template", next[modal.payload].name);
                      closeModal();
                      showToast("Template saved");
                    }}
                    className="flex-1 h-10 rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] text-white text-sm font-bold cursor-pointer"
                  >
                    Save template
                  </button>
                </div>
              </>
            )}

            {modal.type === "addcr" && (
              <>
                <h3 className="text-lg font-extrabold text-slate-900 mb-1">
                  Add credits
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  Extra credits are added to this customer&apos;s balance.
                </p>
                <div className="mb-4">
                  <label className="block text-[13.5px] font-semibold text-slate-900 mb-1.5">
                    Credits to add
                  </label>
                  <select
                    value={modalInput || "1000"}
                    onChange={(e) => setModalInput(e.target.value)}
                    className="w-full h-11 rounded-[10px] border border-slate-200 px-3 text-sm bg-white focus:outline-none focus:border-[#097391]"
                  >
                    <option value="100">100</option>
                    <option value="500">500</option>
                    <option value="1000">1000</option>
                    <option value="5000">5000</option>
                  </select>
                </div>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-white text-sm font-bold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const add = Number(modalInput || 1000);
                      const next = [...customers];
                      const target = next[modal.payload];
                      target.total += add;
                      if (target.status === "Out of credits") {
                        target.status = "Active";
                      }
                      setCustomers(next);
                      addAudit("Credits added", `${add} credits to ${target.name}`);
                      closeModal();
                      showToast(`${add.toLocaleString("en-IN")} credits added`);
                    }}
                    className="flex-1 h-10 rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] text-white text-sm font-bold cursor-pointer"
                  >
                    Add credits
                  </button>
                </div>
              </>
            )}

            {modal.type === "editplan" && (
              <>
                <h3 className="text-lg font-extrabold text-slate-900 mb-1">
                  Adjust {packs[modal.payload].name} pricing
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  Update the monthly price and included credit allowance.
                </p>
                <div className="mb-3">
                  <label className="block text-[13.5px] font-semibold text-slate-900 mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={modalInput}
                    onChange={(e) => {
                      setModalInput(e.target.value);
                      setModalError("");
                    }}
                    className="w-full h-10 rounded-[10px] border border-slate-200 px-3 text-sm focus:outline-none focus:border-[#097391]"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-[13.5px] font-semibold text-slate-900 mb-1">
                    Included credits
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={modalInput2}
                    onChange={(e) => {
                      setModalInput2(e.target.value);
                      setModalError("");
                    }}
                    className="w-full h-10 rounded-[10px] border border-slate-200 px-3 text-sm focus:outline-none focus:border-[#097391]"
                  />
                  {modalError && (
                    <p className="text-red-600 text-xs mt-1">{modalError}</p>
                  )}
                </div>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-white text-sm font-bold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const newPrice = Number(modalInput);
                      const newCredits = Number(modalInput2);
                      if (!newPrice || newPrice < 1 || !newCredits || newCredits < 1) {
                        setModalError("Enter valid price and credits.");
                        return;
                      }
                      const next = [...packs];
                      next[modal.payload] = {
                        ...next[modal.payload],
                        price: newPrice,
                        credits: newCredits
                      };
                      setPacks(next);
                      addAudit(
                        "Plan pricing updated",
                        `${next[modal.payload].name}: ${inr(newPrice)} (${newCredits.toLocaleString("en-IN")} credits)`
                      );
                      closeModal();
                      showToast(`${next[modal.payload].name} pricing updated`);
                    }}
                    className="flex-1 h-10 rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] text-white text-sm font-bold cursor-pointer"
                  >
                    Save changes
                  </button>
                </div>
              </>
            )}

            {modal.type === "newadm" && (
              <>
                <h3 className="text-lg font-extrabold text-slate-900 mb-1">
                  Create admin login
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  This person manages the customer&apos;s account and creates
                  their own team admins.
                </p>
                <div className="mb-3">
                  <label className="block text-[13.5px] font-semibold text-slate-900 mb-1">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={modalInput}
                    onChange={(e) => {
                      setModalInput(e.target.value);
                      setModalError("");
                    }}
                    className="w-full h-10 rounded-[10px] border border-slate-200 px-3 text-sm focus:outline-none focus:border-[#097391]"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-[13.5px] font-semibold text-slate-900 mb-1">
                    Work email
                  </label>
                  <input
                    type="email"
                    value={modalInput2}
                    onChange={(e) => {
                      setModalInput2(e.target.value);
                      setModalError("");
                    }}
                    className="w-full h-10 rounded-[10px] border border-slate-200 px-3 text-sm focus:outline-none focus:border-[#097391]"
                  />
                  {modalError && (
                    <p className="text-red-600 text-xs mt-1">{modalError}</p>
                  )}
                </div>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-white text-sm font-bold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!modalInput.trim()) {
                        setModalError("Enter a name.");
                        return;
                      }
                      if (!MAIL_RE.test(modalInput2.trim())) {
                        setModalError("Enter a valid email.");
                        return;
                      }
                      const target = customers[modal.payload];
                      addAudit(
                        "Admin created",
                        `${modalInput.trim()} for ${target.biz}`
                      );
                      closeModal();
                      showToast(`Invite sent to ${modalInput2.trim()}`);
                    }}
                    className="flex-1 h-10 rounded-[10px] bg-gradient-to-r from-[#097391] to-[#0d9488] text-white text-sm font-bold cursor-pointer"
                  >
                    Send invite
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Registration Details Modal (White Theme) */}
      {selectedRegistration && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedRegistration(null);
          }}
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {selectedRegistration.name} · {selectedRegistration.biz}
                  </h3>
                  <StatusBadge
                    label={
                      selectedRegistration.st === "pending"
                        ? "Pending review"
                        : selectedRegistration.st === "approved"
                          ? "Awaiting payment"
                          : selectedRegistration.st === "rejected"
                            ? "Rejected"
                            : "Paid"
                    }
                    tone={selectedRegistration.st}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Submitted {selectedRegistration.at} · {selectedRegistration.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRegistration(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              {/* Step 1 & 2: Account & Verification */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#097391] mb-3">
                  Account &amp; Verification
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Full name</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Work email</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.email}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Phone</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.details?.phone || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Role / Title</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.details?.role || "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Step 3: Company Profile */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#097391] mb-3">
                  Company Profile
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Business name</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.biz}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Website</span>
                    <span className="font-semibold text-[#097391]">
                      {selectedRegistration.details?.website || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Industry</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.details?.industry || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Company size</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.details?.companySize || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">HQ Location</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.details?.hqLocation || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Target geography</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.details?.targetGeography || "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Products & Target Market */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#097391] mb-3">
                  Products &amp; Ideal Customer Profile
                </p>
                <div className="space-y-2.5 text-xs">
                  <div>
                    <span className="text-slate-500 block">Target products / services</span>
                    <span className="font-medium text-slate-900">
                      {selectedRegistration.details?.targetProducts || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Ideal Customer Profile (ICP)</span>
                    <span className="font-medium text-slate-900">
                      {selectedRegistration.details?.icp || "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Step 4 & 5: Data Source & Setup */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#097391] mb-3">
                  Data Source &amp; Access Setup
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mb-3">
                  <div>
                    <span className="text-slate-500 block">Selected data sources</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.src}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Estimated monthly volume</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.details?.monthlyVolume || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Requested plan</span>
                    <span className="font-semibold text-slate-900">
                      {selectedRegistration.details?.planRequested || "—"}
                    </span>
                  </div>
                </div>
                <div className="text-xs">
                  <span className="text-slate-500 block mb-1">Source configuration</span>
                  <div className="rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2 text-slate-700 font-medium">
                    {selectedRegistration.details?.sourceConfig || "—"}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/60 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedRegistration(null)}
                className="h-9 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Close
              </button>
              {selectedRegistration.st === "pending" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedRegistration;
                      setSelectedRegistration(null);
                      openModal("reject", target);
                    }}
                    className="h-9 px-4 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-bold cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedRegistration;
                      setSelectedRegistration(null);
                      handleDirectApprove(target);
                    }}
                    className="h-9 px-4 rounded-lg bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-xs font-bold cursor-pointer"
                  >
                    Approve
                  </button>
                </>
              )}
              {selectedRegistration.st === "approved" && (
                <button
                  type="button"
                  onClick={() => {
                    showToast(`Payment link sent again to ${selectedRegistration.email}`);
                    setSelectedRegistration(null);
                  }}
                  className="h-9 px-4 rounded-lg bg-gradient-to-r from-[#097391] to-[#0d9488] text-white text-xs font-bold cursor-pointer"
                >
                  Resend payment link
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg flex items-center gap-2"
        >
          <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
