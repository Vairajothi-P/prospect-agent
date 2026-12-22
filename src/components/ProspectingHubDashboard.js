"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Sparkles,
  Database,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Code,
  Copy,
  Check,
  Send,
  Building2,
  Mail,
  Phone,
  Filter,
  Zap,
  RefreshCw,
  TrendingUp,
  Briefcase,
  Layers,
  ArrowRight,
  Bot,
  Settings,
  Moon,
  Sun,
  Bell,
  AlertTriangle,
  User,
  LogOut,
  X,
  HelpCircle,
  Plus,
  Trash2,
  Target,
  Edit3,
  CheckCircle,
  BarChart3,
  Users,
  Compass,
  MapPin,
  Globe,
  Info,
  ChevronDown,
  Award,
  ShieldCheck,
  Star
} from "lucide-react";
import LandingPage from "./LandingPage";
import MarketingStageBoard from "./MarketingStageBoard";
import DealsBoard from "./DealsBoard";
import LeadManagementWorkspace from "./LeadManagementWorkspace";

// Inline LinkedIn Icon SVG
function LinkedInIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" {...props}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c.97 0 1.76-.79 1.76-1.76s-.79-1.76-1.76-1.76a1.76 1.76 0 1 0 0 3.52m1.39 9.74v-8.37H5.07v8.37h2.78Z" />
    </svg>
  );
}

// Official PiBi Logo Image
function PiBiLogo({ className = "h-7 w-auto", ...props }) {
  return (
    <img
      src="/pibi-logo.webp"
      alt="PiBi Logo"
      className={`object-contain ${className}`}
      {...props}
    />
  );
}

export default function ProspectingHubDashboard({ initialView = "landing", embedded = false, onNavigateSection = null }) {
  // Main view state: "landing" | "company_onboarding" (/company-profile) | "prospect_hub" (/prospect-hub, /crm) | "marketing_stage" (/marketing-stage) | "sales_stage" (/sales-stage) | "deals" (/deals)
  const [currentView, setCurrentView] = useState(initialView);
  const [teamRole, setTeamRole] = useState(null); // "marketing" | "sales" | null

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.sessionStorage.getItem("pibi_team_role");
    if (saved === "marketing") {
      window.location.replace("/workspace/marketing");
      return;
    }
    if (saved === "sales") {
      window.location.replace("/workspace/sales");
      return;
    }
    if (saved === "admin") {
      Promise.resolve().then(() => setTeamRole("admin"));
    }
  }, []);

  const selectTeamRole = (role) => {
    setTeamRole(role);
    if (typeof window !== "undefined") {
      if (role) {
        window.sessionStorage.setItem("pibi_team_role", role);
      } else {
        window.sessionStorage.removeItem("pibi_team_role");
      }
    }
    navigateToView("company_onboarding");
  };

  // Synchronized navigation between routes and views
  const navigateToView = (view, replace = false) => {
    setCurrentView(view);
    let path = "/";
    if (view === "company_onboarding") path = "/company-profile";
    else if (view === "prospect_hub") path = "/prospect-hub";
    else if (view === "lead_management") path = "/lead-management";
    else if (view === "marketing_stage") path = "/marketing-stage";
    else if (view === "sales_stage") path = "/sales-stage";
    else if (view === "deals") path = "/deals";

    if (typeof window !== "undefined") {
      if (window.location.pathname !== path) {
        if (replace) {
          window.history.replaceState(null, "", path);
        } else {
          window.history.pushState(null, "", path);
        }
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  };

  useEffect(() => {
    if (teamRole === "marketing" && currentView === "sales_stage") {
      navigateToView("marketing_stage", true);
    } else if (teamRole === "sales" && currentView === "marketing_stage") {
      navigateToView("sales_stage", true);
    }
  }, [teamRole, currentView]);

  // Keep view in sync with browser URL location and back/forward buttons
  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncViewFromLocation = () => {
      const pathname = window.location.pathname.replace(/\/+$/, "");
      if (pathname === "/company-profile" || pathname === "/onboarding") {
        setCurrentView("company_onboarding");
      } else if (pathname === "/prospect-hub" || pathname === "/crm" || pathname === "/prospects") {
        setCurrentView("prospect_hub");
      } else if (pathname === "/lead-management") {
        setCurrentView("lead_management");
      } else if (pathname === "/marketing-stage") {
        setCurrentView("marketing_stage");
      } else if (pathname === "/sales-stage") {
        setCurrentView("sales_stage");
      } else if (pathname === "/deals") {
        setCurrentView("deals");
      } else if (pathname === "" || pathname === "/") {
        if (initialView && initialView !== "landing") {
          setCurrentView(initialView);
          const target =
            initialView === "company_onboarding"
              ? "/company-profile"
              : initialView === "prospect_hub"
                ? "/prospect-hub"
                : initialView === "lead_management"
                  ? "/lead-management"
                  : initialView === "marketing_stage"
                    ? "/marketing-stage"
                    : initialView === "sales_stage"
                      ? "/sales-stage"
                      : initialView === "deals"
                        ? "/deals"
                        : "/";
          if (target !== "/" && window.location.pathname !== target) {
            window.history.replaceState(null, "", target);
          }
        } else {
          setCurrentView("landing");
        }
      }
    };

    const syncTimer = Promise.resolve().then(syncViewFromLocation);
    void syncTimer;

    const handlePopState = () => {
      syncViewFromLocation();
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [initialView]);

  // Company Profile State (from Image 1)
  const [companyProfile, setCompanyProfile] = useState({
    name: "Smart CRM",
    description: "Next-generation B2B CRM, CPQ, and Sales Pipeline Automation platform designed to accelerate revenue operations and eliminate manual SDR admin.",
    website: "https://smartcrm.pibi.io",
    targetIndustries: ["Software & SaaS", "Financial Services & FinTech", "Artificial Intelligence"],
    targetLocations: ["North America (US & Canada)", "EMEA / Europe", "Global / Worldwide"],
    targetCustomerTypes: ["B2B SaaS / Tech Companies", "Mid-Market (50-500 employees)", "Enterprise (1,000+ employees)"]
  });

  // Multiple Products & Services Portfolio
  const [products, setProducts] = useState([
    {
      id: "prod_1",
      name: "Pipeline Automation & Deal Intelligence",
      category: "CRM & Revenue Operations",
      description: "Next-generation B2B sales pipeline automation, automated deal scoring, and stage progression alerts.",
      targetIndustries: ["Software & SaaS", "Financial Services & FinTech", "Artificial Intelligence", "Logistics & Supply Chain"],
      targetRoles: ["VP of Revenue Operations", "Head of Global Sales", "Chief Information Officer", "Director of Product Management"]
    },
    {
      id: "prod_2",
      name: "CPQ Quoting & Billing Engine",
      category: "Sales Automation & CPQ",
      description: "Automate complex price configurations, margin guardrails, and enterprise contract drafting.",
      targetIndustries: ["Software & SaaS", "Logistics & Supply Chain", "Healthcare & MedTech"],
      targetRoles: ["Head of Global Sales", "Director of Demand Generation", "Chief Information Officer"]
    },
    {
      id: "prod_3",
      name: "Customer Intelligence & Retention AI",
      category: "Customer Success & Retention",
      description: "Predictive account health scoring and proactive retention insights for client success teams.",
      targetIndustries: ["Software & SaaS", "Financial Services & FinTech", "Artificial Intelligence"],
      targetRoles: ["Chief Information Officer", "VP of Revenue Operations"]
    }
  ]);

  const [activeProductIds, setActiveProductIds] = useState(["prod_1", "prod_2"]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState({
    name: "",
    category: "",
    description: "",
    targetIndustries: ["Software & SaaS"],
    targetRoles: ["VP of Revenue Operations"]
  });

  const ALL_ICP_INDUSTRIES = [
    "Software & SaaS",
    "Financial Services & FinTech",
    "Artificial Intelligence",
    "Logistics & Supply Chain",
    "Healthcare & MedTech",
    "E-Commerce & Retail",
    "Cybersecurity",
    "Cloud Infrastructure"
  ];

  const ALL_ICP_ROLES = [
    "VP of Revenue Operations",
    "Head of Global Sales",
    "Chief Information Officer",
    "Director of Product Management",
    "Director of Demand Generation",
    "VP of Sales & Marketing",
    "Chief Technology Officer"
  ];

  const selectedProducts = products.filter(p => activeProductIds.includes(p.id));
  const activeProduct = selectedProducts[0] || products[0] || {
    id: "prod_1",
    name: "Pipeline Automation & Deal Intelligence",
    category: "CRM & Revenue Operations",
    description: "",
    targetIndustries: ["Software & SaaS"],
    targetRoles: ["VP of Revenue Operations"]
  };

  const persistActiveProductIds = async (nextIds) => {
    try {
      await fetch("/api/v1/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activeProductIds: nextIds })
      });
    } catch (err) {
      console.error("Failed to persist active product selection:", err);
    }
  };

  const handleToggleProductSelection = (prodId) => {
    let nextIds;
    if (activeProductIds.includes(prodId)) {
      if (activeProductIds.length === 1) {
        return; // Maintain at least 1 selected product
      }
      nextIds = activeProductIds.filter(id => id !== prodId);
    } else {
      nextIds = [...activeProductIds, prodId];
    }
    setActiveProductIds(nextIds);
    persistActiveProductIds(nextIds);
  };

  const handleSelectAllProducts = () => {
    if (products.length === 0) return;
    const nextIds = activeProductIds.length === products.length
      ? [products[0].id]
      : products.map(p => p.id);
    setActiveProductIds(nextIds);
    persistActiveProductIds(nextIds);
  };

  // Company Profile 3 Target Criteria State & Handlers
  const [customIndustryInput, setCustomIndustryInput] = useState("");
  const [customLocationInput, setCustomLocationInput] = useState("");
  const [customCustomerTypeInput, setCustomCustomerTypeInput] = useState("");

  const DEFAULT_COMPANY_INDUSTRIES = [
    "Software & SaaS",
    "Financial Services & FinTech",
    "Artificial Intelligence",
    "Logistics & Supply Chain",
    "Healthcare & MedTech",
    "E-Commerce & Retail",
    "Cybersecurity",
    "Manufacturing & Industrial"
  ];

  const DEFAULT_COMPANY_LOCATIONS = [
    "North America (US & Canada)",
    "EMEA / Europe",
    "United Kingdom",
    "Asia-Pacific (APAC)",
    "India",
    "Latin America (LATAM)",
    "Australia & NZ",
    "Global / Worldwide"
  ];

  const DEFAULT_CUSTOMER_TYPES = [
    "B2B SaaS / Tech Companies",
    "Mid-Market (50-500 employees)",
    "Enterprise (1,000+ employees)",
    "Growth Startups (Series A-C)",
    "Early-Stage Startups",
    "SMBs / Small Businesses",
    "B2B Agencies & Consultancies"
  ];

  const handleToggleCompanyIndustry = (ind) => {
    const list = companyProfile.targetIndustries || [];
    const updated = list.includes(ind) ? list.filter(i => i !== ind) : [...list, ind];
    setCompanyProfile({ ...companyProfile, targetIndustries: updated });
  };

  const handleAddCustomIndustry = () => {
    if (!customIndustryInput.trim()) return;
    const val = customIndustryInput.trim();
    if (!companyProfile.targetIndustries?.includes(val)) {
      setCompanyProfile({
        ...companyProfile,
        targetIndustries: [...(companyProfile.targetIndustries || []), val]
      });
    }
    setCustomIndustryInput("");
  };

  const handleToggleCompanyLocation = (loc) => {
    const list = companyProfile.targetLocations || [];
    const updated = list.includes(loc) ? list.filter(l => l !== loc) : [...list, loc];
    setCompanyProfile({ ...companyProfile, targetLocations: updated });
  };

  const handleAddCustomLocation = () => {
    if (!customLocationInput.trim()) return;
    const val = customLocationInput.trim();
    if (!companyProfile.targetLocations?.includes(val)) {
      setCompanyProfile({
        ...companyProfile,
        targetLocations: [...(companyProfile.targetLocations || []), val]
      });
    }
    setCustomLocationInput("");
  };

  const handleToggleCompanyCustomerType = (type) => {
    const list = companyProfile.targetCustomerTypes || [];
    const updated = list.includes(type) ? list.filter(t => t !== type) : [...list, type];
    setCompanyProfile({ ...companyProfile, targetCustomerTypes: updated });
  };

  const handleAddCustomCustomerType = () => {
    if (!customCustomerTypeInput.trim()) return;
    const val = customCustomerTypeInput.trim();
    if (!companyProfile.targetCustomerTypes?.includes(val)) {
      setCompanyProfile({
        ...companyProfile,
        targetCustomerTypes: [...(companyProfile.targetCustomerTypes || []), val]
      });
    }
    setCustomCustomerTypeInput("");
  };

  const [formSaved, setFormSaved] = useState(false);

  // Prospect Hub States (Image 2)
  const [activeTab, setActiveTab] = useState("prospects"); // prospects | signals
  const [prospects, setProspects] = useState([]);
  const [signals, setSignals] = useState([]);
  const [crmRecords, setCrmRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSeniority, setSelectedSeniority] = useState("all");
  const [selectedIndustry, setSelectedIndustry] = useState("all");
  const [dataSourceFilter, setDataSourceFilter] = useState("all"); // "all" | "b2b" | "google_maps" | "explorer" | "api"
  const [sourceCounts, setSourceCounts] = useState({ all: 0, b2b: 0, google_maps: 0, explorer: 0, api: 0 });

  // Scribe AI State
  const [scribeProspect, setScribeProspect] = useState(null);
  const [scribeLoading, setScribeLoading] = useState(false);
  const [scribeResults, setScribeResults] = useState(null);
  const [activeAngleIndex, setActiveAngleIndex] = useState(0);

  // Waterfall Audit State
  const [enrichingId, setEnrichingId] = useState(null);
  const [selectedProspectIds, setSelectedProspectIds] = useState([]);
  const [selectedProspectDetail, setSelectedProspectDetail] = useState(null);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [toastNotification, setToastNotification] = useState(null);

  const showNotification = (message, type = "success") => {
    setToastNotification({ message, type });
    setTimeout(() => setToastNotification(null), 3500);
  };

  const handleBulkLeadAction = async (action, target = null) => {
    if (selectedProspectIds.length === 0) {
      showNotification("Select at least one prospect row first.", "error");
      return;
    }
    setBulkActionLoading(true);
    try {
      const res = await fetch("/api/v1/admin/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prospectIds: selectedProspectIds,
          action,
          ...(target ? { target } : {})
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || "Action failed.", "error");
        return;
      }
      const count = selectedProspectIds.length;
      setSelectedProspectIds([]);
      if (action === "remove") {
        showNotification(`Removed ${count} prospect(s) from stages.`);
      } else {
        showNotification(`Assigned ${count} prospect(s) to ${target}.`);
      }
      await fetchProspects();
    } catch {
      showNotification("Network error while updating leads.", "error");
    } finally {
      setBulkActionLoading(false);
    }
  };
  const [waterfallAuditModal, setWaterfallAuditModal] = useState(null);

  // CRM Push State
  const [pushingId, setPushingId] = useState(null);
  const [crmPushFeedback, setCrmPushFeedback] = useState(null);

  // Copied State
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedText, setCopiedText] = useState(null);

  // Top-Right Action States (Alerts, Settings, Dark Mode, Profile)
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [settingsSavedToast, setSettingsSavedToast] = useState(false);
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [productFilterSearch, setProductFilterSearch] = useState("");

  // Settings Configuration State
  const [settingsForm, setSettingsForm] = useState({
    apiKey: "phub_live_sec_9942a1b7e",
    webhookUrl: "http://localhost:3000/api/addLeads",
    deduplicationStrategy: "skip_if_exists",
    defaultOwner: "Inbound SDR Team",
    odoo: {
      enabled: true,
      odooUrl: process.env.NEXT_PUBLIC_ODOO_URL || "https://abc-tech11.odoo.com",
      db: process.env.NEXT_PUBLIC_ODOO_DB || "abc-tech11",
      login: "keerthigasrijm@gmail.com",
      apiKey: process.env.NEXT_PUBLIC_ODOO_API_KEY || "7eda760a815a6f8cad52f100143e5847b0aaf105_oak"
    }
  });

  const [odooTesting, setOdooTesting] = useState(false);
  const [odooTestStatus, setOdooTestStatus] = useState(null);

  const handleTestOdooConnection = async () => {
    setOdooTesting(true);
    setOdooTestStatus(null);
    try {
      const res = await fetch("/api/v1/crm/odoo/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          odooUrl: settingsForm.odoo?.odooUrl || "https://abc-tech11.odoo.com",
          db: settingsForm.odoo?.db || "abc-tech11",
          login: settingsForm.odoo?.login || "",
          apiKey: settingsForm.odoo?.apiKey || process.env.NEXT_PUBLIC_ODOO_API_KEY || "7eda760a815a6f8cad52f100143e5847b0aaf105_oak"
        })
      });
      const data = await res.json();
      if (data.success) {
        setOdooTestStatus({ ok: true, message: `Connected to Odoo Cloud! (UID: #${data.uid})` });
      } else {
        setOdooTestStatus({ ok: false, message: data.error || "Authentication failed. Please verify Login Email." });
      }
    } catch (err) {
      setOdooTestStatus({ ok: false, message: err.message });
    } finally {
      setOdooTesting(false);
    }
  };

  // Load saved CRM settings from PostgreSQL on client mount
  useEffect(() => {
    let active = true;
    const loadCrmSettings = async () => {
      try {
        const res = await fetch("/api/v1/crm/settings", { cache: "no-store" });
        const data = await res.json();
        if (active && res.ok && data.success && data.settings) {
          const saved = data.settings;
          setSettingsForm(prev => ({
            ...prev,
            webhookUrl: saved.webhookUrl ?? prev.webhookUrl,
            apiKey: saved.apiKey || prev.apiKey,
            odoo: {
              ...prev.odoo,
              ...(saved.odooConfig || {}),
              odooUrl: saved.odooConfig?.url || prev.odoo.odooUrl,
              db: saved.odooConfig?.db || prev.odoo.db,
              apiKey: saved.odooConfig?.apiKey || prev.odoo.apiKey,
              login: saved.odooConfig?.username || prev.odoo.login
            }
          }));
        }
      } catch (err) {
        console.error("Failed to load CRM settings from DB:", err);
      }
    };
    loadCrmSettings();
    return () => {
      active = false;
    };
  }, []);

  // Alerts List State
  const [alertsList, setAlertsList] = useState([
    {
      id: "alt_1",
      title: "New Buying Signal Detected",
      detail: "Elena Rostova promoted to VP of RevOps at CloudNova Systems.",
      time: "10m ago",
      type: "signal"
    },
    {
      id: "alt_2",
      title: "Series B Funding Alert",
      detail: "CloudNova Systems raised $35M Series B funding.",
      time: "1h ago",
      type: "funding"
    },
    {
      id: "alt_3",
      title: "CRM Webhook Sync Active",
      detail: "Webhook destination connected to Smart CRM (200 OK deliverability).",
      time: "2h ago",
      type: "system"
    }
  ]);

  const API_KEY = "phub_live_sec_9942a1b7e";

  // Load persisted Company Profile & Products from PostgreSQL on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/v1/company", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && data.success) {
          if (data.companyProfile) {
            setCompanyProfile(data.companyProfile);
          }
          if (Array.isArray(data.products) && data.products.length > 0) {
            setProducts(data.products);
          }
          if (Array.isArray(data.activeProductIds) && data.activeProductIds.length > 0) {
            setActiveProductIds(data.activeProductIds);
          }
        }
      } catch (err) {
        console.error("Failed to load company profile from database:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch prospects filtered by company ICP profile, active products & selected data source
  useEffect(() => {
    fetchProspects();
    fetchSignals();
    fetchCrmRecords();
  }, [searchQuery, selectedSeniority, selectedIndustry, dataSourceFilter, companyProfile, activeProductIds, products]);

  // Ensure view starts at the top (top header visible) whenever switching steps/views
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      const timer = setTimeout(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        const hubTop = document.getElementById("prospect-hub-top");
        if (hubTop) {
          hubTop.scrollIntoView({ behavior: "instant", block: "start" });
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [currentView]);

  const fetchProspects = async () => {
    setLoading(true);
    try {
      const selectedProds = products.filter(p => activeProductIds.includes(p.id));
      const combinedTargetIndustries = Array.from(new Set([
        ...(companyProfile.targetIndustries || []),
        ...selectedProds.flatMap(p => p.targetIndustries || [])
      ]));
      const combinedTargetRoles = Array.from(new Set(
        selectedProds.flatMap(p => p.targetRoles || [])
      ));
      const combinedNames = selectedProds.map(p => p.name).join(" & ");
      const combinedCategories = Array.from(new Set(selectedProds.map(p => p.category))).join(" / ");

      const payload = {
        query: searchQuery,
        seniority: selectedSeniority !== "all" ? [selectedSeniority] : [],
        industries: selectedIndustry !== "all" ? [selectedIndustry] : [],
        data_source: dataSourceFilter,
        icp_context: {
          companyName: companyProfile.name,
          description: companyProfile.description,
          website: companyProfile.website,
          targetIndustries: combinedTargetIndustries,
          targetLocations: companyProfile.targetLocations || [],
          targetCustomerTypes: companyProfile.targetCustomerTypes || [],
          productName: combinedNames,
          category: combinedCategories,
          targetRoles: combinedTargetRoles
        }
      };

      const res = await fetch("/api/v1/prospects/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setProspects(data.prospects || []);
        if (data.sourceCounts) {
          setSourceCounts(data.sourceCounts);
        }
      }
    } catch (err) {
      console.error("Failed to fetch prospects:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSignals = async () => {
    try {
      const res = await fetch("/api/v1/signals", {
        headers: { "Authorization": `Bearer ${API_KEY}` }
      });
      const data = await res.json();
      if (data.success) {
        setSignals(data.signals || []);
      }
    } catch (err) {
      console.error("Failed to fetch signals:", err);
    }
  };

  const fetchCrmRecords = async () => {
    try {
      const res = await fetch("/api/v1/crm/push", {
        headers: { "Authorization": `Bearer ${API_KEY}` }
      });
      const data = await res.json();
      if (data.success) {
        setCrmRecords(data.records || []);
      }
    } catch (err) {
      console.error("Failed to fetch CRM records:", err);
    }
  };

  const [validationPopup, setValidationPopup] = useState(null); // { fields: string[] } | null
  const [activatedSnapshot, setActivatedSnapshot] = useState(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("pibi_activated_company_snapshot");
    if (saved) setActivatedSnapshot(saved);
  }, []);

  const buildConfigSnapshot = (profile, prodIds, prods) =>
    JSON.stringify({
      name: String(profile?.name || "").trim(),
      website: String(profile?.website || "").trim(),
      description: String(profile?.description || "").trim(),
      targetIndustries: [...(profile?.targetIndustries || [])].sort(),
      targetLocations: [...(profile?.targetLocations || [])].sort(),
      targetCustomerTypes: [...(profile?.targetCustomerTypes || [])].sort(),
      activeProductIds: [...(prodIds || [])].sort(),
      products: [...(prods || [])]
        .sort((a, b) => String(a.id).localeCompare(String(b.id)))
        .map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          description: p.description,
          targetIndustries: [...(p.targetIndustries || [])].sort(),
          targetRoles: [...(p.targetRoles || [])].sort()
        }))
    });

  const currentConfigSnapshot = buildConfigSnapshot(companyProfile, activeProductIds, products);

  const activationState = !activatedSnapshot
    ? "initial"
    : activatedSnapshot === currentConfigSnapshot
      ? "activated"
      : "dirty";

  // Submit Company Profile and activate prospecting
  const handleSaveAndLaunchHub = async (e) => {
    e?.preventDefault();

    const missingFields = [];
    if (!String(companyProfile.name || "").trim()) missingFields.push("Company Name");
    const websiteVal = String(companyProfile.website || "").trim();
    if (!websiteVal || !/^https?:\/\/.+/i.test(websiteVal)) {
      missingFields.push("Company Website (valid URL)");
    }
    if (!String(companyProfile.description || "").trim()) missingFields.push("Company Description");
    if (!(companyProfile.targetIndustries?.length > 0)) missingFields.push("Target Industry");
    if (!(companyProfile.targetLocations?.length > 0)) missingFields.push("Target Location");
    if (!(companyProfile.targetCustomerTypes?.length > 0)) missingFields.push("Target Customer Type");

    if (missingFields.length > 0) {
      setValidationPopup({ fields: missingFields });
      return;
    }

    setValidationPopup(null);
    let savedProfile = companyProfile;
    try {
      const res = await fetch("/api/v1/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyProfile,
          activeProductIds
        })
      });
      const data = await res.json();
      if (data.success && data.companyProfile) {
        savedProfile = data.companyProfile;
        setCompanyProfile(data.companyProfile);
      }
    } catch (err) {
      console.error("Failed to persist company profile:", err);
    }
    const snapshotToSave = buildConfigSnapshot(savedProfile, activeProductIds, products);
    setFormSaved(true);
    setActivatedSnapshot(snapshotToSave);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("pibi_activated_company_snapshot", snapshotToSave);
    }
    await fetchProspects();
    showNotification("Prospecting activated for your updated company profile & ICP.");
    if (embedded && typeof onNavigateSection === "function") {
      onNavigateSection("prospect_hub");
    } else if (!embedded) {
      navigateToView("prospect_hub");
    }
  };

  // Product Portfolio Handlers
  const handleOpenAddProduct = () => {
    setEditingProductId(null);
    setProductForm({
      name: "",
      category: "",
      description: "",
      targetIndustries: ["Software & SaaS"],
      targetRoles: ["VP of Revenue Operations"]
    });
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (prod) => {
    setEditingProductId(prod.id);
    setProductForm({
      name: prod.name,
      category: prod.category,
      description: prod.description || "",
      targetIndustries: [...prod.targetIndustries],
      targetRoles: [...prod.targetRoles]
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e) => {
    e?.preventDefault();
    if (!productForm.name.trim()) return;

    const payload = {
      name: productForm.name.trim(),
      category: productForm.category.trim() || "B2B Solution",
      description: productForm.description.trim(),
      targetIndustries: productForm.targetIndustries.length > 0 ? productForm.targetIndustries : ["Software & SaaS"],
      targetRoles: productForm.targetRoles.length > 0 ? productForm.targetRoles : ["VP of Revenue Operations"]
    };

    try {
      if (editingProductId) {
        const res = await fetch("/api/v1/products", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingProductId, ...payload })
        });
        const data = await res.json();
        if (data.success && Array.isArray(data.products)) {
          setProducts(data.products);
          if (Array.isArray(data.activeProductIds)) {
            setActiveProductIds(data.activeProductIds);
          }
        }
      } else {
        const res = await fetch("/api/v1/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: `prod_${Date.now()}`, ...payload, isActive: true })
        });
        const data = await res.json();
        if (data.success && Array.isArray(data.products)) {
          setProducts(data.products);
          if (Array.isArray(data.activeProductIds)) {
            setActiveProductIds(data.activeProductIds);
          }
        }
      }
      setShowProductModal(false);
    } catch (err) {
      console.error("Failed to save product:", err);
    }
  };

  const handleDeleteProduct = async (prodId) => {
    if (products.length <= 1) {
      alert("A company must have at least one product or service listed.");
      return;
    }
    try {
      const res = await fetch(`/api/v1/products?id=${encodeURIComponent(prodId)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.products)) {
        setProducts(data.products);
        if (Array.isArray(data.activeProductIds)) {
          setActiveProductIds(data.activeProductIds);
        }
      }
    } catch (err) {
      console.error("Failed to delete product:", err);
    }
  };

  // Quick preset loader
  const handleLoadPreset = async (type) => {
    let nextProfile = null;
    let nextProducts = null;
    let nextActiveIds = null;

    if (type === "saas") {
      nextProfile = {
        name: "Smart CRM (PiBi)",
        description: "AI-driven CRM and Sales Acceleration platform that automates 80% of sales data entry and pipeline tracking for SaaS teams.",
        website: "https://smartcrm.pibi.io",
        targetIndustries: ["Software & SaaS", "Financial Services & FinTech", "Artificial Intelligence"],
        targetLocations: ["North America (US & Canada)", "EMEA / Europe", "Global / Worldwide"],
        targetCustomerTypes: ["B2B SaaS / Tech Companies", "Mid-Market (50-500 employees)", "Enterprise (1,000+ employees)"]
      };
      nextProducts = [
        {
          id: "prod_saas_1",
          name: "Smart Pipeline Automation",
          category: "CRM & RevOps Automation",
          description: "Automate deal pipelines and forecast revenue with AI.",
          targetIndustries: ["Software & SaaS", "Financial Services & FinTech"],
          targetRoles: ["VP of Revenue Operations", "Head of Global Sales", "Chief Information Officer"]
        },
        {
          id: "prod_saas_2",
          name: "Lead Intelligence Enricher",
          category: "Data Enrichment",
          description: "Enrich B2B records with real-time intent data and contact details.",
          targetIndustries: ["Software & SaaS", "Artificial Intelligence"],
          targetRoles: ["Head of Global Sales", "Director of Demand Generation"]
        }
      ];
      nextActiveIds = ["prod_saas_1", "prod_saas_2"];
    } else if (type === "fintech") {
      nextProfile = {
        name: "FinPulse Engine",
        description: "Enterprise billing, automated reconciliations, and cross-border payment rails for modern financial technology scaleups.",
        website: "https://finpulse.co.uk",
        targetIndustries: ["Financial Services & FinTech", "Software & SaaS"],
        targetLocations: ["United Kingdom", "EMEA / Europe", "North America (US & Canada)"],
        targetCustomerTypes: ["B2B SaaS / Tech Companies", "Enterprise (1,000+ employees)", "Growth Startups (Series A-C)"]
      };
      nextProducts = [
        {
          id: "prod_fin_1",
          name: "Global Ledger & Payment Rails",
          category: "FinTech & Payments",
          description: "Multi-currency clearing and enterprise ledger automation.",
          targetIndustries: ["Financial Services & FinTech", "Software & SaaS"],
          targetRoles: ["Chief Information Officer", "Head of Global Sales", "Director of Product Management"]
        }
      ];
      nextActiveIds = ["prod_fin_1"];
    }

    if (!nextProfile || !nextProducts) return;

    setCompanyProfile(nextProfile);
    setProducts(nextProducts);
    setActiveProductIds(nextActiveIds);

    try {
      const res = await fetch("/api/v1/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyProfile: nextProfile,
          products: nextProducts,
          activeProductIds: nextActiveIds
        })
      });
      const data = await res.json();
      if (data.success) {
        if (data.companyProfile) setCompanyProfile(data.companyProfile);
        if (Array.isArray(data.products) && data.products.length > 0) setProducts(data.products);
        if (Array.isArray(data.activeProductIds) && data.activeProductIds.length > 0) {
          setActiveProductIds(data.activeProductIds);
        }
      }
    } catch (err) {
      console.error("Failed to save preset to database:", err);
    }
  };

  // 1. Waterfall Contact Enrichment
  const handleEnrich = async (prospectId) => {
    setEnrichingId(prospectId);
    try {
      const res = await fetch("/api/v1/prospects/enrich", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        },
        body: JSON.stringify({ prospect_id: prospectId })
      });
      const data = await res.json();
      if (data.success) {
        setWaterfallAuditModal(data);
        fetchProspects();
      }
    } catch (err) {
      console.error("Enrichment error:", err);
    } finally {
      setEnrichingId(null);
    }
  };

  // 2. Batch Unlock All Filtered
  const handleBatchUnlock = async () => {
    const lockedIds = prospects.filter(p => !p.contact.isUnlocked).map(p => p.id);
    if (lockedIds.length === 0) return;
    setLoading(true);
    try {
      await fetch("/api/v1/prospects/enrich", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        },
        body: JSON.stringify({ prospect_ids: lockedIds })
      });
      await fetchProspects();
    } catch (err) {
      console.error("Batch unlock error:", err);
    } finally {
      setLoading(false);
    }
  };

  // 2b. Batch Move All Filtered to CRM
  const handleBatchPushToCrm = async () => {
    const unsynced = prospects.filter((p) => !p.crmStatus?.isSynced);
    if (unsynced.length === 0) {
      showNotification("All filtered prospects are already in CRM.");
      return;
    }
    setLoading(true);
    try {
      for (const p of unsynced) {
        await fetch("/api/v1/crm/push", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${API_KEY}`
          },
          body: JSON.stringify({
            prospect_id: p.id,
            target_entity: "Lead",
            assigned_owner: "Inbound SDR Team",
            deduplication_strategy: "skip_if_exists",
            webhook_url: crmSettings.webhookUrl || undefined,
            odoo_config: crmSettings.odoo?.enabled ? crmSettings.odoo : undefined
          })
        });
      }
      await Promise.all([fetchProspects(), fetchCrmRecords()]);
      showNotification(`Moved ${unsynced.length} prospect(s) to CRM.`);
    } catch (err) {
      console.error("Batch CRM push error:", err);
      showNotification("Failed to move some prospects to CRM.", "error");
    } finally {
      setLoading(false);
    }
  };

  // 3. AI Scribe Outreach Generation (Tailored to Selected Product!)
  const handleOpenScribe = async (prospect) => {
    setScribeProspect(prospect);
    setScribeLoading(true);
    setScribeResults(null);
    setActiveAngleIndex(0);

    try {
      const res = await fetch("/api/v1/ai/scribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          prospect_id: prospect.id,
          product_name: selectedProducts.map(p => p.name).join(" & ") || activeProduct.name || companyProfile.name,
          value_proposition: selectedProducts.map(p => `${p.name}: ${p.description}`).join(" | ") || activeProduct.description || companyProfile.description
        })
      });
      const data = await res.json();
      if (data.success) {
        setScribeResults(data);
      }
    } catch (err) {
      console.error("Scribe error:", err);
    } finally {
      setScribeLoading(false);
    }
  };

  // 4. Push to CRM
  const handlePushToCrm = async (prospect, deduplicationStrategy = "skip_if_exists") => {
    setPushingId(prospect.id);
    try {
      const res = await fetch("/api/v1/crm/push", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          prospect_id: prospect.id,
          target_entity: "Lead",
          assigned_owner: `${companyProfile.name} SDR Team`,
          deduplication_strategy: deduplicationStrategy,
          webhook_url: settingsForm.webhookUrl || null,
          odoo_config: settingsForm.odoo
        })
      });
      const data = await res.json();
      if (data.success) {
        setProspects(prev =>
          prev.map(p =>
            p.id === prospect.id
              ? {
                ...p,
                crmStatus: {
                  ...p.crmStatus,
                  isSynced: true,
                  syncedLeadId: data.crmRecordId || p.crmStatus?.syncedLeadId,
                  syncedAt: new Date().toISOString()
                }
              }
              : p
          )
        );
      }
      setCrmPushFeedback({
        prospectName: prospect.fullName,
        result: data
      });
      fetchProspects();
      fetchCrmRecords();
    } catch (err) {
      console.error("CRM push error:", err);
    } finally {
      setPushingId(null);
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const unlockedCount = prospects.filter(p => p.contact.isUnlocked).length;
  const syncedCount = prospects.filter(p => p.crmStatus.isSynced).length;

  // View: Landing Page (Highperformr.ai inspired)
  if (currentView === "landing") {
    return (
      <LandingPage
        onLaunchProspectAI={() => navigateToView("company_onboarding")}
        onExploreHub={() => navigateToView("prospect_hub")}
        onOpenMarketingStage={() => navigateToView("marketing_stage")}
        onLoginTeam={selectTeamRole}
        isDarkMode={isDarkMode}
      />
    );
  }

  return (
    <div className={`${embedded && currentView === "prospect_hub" ? "h-full overflow-hidden" : "min-h-screen"} flex flex-col font-sans transition-colors duration-200 ${isDarkMode ? "bg-[#0B0F19] text-slate-100" : "bg-[#F8FAFC] text-slate-900"
      }`}>
      {!embedded && (
        <div className="sticky top-0 z-40">
          {/* 1. Global PiBi Prospect AI Top Navigation Bar */}
          <header className={`border-b relative z-50 px-6 py-4 shadow-2xs transition-colors duration-200 ${isDarkMode ? "bg-[#0D1117] border-slate-800" : "bg-white border-slate-200"
            }`}>
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              {/* Left: Brand Logo & Growth AI */}
              <div className="flex items-center gap-3.5 shrink-0">
                <div
                  onClick={() => navigateToView("landing")}
                  className="flex items-center gap-2.5 cursor-pointer select-none group"
                  title="Return to Landing Page"
                >
                  <PiBiLogo className="h-8 w-auto shrink-0 transition-transform group-hover:scale-105" />
                  <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-[#2563eb] to-[#059669] bg-clip-text text-transparent">
                    Prospect AI
                  </span>
                </div>
              </div>

              {/* Right Header Controls - Alerts, Settings, Dark Mode, Profile */}
              <div className="flex items-center gap-3 shrink-0">

                <div className="flex items-center gap-2 text-slate-400 relative">
                  {/* 1. Alerts & Notifications Button */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAlerts(!showAlerts);
                        setShowSettings(false);
                        setShowProfile(false);
                      }}
                      title="System & Signal Alerts"
                      className={`p-1.5 rounded-lg border transition-all cursor-pointer relative ${showAlerts
                        ? "bg-amber-500/20 text-amber-500 border-amber-500/40"
                        : isDarkMode
                          ? "hover:bg-slate-800 text-slate-300 border-transparent"
                          : "hover:bg-slate-100 text-slate-600 border-transparent"
                        }`}
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black w-3.5 h-3.5 rounded-full flex items-center justify-center shadow-xs">
                        {alertsList.length}
                      </span>
                    </button>

                    {/* Alerts Popover Panel */}
                    {showAlerts && (
                      <div className={`absolute right-0 mt-2 w-80 rounded-2xl shadow-2xl border p-4 z-50 animate-in fade-in zoom-in-95 duration-150 ${isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900"
                        }`}>
                        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                          <div className="flex items-center gap-1.5">
                            <Bell className="w-4 h-4 text-amber-500" />
                            <h4 className="font-bold text-xs uppercase tracking-wider">Alerts &amp; Signals</h4>
                          </div>
                          <span className="text-[10px] font-bold bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-full">
                            {alertsList.length} Active
                          </span>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto my-2">
                          {alertsList.map((alt) => (
                            <div key={alt.id} className="py-2.5 flex items-start gap-2.5 text-xs">
                              <span className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0"></span>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-slate-800 dark:text-slate-200">{alt.title}</span>
                                  <span className="text-[10px] text-slate-400">{alt.time}</span>
                                </div>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{alt.detail}</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                          <button
                            onClick={() => setAlertsList([])}
                            className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                          >
                            Clear All
                          </button>
                          <button
                            onClick={() => {
                              setShowAlerts(false);
                              navigateToView("prospect_hub");
                              setActiveTab("signals");
                            }}
                            className="text-[11px] font-bold text-[#0066FF] hover:underline cursor-pointer"
                          >
                            View Signal Radar →
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2. Settings Gear Button */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setShowSettings(true);
                        setShowAlerts(false);
                        setShowProfile(false);
                      }}
                      title="CRM & Prospect AI Settings"
                      className={`p-1.5 rounded-lg border transition-all cursor-pointer ${showSettings
                        ? "bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700"
                        : isDarkMode
                          ? "hover:bg-slate-800 text-slate-300 border-transparent"
                          : "hover:bg-slate-100 text-slate-600 border-transparent"
                        }`}
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 3. Dark / Light Mode Toggle Button (REAL WORKING SWITCH) */}
                  <button
                    type="button"
                    onClick={() => setIsDarkMode(!isDarkMode)}
                    title={isDarkMode ? "Switch to LeadIQ Light Mode" : "Switch to Dark Mode"}
                    className={`p-1.5 rounded-lg border transition-all cursor-pointer ${isDarkMode
                      ? "bg-slate-800 text-amber-400 border-slate-700 hover:bg-slate-700"
                      : "hover:bg-slate-100 text-slate-600 border-transparent"
                      }`}
                  >
                    {isDarkMode ? (
                      <Sun className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Moon className="w-4 h-4 text-slate-600" />
                    )}
                  </button>

                  {/* 4. User Profile Avatar [K] Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfile(!showProfile);
                        setShowAlerts(false);
                        setShowSettings(false);
                      }}
                      title="User Profile & Workspace"
                      className="w-8 h-8 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center shadow-xs cursor-pointer ring-2 ring-transparent hover:ring-purple-300 transition-all"
                    >
                      A
                    </button>

                    {/* Profile Dropdown Menu */}
                    {showProfile && (
                      <div className={`absolute right-0 mt-2 w-72 rounded-2xl shadow-2xl border p-4 z-50 animate-in fade-in zoom-in-95 duration-150 ${isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900"
                        }`}>
                        {/* User Header */}
                        <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                          <div className="w-10 h-10 rounded-full bg-purple-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                            A
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Admin</h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">admin@pibi.io</p>
                          </div>
                        </div>

                        {/* Workspace details */}
                        <div className="py-3 space-y-2 text-xs">
                          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                            <span>Workspace:</span>
                            <span className="font-bold text-slate-900 dark:text-white">Smart CRM (Prod)</span>
                          </div>
                          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                            <span>Plan Tier:</span>
                            <span className="font-bold text-teal-700 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-300 px-2 py-0.5 rounded text-[10px]">
                              Enterprise Unlimited
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                            <span>API Server:</span>
                            <span className="font-mono text-[10px] text-blue-600 dark:text-blue-400">localhost:3000 (Live)</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                          <button
                            onClick={() => {
                              setShowProfile(false);
                              setShowSettings(true);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-2 cursor-pointer"
                          >
                            <Settings className="w-3.5 h-3.5" />
                            CRM API Configurations
                          </button>

                          <a
                            href="/api/v1/openapi"
                            target="_blank"
                            rel="noreferrer"
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-2 cursor-pointer"
                          >
                            <Code className="w-3.5 h-3.5 text-[#0066FF]" />
                            OpenAPI Spec ↗
                          </a>

                          <button
                            onClick={() => {
                              setShowProfile(false);
                              if (typeof window !== "undefined") {
                                window.sessionStorage.removeItem("pibi_team_role");
                                window.location.href = "/login";
                              }
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center gap-2 cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Disconnect Session
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 5. Admin Logout Button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        window.sessionStorage.removeItem("pibi_team_role");
                        window.location.href = "/login";
                      }
                    }}
                    title="Logout"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${isDarkMode
                      ? "border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white"
                      : "border-slate-200 text-slate-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                      }`}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* 1B. 4-Level Horizontal Pipeline Stepper (Spacious Executive Stepper) */}
          <div
            className={`border-b transition-colors duration-200 ${isDarkMode
              ? "bg-[#0D1117]/95 border-slate-800"
              : "bg-white/95 backdrop-blur-md border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
              }`}
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-8 py-2.5">
              {(() => {
                const activeLevelIdx =
                  currentView === "company_onboarding"
                    ? 0
                    : currentView === "prospect_hub"
                      ? 1
                      : currentView === "lead_management"
                        ? 2
                        : currentView === "marketing_stage" || currentView === "sales_stage"
                          ? 3
                          : currentView === "deals"
                            ? 4
                            : 0;
                const progressPct = (activeLevelIdx / 4) * 100;

                const steps = [
                  {
                    id: "company_onboarding",
                    level: "Level 1",
                    title: "Company Profile",
                    iconSrc: "/icons/level-1.png",
                    onClick: () => navigateToView("company_onboarding")
                  },
                  {
                    id: "prospect_hub",
                    level: "Level 2",
                    title: "Prospect AI Hub",
                    iconSrc: "/icons/level-2.png",
                    onClick: () => navigateToView("prospect_hub")
                  },
                  {
                    id: "lead_management",
                    level: "Level 3",
                    title: "Lead Management",
                    onClick: () => navigateToView("lead_management")
                  },
                  {
                    id: "separating_leads",
                    level: "Level 4",
                    title: "Separating Leads",
                    iconSrc: "/icons/level-3.png",
                    onClick: () =>
                      navigateToView(
                        teamRole === "marketing"
                          ? "marketing_stage"
                          : teamRole === "sales"
                            ? "sales_stage"
                            : currentView === "sales_stage"
                              ? "sales_stage"
                              : "marketing_stage"
                      )
                  },
                  {
                    id: "deals",
                    level: "Level 5",
                    title: "Deals",
                    iconSrc: "/icons/level-4.png",
                    onClick: () => navigateToView("deals")
                  }
                ];

                return (
                  <div className="relative">
                    {/* Connecting Track Strictly Between Step 1 Center (10%) & Step 5 Center (90%) */}
                    <div
                      className={`hidden sm:block absolute left-[10%] right-[10%] top-[18px] h-[2px] rounded-full overflow-hidden ${isDarkMode ? "bg-slate-800" : "bg-slate-200/85"
                        }`}
                    >
                      <div
                        className="h-full bg-gradient-to-r from-[#059669] to-[#097391] transition-all duration-300 rounded-full"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="relative grid grid-cols-2 sm:grid-cols-5 gap-4 sm:gap-5">
                      {steps.map((step, idx) => {
                        const isActive = idx === activeLevelIdx;
                        const isCompleted = idx < activeLevelIdx;

                        return (
                          <button
                            key={step.id}
                            type="button"
                            onClick={step.onClick}
                            className="group flex flex-col items-center text-center cursor-pointer focus:outline-none px-2"
                          >
                            <span
                              className={`relative z-10 w-14 h-9 px-2 flex items-center justify-center transition-all duration-200 ${isDarkMode ? "bg-[#0D1117]" : "bg-white"
                                }`}
                            >
                              {step.id === "company_onboarding" ? (
                                <svg
                                  viewBox="0 0 64 64"
                                  className={`w-9 h-9 transition-opacity duration-200 ${isActive
                                    ? "opacity-100 drop-shadow-xs"
                                    : isCompleted
                                      ? "opacity-90"
                                      : "opacity-65 grayscale-[30%] group-hover:opacity-95 group-hover:grayscale-0"
                                    }`}
                                  aria-label={step.title}
                                >
                                  <path
                                    fill="#00786F"
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    d="M23 9C21.3431 9 20 10.3431 20 12V51H44V12C44 10.3431 42.6569 9 41 9H23ZM26 14H30V18H26V14ZM34 14H38V18H34V14ZM26 21H30V25H26V21ZM34 21H38V25H34V21ZM26 28H30V32H26V28ZM34 28H38V32H34V28ZM26 35H30V39H26V35ZM34 35H38V39H34V35ZM26 42H30V46H26V42ZM34 42H38V46H34V42ZM12 21C10.3431 21 9 22.3431 9 24V51H18V21H12ZM12 28H15V32H12V28ZM12 35H15V39H12V35ZM12 42H15V46H12V42ZM46 21H52C53.6569 21 55 22.3431 55 24V51H46V21ZM49 28H52V32H49V28ZM49 35H52V39H49V35ZM49 42H52V46H49V42ZM7 53H57V57H7V53Z"
                                  />
                                </svg>
                              ) : step.id === "lead_management" ? (
                                <Users
                                  className={`w-7 h-7 text-[#00786F] transition-all duration-200 ${isActive
                                    ? "scale-110 opacity-100 drop-shadow-xs"
                                    : isCompleted
                                      ? "opacity-90 group-hover:scale-105"
                                      : "opacity-55 grayscale-[30%] group-hover:opacity-90 group-hover:grayscale-0 group-hover:scale-105"
                                    }`}
                                />
                              ) : (
                                <span
                                  role="img"
                                  aria-label={step.title}
                                  className={`${step.id === "separating_leads" ? "w-8 h-8" : "w-7 h-7"} block bg-[#00786F] transition-all duration-200 ${isActive
                                    ? "scale-110 opacity-100 drop-shadow-xs"
                                    : isCompleted
                                      ? "opacity-90 group-hover:scale-105"
                                      : "opacity-55 grayscale-[30%] group-hover:opacity-90 group-hover:grayscale-0 group-hover:scale-105"
                                    }`}
                                  style={{
                                    WebkitMaskImage: `url(${step.iconSrc})`,
                                    maskImage: `url(${step.iconSrc})`,
                                    WebkitMaskSize: "contain",
                                    maskSize: "contain",
                                    WebkitMaskRepeat: "no-repeat",
                                    maskRepeat: "no-repeat",
                                    WebkitMaskPosition: "center",
                                    maskPosition: "center"
                                  }}
                                />
                              )}
                            </span>

                            <span
                              className={`mt-1 text-[10px] font-bold uppercase tracking-wider transition-colors ${isActive
                                ? "text-[#097391] dark:text-teal-400"
                                : isCompleted
                                  ? "text-slate-500 dark:text-slate-400"
                                  : "text-slate-400"
                                }`}
                            >
                              {step.level}
                            </span>

                            <span
                              className={`text-[11px] sm:text-xs tracking-tight transition-colors ${isActive
                                ? "font-extrabold text-[#059669] dark:text-emerald-400"
                                : isCompleted
                                  ? "font-bold text-slate-700 dark:text-slate-200"
                                  : isDarkMode
                                    ? "font-semibold text-slate-400 group-hover:text-slate-200"
                                    : "font-semibold text-slate-500 group-hover:text-slate-800"
                                }`}
                            >
                              {step.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Level 3 Sub-Switcher: Marketing Stage & Sales Stage (filtered by logged-in teamRole) */}
              {(currentView === "marketing_stage" || currentView === "sales_stage") && (
                <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-center">
                  <div
                    className={`inline-flex items-center p-1 rounded-xl border ${isDarkMode
                      ? "bg-slate-900 border-slate-800"
                      : "bg-slate-100/90 border-slate-200/90"
                      }`}
                  >
                    {teamRole !== "sales" && (
                      <button
                        type="button"
                        onClick={() => navigateToView("marketing_stage")}
                        className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${currentView === "marketing_stage"
                          ? "bg-white text-[#059669] shadow-xs border border-slate-200/70 dark:bg-slate-800 dark:text-emerald-400 dark:border-slate-700"
                          : isDarkMode
                            ? "text-slate-400 hover:text-white"
                            : "text-slate-600 hover:text-slate-900"
                          }`}
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>Marketing Stage</span>
                      </button>
                    )}

                    {teamRole !== "marketing" && (
                      <button
                        type="button"
                        onClick={() => navigateToView("sales_stage")}
                        className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${currentView === "sales_stage"
                          ? "bg-white text-[#097391] shadow-xs border border-slate-200/70 dark:bg-slate-800 dark:text-teal-400 dark:border-slate-700"
                          : isDarkMode
                            ? "text-slate-400 hover:text-white"
                            : "text-slate-600 hover:text-slate-900"
                          }`}
                      >
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>Sales Stage</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className={`rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl flex flex-col gap-5 animate-in fade-in zoom-in-95 duration-150 border my-auto ${isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
            }`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#0066FF] flex items-center justify-center">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Prospect AI &amp; CRM Settings</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Configure API keys, webhooks &amp; deduplication rules</p>
                </div>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-sm font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* API Key */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Prospecting API Secret Key
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={settingsForm.apiKey}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono text-xs text-indigo-600 shadow-2xs"
                  />
                  <button
                    onClick={() => handleCopy(settingsForm.apiKey, "settings_key")}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                  >
                    {copiedText === "settings_key" ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedText === "settings_key" ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              {/* Webhook Endpoint */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-800 block">
                    CRM Push Webhook URL
                  </label>
                  <button
                    type="button"
                    onClick={() => setSettingsForm({ ...settingsForm, webhookUrl: "http://localhost:3000/api/addLeads" })}
                    className="text-[10px] font-bold text-teal-700 hover:text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 cursor-pointer transition-colors"
                    title="Click to set local PiBi CRM"
                  >
                    ⚡ Use Local CRM (:3000)
                  </button>
                </div>
                <input
                  type="url"
                  value={settingsForm.webhookUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, webhookUrl: e.target.value })}
                  placeholder="http://localhost:3000/api/addLeads"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0066FF] focus:bg-white shadow-2xs"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">Directly forwards lead payload to your CRM endpoint on Push to CRM.</span>
              </div>

              {/* Deduplication Strategy */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  CRM Deduplication Strategy
                </label>
                <select
                  value={settingsForm.deduplicationStrategy}
                  onChange={(e) => setSettingsForm({ ...settingsForm, deduplicationStrategy: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0066FF] focus:bg-white shadow-2xs"
                >
                  <option value="skip_if_exists">Skip if duplicate email/domain exists (Recommended)</option>
                  <option value="update_existing">Update existing CRM record with new enriched phone/title</option>
                  <option value="force_create">Always create duplicate lead record with tag</option>
                </select>
              </div>

              {/* Default Lead Owner */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Default Lead Owner
                </label>
                <input
                  type="text"
                  value={settingsForm.defaultOwner}
                  onChange={(e) => setSettingsForm({ ...settingsForm, defaultOwner: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0066FF] focus:bg-white shadow-2xs"
                />
              </div>

              {/* Odoo Cloud CRM Integration Section */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
                    <label className="font-bold text-slate-800 dark:text-slate-100 block text-xs">
                      Odoo Cloud CRM Integration
                    </label>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsForm.odoo?.enabled ?? true}
                      onChange={(e) => setSettingsForm({
                        ...settingsForm,
                        odoo: { ...settingsForm.odoo, enabled: e.target.checked }
                      })}
                      className="sr-only peer"
                    />
                    <div className="w-8 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>

                <div className="bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200/70 dark:border-purple-800/60 rounded-xl p-3 space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-0.5">Instance URL</span>
                      <input
                        type="text"
                        value={settingsForm.odoo?.odooUrl || "https://abc-tech11.odoo.com"}
                        onChange={(e) => setSettingsForm({
                          ...settingsForm,
                          odoo: { ...settingsForm.odoo, odooUrl: e.target.value }
                        })}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-0.5">Database Name</span>
                      <input
                        type="text"
                        value={settingsForm.odoo?.db || "abc-tech11"}
                        onChange={(e) => setSettingsForm({
                          ...settingsForm,
                          odoo: { ...settingsForm.odoo, db: e.target.value }
                        })}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 block mb-0.5">Odoo API Key</span>
                    <input
                      type="text"
                      value={settingsForm.odoo?.apiKey || process.env.NEXT_PUBLIC_ODOO_API_KEY || "7eda760a815a6f8cad52f100143e5847b0aaf105_oak"}
                      onChange={(e) => setSettingsForm({
                        ...settingsForm,
                        odoo: { ...settingsForm.odoo, apiKey: e.target.value }
                      })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-purple-700 dark:text-purple-300"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">Odoo Login Email (Optional for MCP Key)</span>
                      <span className="text-[10px] text-emerald-600 font-semibold">Auto-detected via API Key</span>
                    </div>
                    <input
                      type="email"
                      value={settingsForm.odoo?.login || ""}
                      onChange={(e) => setSettingsForm({
                        ...settingsForm,
                        odoo: { ...settingsForm.odoo, login: e.target.value }
                      })}
                      placeholder="e.g. keerthigasrijm@gmail.com"
                      className="w-full bg-white dark:bg-slate-900 border border-purple-300 dark:border-purple-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-purple-500"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={handleTestOdooConnection}
                      disabled={odooTesting || !settingsForm.odoo?.apiKey}
                      className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white cursor-pointer transition-colors flex items-center gap-1 shadow-2xs"
                    >
                      {odooTesting ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
                      Test Odoo Connection
                    </button>
                    {odooTestStatus && (
                      <span className={`text-[11px] font-bold ${odooTestStatus.ok ? "text-teal-600" : "text-amber-600"}`}>
                        {odooTestStatus.ok ? "✓ " : "⚠ "} {odooTestStatus.message}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {settingsSavedToast && (
              <div className="p-2.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-700 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Settings saved successfully!
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await fetch("/api/v1/crm/settings", {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        webhookUrl: settingsForm.webhookUrl,
                        apiKey: settingsForm.apiKey,
                        odooConfig: {
                          url: settingsForm.odoo?.odooUrl || "",
                          db: settingsForm.odoo?.db || "",
                          username: settingsForm.odoo?.login || "",
                          apiKey: settingsForm.odoo?.apiKey || "",
                          enabled: Boolean(settingsForm.odoo?.enabled)
                        }
                      })
                    });
                  } catch (err) {
                    console.error("Failed to save CRM settings to DB:", err);
                  }
                  setSettingsSavedToast(true);
                  setTimeout(() => {
                    setSettingsSavedToast(false);
                    setShowSettings(false);
                  }, 1200);
                }}
                className="px-5 py-2 rounded-lg text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                Save Configurations
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: ADD / EDIT PRODUCT MODAL (PURE WHITE THEME) */}
      {showProductModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl flex flex-col gap-5 border my-auto bg-white border-slate-200 text-slate-900 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    {editingProductId ? "Edit Product / Service" : "Add Product or Service"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Define this product's name, category, and target ICP criteria
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex flex-col gap-4 text-xs">
              {/* Product Name */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Product / Service Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g. CPQ Quoting & Billing Engine"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white shadow-2xs"
                />
              </div>

              {/* Category */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  placeholder="e.g. Sales Automation, FinTech, Analytics"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white shadow-2xs"
                />
              </div>

              {/* Value Proposition / Description */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Value Proposition &amp; Pitch Summary
                </label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Explain what problem this product solves (used by AI Scribe for personalized pitches)..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white leading-relaxed shadow-2xs"
                />
              </div>

              {/* Target Buyer Industries */}
              <div>
                <label className="font-bold text-slate-800 block mb-2">
                  Target Buyer Industries (ICP Focus)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ALL_ICP_INDUSTRIES.map(ind => {
                    const isSel = productForm.targetIndustries.includes(ind);
                    return (
                      <button
                        type="button"
                        key={ind}
                        onClick={() => {
                          const next = isSel
                            ? productForm.targetIndustries.filter(i => i !== ind)
                            : [...productForm.targetIndustries, ind];
                          setProductForm({ ...productForm, targetIndustries: next });
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-left ${isSel
                          ? "bg-teal-600 text-white border-teal-700 font-bold shadow-2xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300"
                          }`}
                      >
                        <span className="shrink-0 font-bold">{isSel ? "✓" : "+"}</span>
                        <span className="truncate">{ind}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target Buyer Personas / Roles */}
              <div>
                <label className="font-bold text-slate-800 block mb-2">
                  Target Buyer Roles &amp; Personas
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ALL_ICP_ROLES.map(role => {
                    const isSel = productForm.targetRoles.includes(role);
                    return (
                      <button
                        type="button"
                        key={role}
                        onClick={() => {
                          const next = isSel
                            ? productForm.targetRoles.filter(r => r !== role)
                            : [...productForm.targetRoles, role];
                          setProductForm({ ...productForm, targetRoles: next });
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-left ${isSel
                          ? "bg-teal-600 text-white border-teal-700 font-bold shadow-2xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300"
                          }`}
                      >
                        <span className="shrink-0 font-bold">{isSel ? "✓" : "+"}</span>
                        <span className="truncate">{role}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Modal footer */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{editingProductId ? "Update Product" : "Save Product"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW 1: COMPANY PROFILE & PRODUCTS ONBOARDING SCREEN (Exact replica of Image 1) */}
      {currentView === "company_onboarding" && (
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 flex flex-col gap-6 animate-in fade-in duration-200">
          {/* Step 1 Title Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-1">
            <div>
              <h2 className={`text-xl sm:text-2xl font-bold tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Setup Company Profile to Generate Tailored Prospects
              </h2>
              <p className={`text-xs sm:text-sm mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Configure company details, product offerings, and target ICP criteria to drive high-precision prospect discovery.
              </p>
            </div>
            <div className="flex items-center gap-2 self-start md:self-center shrink-0">
              <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 flex items-center gap-1.5 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                {activeProductIds.length} {activeProductIds.length === 1 ? "Product" : "Products"} Active for ICP
              </span>
            </div>
          </div>

          <form noValidate onSubmit={handleSaveAndLaunchHub} className="flex flex-col gap-6">
            {/* CARD 1: Company Profile (Matching Image 1) */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col gap-6">
              <h3 className="text-lg font-bold text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-slate-600" />
                <span>Company Profile</span>
              </h3>

              {/* Company Name & Website side-by-side for full width */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={companyProfile.name}
                    onChange={(e) => setCompanyProfile({ ...companyProfile, name: e.target.value })}
                    placeholder="Your Company Name"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/15 transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Company Website <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="url"
                    required
                    value={companyProfile.website}
                    onChange={(e) => setCompanyProfile({ ...companyProfile, website: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/15 transition-all shadow-2xs"
                  />
                </div>
              </div>

              {/* Company Description */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Company Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={companyProfile.description}
                  onChange={(e) => setCompanyProfile({ ...companyProfile, description: e.target.value })}
                  placeholder="Describe your company, key value proposition, and problems you solve for clients..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/15 transition-all shadow-2xs leading-relaxed"
                />
              </div>

              {/* Company ICP & Targeting Criteria Divider */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-teal-600" />
                  Target ICP Criteria &amp; Market Alignment
                </span>
                <span className="text-[11px] text-slate-400 font-medium">Used for company-wide prospect qualification</span>
              </div>

              {/* 1. Target Industry */}
              <div className="flex flex-col gap-2.5 p-4 rounded-2xl bg-slate-50/60 border border-slate-200/70">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-teal-600" />
                    <span>Target Industry</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-teal-50 text-teal-700 border border-teal-200">
                    {(companyProfile.targetIndustries || []).length} selected
                  </span>
                </div>
                {/* Column & Row Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {DEFAULT_COMPANY_INDUSTRIES.map((ind) => {
                    const isSel = (companyProfile.targetIndustries || []).includes(ind);
                    return (
                      <button
                        type="button"
                        key={ind}
                        onClick={() => handleToggleCompanyIndustry(ind)}
                        className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-2xs ${isSel
                          ? "bg-teal-600 text-white border-teal-700 font-bold shadow-xs hover:bg-teal-700"
                          : "bg-white hover:bg-slate-100/80 text-slate-700 border-slate-200 hover:border-slate-300"
                          }`}
                      >
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 font-bold ${isSel ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-500"
                          }`}>
                          {isSel ? "✓" : "+"}
                        </span>
                        <span className="truncate text-left" title={ind}>{ind}</span>
                      </button>
                    );
                  })}
                  {(companyProfile.targetIndustries || []).filter(i => !DEFAULT_COMPANY_INDUSTRIES.includes(i)).map(custom => (
                    <button
                      type="button"
                      key={custom}
                      onClick={() => handleToggleCompanyIndustry(custom)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl border bg-teal-600 text-white border-teal-700 font-bold text-xs flex items-center justify-between gap-1.5 shadow-xs cursor-pointer hover:bg-teal-700"
                      title={`Click to remove ${custom}`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-4 h-4 rounded-full bg-teal-700 text-white flex items-center justify-center text-[10px] shrink-0 font-bold">
                          ✓
                        </span>
                        <span className="truncate">{custom}</span>
                      </div>
                      <X className="w-3.5 h-3.5 shrink-0 opacity-80 hover:opacity-100" />
                    </button>
                  ))}
                </div>
                {/* Custom Industry Add Input Row */}
                <div className="flex items-center gap-2 max-w-sm pt-1">
                  <input
                    type="text"
                    value={customIndustryInput}
                    onChange={(e) => setCustomIndustryInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomIndustry();
                      }
                    }}
                    placeholder="Add custom industry..."
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomIndustry}
                    className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 shrink-0 cursor-pointer transition-colors shadow-2xs"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* 2. Target Location */}
              <div className="flex flex-col gap-2.5 p-4 rounded-2xl bg-slate-50/60 border border-slate-200/70">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    <span>Target Location</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-teal-50 text-teal-700 border border-teal-200">
                    {(companyProfile.targetLocations || []).length} selected
                  </span>
                </div>
                {/* Column & Row Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {DEFAULT_COMPANY_LOCATIONS.map((loc) => {
                    const isSel = (companyProfile.targetLocations || []).includes(loc);
                    return (
                      <button
                        type="button"
                        key={loc}
                        onClick={() => handleToggleCompanyLocation(loc)}
                        className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-2xs ${isSel
                          ? "bg-teal-600 text-white border-teal-700 font-bold shadow-xs hover:bg-teal-700"
                          : "bg-white hover:bg-slate-100/80 text-slate-700 border-slate-200 hover:border-slate-300"
                          }`}
                      >
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 font-bold ${isSel ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-500"
                          }`}>
                          {isSel ? "✓" : "+"}
                        </span>
                        <span className="truncate text-left" title={loc}>{loc}</span>
                      </button>
                    );
                  })}
                  {(companyProfile.targetLocations || []).filter(l => !DEFAULT_COMPANY_LOCATIONS.includes(l)).map(custom => (
                    <button
                      type="button"
                      key={custom}
                      onClick={() => handleToggleCompanyLocation(custom)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl border bg-teal-600 text-white border-teal-700 font-bold text-xs flex items-center justify-between gap-1.5 shadow-xs cursor-pointer hover:bg-teal-700"
                      title={`Click to remove ${custom}`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-4 h-4 rounded-full bg-teal-700 text-white flex items-center justify-center text-[10px] shrink-0 font-bold">
                          ✓
                        </span>
                        <span className="truncate">{custom}</span>
                      </div>
                      <X className="w-3.5 h-3.5 shrink-0 opacity-80 hover:opacity-100" />
                    </button>
                  ))}
                </div>
                {/* Custom Location Add Input Row */}
                <div className="flex items-center gap-2 max-w-sm pt-1">
                  <input
                    type="text"
                    value={customLocationInput}
                    onChange={(e) => setCustomLocationInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomLocation();
                      }
                    }}
                    placeholder="Add custom location/country..."
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomLocation}
                    className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 shrink-0 cursor-pointer transition-colors shadow-2xs"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* 3. Target Customer Type */}
              <div className="flex flex-col gap-2.5 p-4 rounded-2xl bg-slate-50/60 border border-slate-200/70">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-teal-600" />
                    <span>Target Customer Type</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-teal-50 text-teal-700 border border-teal-200">
                    {(companyProfile.targetCustomerTypes || []).length} selected
                  </span>
                </div>
                {/* Column & Row Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {DEFAULT_CUSTOMER_TYPES.map((type) => {
                    const isSel = (companyProfile.targetCustomerTypes || []).includes(type);
                    return (
                      <button
                        type="button"
                        key={type}
                        onClick={() => handleToggleCompanyCustomerType(type)}
                        className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-2xs ${isSel
                          ? "bg-teal-600 text-white border-teal-700 font-bold shadow-xs hover:bg-teal-700"
                          : "bg-white hover:bg-slate-100/80 text-slate-700 border-slate-200 hover:border-slate-300"
                          }`}
                      >
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 font-bold ${isSel ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-500"
                          }`}>
                          {isSel ? "✓" : "+"}
                        </span>
                        <span className="truncate text-left" title={type}>{type}</span>
                      </button>
                    );
                  })}
                  {(companyProfile.targetCustomerTypes || []).filter(t => !DEFAULT_CUSTOMER_TYPES.includes(t)).map(custom => (
                    <button
                      type="button"
                      key={custom}
                      onClick={() => handleToggleCompanyCustomerType(custom)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl border bg-teal-600 text-white border-teal-700 font-bold text-xs flex items-center justify-between gap-1.5 shadow-xs cursor-pointer hover:bg-teal-700"
                      title={`Click to remove ${custom}`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-4 h-4 rounded-full bg-teal-700 text-white flex items-center justify-center text-[10px] shrink-0 font-bold">
                          ✓
                        </span>
                        <span className="truncate">{custom}</span>
                      </div>
                      <X className="w-3.5 h-3.5 shrink-0 opacity-80 hover:opacity-100" />
                    </button>
                  ))}
                </div>
                {/* Custom Customer Type Add Input Row */}
                <div className="flex items-center gap-2 max-w-sm pt-1">
                  <input
                    type="text"
                    value={customCustomerTypeInput}
                    onChange={(e) => setCustomCustomerTypeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomCustomerType();
                      }
                    }}
                    placeholder="Add custom customer segment..."
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomCustomerType}
                    className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 shrink-0 cursor-pointer transition-colors shadow-2xs"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>

            {/* CARD 2: Products & Services Portfolio (List Each Product Separately) */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 flex-wrap">
                    <Briefcase className="w-5 h-5 text-slate-700" />
                    <span>Company Products &amp; Services</span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                      {products.length} {products.length === 1 ? "Product" : "Products"}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-teal-600 text-white shadow-2xs">
                      {activeProductIds.length} Active for ICP
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Select one or more products to combine target industries and buyer roles for multi-product ICP matching.
                  </p>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={handleSelectAllProducts}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3.5 py-2 rounded-xl border border-slate-200 transition-all cursor-pointer"
                  >
                    {activeProductIds.length === products.length ? "Deselect Others" : "Select All Products"}
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenAddProduct}
                    className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-xs transition-all active:scale-98 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Product / Service</span>
                  </button>
                </div>
              </div>

              {/* Products List - Spatially enhanced cards with column-and-row based components */}
              <div className="flex flex-col gap-5">
                {products.map((prod, index) => {
                  const isSelected = activeProductIds.includes(prod.id);
                  return (
                    <div
                      key={prod.id}
                      onClick={() => handleToggleProductSelection(prod.id)}
                      className={`rounded-2xl p-6 sm:p-7 transition-all border cursor-pointer ${isSelected
                        ? "bg-gradient-to-b from-teal-50/30 to-white border-teal-500 ring-2 ring-teal-500/15 shadow-sm"
                        : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 shadow-2xs"
                        }`}
                    >
                      {/* Top Bar: Checkbox + Title + Category & Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pb-4 border-b border-slate-100">
                        {/* Left: Checkbox Selector, Index, Name & Category */}
                        <div className="flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleProductSelection(prod.id);
                            }}
                            className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all cursor-pointer shrink-0 ${isSelected
                              ? "border-teal-600 bg-teal-600 text-white shadow-2xs"
                              : "border-slate-300 bg-white hover:border-teal-500"
                              }`}
                            title={isSelected ? "Click to deselect" : "Click to select"}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                          <div>
                            <div className="flex items-center flex-wrap gap-2.5">
                              <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                                #{index + 1}
                              </span>
                              <h4 className="text-base font-bold text-slate-900 tracking-tight">{prod.name}</h4>
                              <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-lg border border-slate-200/60">
                                {prod.category}
                              </span>
                            </div>
                            {prod.description && (
                              <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed max-w-3xl">
                                {prod.description}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Right: Active Status Badge & Action Buttons */}
                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => handleToggleProductSelection(prod.id)}
                            className={`flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl border transition-all cursor-pointer ${isSelected
                              ? "bg-teal-50 text-teal-700 border-teal-300 hover:bg-teal-100/70 shadow-2xs"
                              : "text-slate-600 hover:text-teal-700 hover:bg-teal-50 border-slate-200"
                              }`}
                          >
                            {isSelected ? (
                              <>
                                <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                                <Check className="w-3.5 h-3.5 text-teal-600 stroke-[3]" />
                                <span>Active ICP Product</span>
                              </>
                            ) : (
                              <span>+ Select for ICP</span>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenEditProduct(prod)}
                            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                            title="Edit Product"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {products.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                              title="Delete Product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Selected Components: Structured Column & Row Grid */}
                      <div className="mt-5 pt-1 grid grid-cols-1 xl:grid-cols-2 gap-5 sm:gap-6 sm:pl-9">
                        {/* Column 1: Target Buyer Industries */}
                        <div className="flex flex-col gap-2.5 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/70">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-teal-600" />
                              Target Buyer Industries (ICP Focus)
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-teal-50 text-teal-700 border border-teal-200">
                              {prod.targetIndustries.length} Selected
                            </span>
                          </div>
                          {/* Inner Grid: 2*2 Rows & Columns */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-1">
                            {prod.targetIndustries.map(ind => (
                              <div
                                key={ind}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-teal-50/80 text-teal-900 text-xs font-semibold border border-teal-200/90 shadow-2xs"
                              >
                                <span className="w-4 h-4 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                                  ✓
                                </span>
                                <span className="truncate" title={ind}>{ind}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Column 2: Target Buyer Personas / Roles */}
                        <div className="flex flex-col gap-2.5 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/70">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-teal-600" />
                              Target Buyer Personas / Roles
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-teal-50 text-teal-700 border border-teal-200">
                              {prod.targetRoles.length} Selected
                            </span>
                          </div>
                          {/* Inner Grid: 2*2 Rows & Columns */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-1">
                            {prod.targetRoles.map(role => (
                              <div
                                key={role}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-teal-50/80 text-teal-900 text-xs font-semibold border border-teal-200/90 shadow-2xs"
                              >
                                <span className="w-4 h-4 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                                  ✓
                                </span>
                                <span className="truncate" title={role}>{role}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Submit & Launch Hub Button */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
                <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5 flex-wrap">
                  <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0"></span>
                  <span>Currently targeting: <strong className="text-slate-800">{activeProductIds.length} {activeProductIds.length === 1 ? "Product" : "Products"} Selected</strong> ({selectedProducts.map(p => p.name).join(", ")})</span>
                </div>
                <button
                  type="submit"
                  disabled={activationState === "activated"}
                  className={`font-bold text-sm px-6 py-3 rounded-xl transition-all flex items-center gap-2 shrink-0 ${activationState === "activated"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-not-allowed"
                    : activationState === "dirty"
                      ? "bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/15 cursor-pointer active:scale-98"
                      : "bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-600/10 cursor-pointer active:scale-98"
                    }`}
                >
                  {activationState === "activated" ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Activated Prospect</span>
                    </>
                  ) : activationState === "dirty" ? (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      <span>Reactivate Prospect</span>
                    </>
                  ) : (
                    <>
                      <span>Activate Prospecting</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* VIEW 2: PROSPECT AI DASHBOARD - STREAMLINED & FOCUSED ON CORE PROSPECTS */}
      {currentView === "prospect_hub" && (
        <div id="prospect-hub-top" className="flex-1 min-h-0 flex flex-col">
          {/* Top Bar (Search/Filter + Target Products + Move All to CRM) */}
          <div className="shrink-0 z-40 w-full bg-[#F8FAFC] dark:bg-[#0B0F19] pt-5 pb-3">
            <div className="w-full max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 flex flex-col gap-3">
              {/* Filter & Search Bar + Target Products + Move All to CRM */}
              {activeTab === "prospects" && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-xs relative">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search by title, name, company, or tech (e.g. RevOps, Salesforce)..."
                          className="w-full h-10 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 focus:bg-white transition-all"
                        />
                      </div>

                      {/* Target Products Dropdown (right of Search bar) */}
                      <div className="relative flex items-center gap-2 shrink-0">
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-bold whitespace-nowrap">
                          Target Products:
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowProductDropdown(!showProductDropdown)}
                          className="h-10 inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-xs font-bold text-slate-800 dark:text-slate-100 transition-all cursor-pointer active:scale-98"
                          title="Click to select products for ICP matching"
                        >
                          <Layers className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                          <span className="font-bold text-teal-700 dark:text-teal-300">
                            {activeProductIds.length === products.length
                              ? `All Products (${products.length})`
                              : `${activeProductIds.length} of ${products.length} Active`}
                          </span>
                          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${showProductDropdown ? "rotate-180" : ""}`} />
                        </button>

                        {showProductDropdown && (
                          <>
                            <div
                              className="fixed inset-0 z-40"
                              onClick={() => setShowProductDropdown(false)}
                            />
                            <div className="absolute left-0 top-full mt-2 z-50 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-150">
                              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                                <div>
                                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-white flex items-center gap-1.5">
                                    <Layers className="w-3.5 h-3.5 text-teal-600" />
                                    <span>Target Products Portfolio</span>
                                  </h4>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                    Select products to align with high-intent buyers
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5 text-[11px]">
                                  <button
                                    type="button"
                                    onClick={() => setActiveProductIds(products.map(p => p.id))}
                                    className="text-teal-600 hover:text-teal-700 dark:text-teal-400 font-bold px-1.5 py-0.5 hover:bg-teal-50 dark:hover:bg-teal-950/50 rounded cursor-pointer transition-colors"
                                  >
                                    All
                                  </button>
                                  <span className="text-slate-300 dark:text-slate-700">|</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (products.length > 0) setActiveProductIds([products[0].id]);
                                    }}
                                    className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-bold px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer transition-colors"
                                  >
                                    Reset
                                  </button>
                                </div>
                              </div>

                              {products.length > 3 && (
                                <div className="relative">
                                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                  <input
                                    type="text"
                                    value={productFilterSearch}
                                    onChange={(e) => setProductFilterSearch(e.target.value)}
                                    placeholder="Filter product list..."
                                    className="w-full text-xs pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-teal-500"
                                  />
                                </div>
                              )}

                              <div className="flex flex-col gap-1.5 max-h-60 overflow-y-auto pr-1">
                                {products
                                  .filter(p => !productFilterSearch || p.name.toLowerCase().includes(productFilterSearch.toLowerCase()) || (p.category && p.category.toLowerCase().includes(productFilterSearch.toLowerCase())))
                                  .map(p => {
                                    const isSel = activeProductIds.includes(p.id);
                                    return (
                                      <div
                                        key={p.id}
                                        onClick={() => handleToggleProductSelection(p.id)}
                                        className={`flex items-start gap-2.5 p-2 rounded-xl border transition-all cursor-pointer ${isSel
                                          ? "bg-teal-50/80 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800"
                                          : "hover:bg-slate-50 dark:hover:bg-slate-800/60 border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                                          }`}
                                      >
                                        <div className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center shrink-0 border transition-colors ${isSel
                                          ? "bg-teal-600 border-teal-600 text-white"
                                          : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                                          }`}>
                                          {isSel && <Check className="w-3 h-3 stroke-[3]" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-center justify-between gap-2">
                                            <span className={`text-xs font-bold truncate ${isSel ? "text-teal-900 dark:text-teal-200" : "text-slate-800 dark:text-slate-200"}`}>
                                              {p.name}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-medium shrink-0">
                                              {p.category}
                                            </span>
                                          </div>
                                          {p.description && (
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                              {p.description}
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                              </div>

                              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                                <span className="text-slate-500 dark:text-slate-400">
                                  <strong>{activeProductIds.length}</strong> active product{activeProductIds.length === 1 ? "" : "s"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setShowProductDropdown(false)}
                                  className="font-bold text-teal-600 hover:text-teal-700 dark:text-teal-400 cursor-pointer"
                                >
                                  Done
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      <div className="relative">
                        <select
                          value={selectedSeniority}
                          onChange={(e) => setSelectedSeniority(e.target.value)}
                          className="h-10 appearance-none bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl pl-3 pr-7 text-xs text-slate-700 dark:text-slate-300 font-medium focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 cursor-pointer"
                        >
                          <option value="all">All Seniorities</option>
                          <option value="c_level">C-Level (CIO, CTO)</option>
                          <option value="vp">VP Level</option>
                          <option value="director">Director Level</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
                      </div>

                      <div className="relative">
                        <select
                          value={selectedIndustry}
                          onChange={(e) => setSelectedIndustry(e.target.value)}
                          className="h-10 appearance-none bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl pl-3 pr-7 text-xs text-slate-700 dark:text-slate-300 font-medium focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 cursor-pointer"
                        >
                          <option value="all">All Industries</option>
                          <option value="Software & SaaS">Software &amp; SaaS</option>
                          <option value="Financial Services & FinTech">FinTech</option>
                          <option value="Artificial Intelligence">AI</option>
                          <option value="Logistics & Supply Chain">Logistics</option>
                          <option value="Healthcare & MedTech">HealthTech</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
                      </div>

                      <div className="relative">
                        <select
                          value={dataSourceFilter}
                          onChange={(e) => setDataSourceFilter(e.target.value)}
                          className={`h-10 appearance-none border rounded-xl pl-3 pr-7 text-xs font-medium focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 cursor-pointer ${dataSourceFilter === "google_maps"
                            ? "bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-300 font-bold"
                            : dataSourceFilter !== "all"
                              ? "bg-teal-50 border-teal-300 text-[#097391] font-bold"
                              : "bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                            }`}
                          aria-label="Filter by data source"
                        >
                          <option value="all">All Sources ({sourceCounts.all})</option>
                          <option value="b2b">B2B Database ({sourceCounts.b2b})</option>
                          <option value="google_maps">Google Maps ({sourceCounts.google_maps})</option>
                          <option value="explorer">Explorer ({sourceCounts.explorer})</option>
                          <option value="api">API / CSV Upload ({sourceCounts.api})</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={handleBatchUnlock}
                        disabled={loading}
                        className="h-10 flex items-center gap-1.5 text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white px-4 rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer active:scale-98 whitespace-nowrap"
                      >
                        <Unlock className="w-3.5 h-3.5" />
                        <span>Unlock All Filtered</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBatchPushToCrm}
                        disabled={loading}
                        className="h-10 flex items-center gap-1.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 dark:bg-[#097391] dark:hover:bg-[#075a72] text-white px-4 rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer active:scale-98 whitespace-nowrap"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Move All to CRM</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Main Dashboard Tabs & Table Area (Core Prospects Workspace) */}
          <main className="flex-1 min-h-0 w-full max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-1 pb-5 flex flex-col gap-6">
            {/* TAB 1: PROSPECTS DISCOVERY & ENRICHMENT */}
            {activeTab === "prospects" && (
              <div className="flex-1 min-h-0 flex flex-col gap-4">

                {/* Prospects Table */}
                <div className="flex-1 min-h-0 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs flex flex-col">
                  <div className={`flex-1 min-h-0 overflow-auto ${embedded ? "" : "max-h-[calc(100vh-275px)]"}`}>
                    <table className="w-full min-w-[980px] text-left text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <thead className="sticky top-0 z-20 bg-slate-50 dark:bg-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="px-4 py-3.5 w-16 whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={prospects.length > 0 && selectedProspectIds.length === prospects.length}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedProspectIds(prospects.map((p) => p.id));
                                  } else {
                                    setSelectedProspectIds([]);
                                  }
                                }}
                                className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                aria-label="Select all prospects"
                              />
                              <span className="text-slate-400">#</span>
                            </div>
                          </th>
                          <th className="px-4 py-3.5 whitespace-nowrap">Prospect</th>
                          <th className="px-4 py-3.5 whitespace-nowrap">ICP Fit</th>
                          {dataSourceFilter === "google_maps" && (
                            <th className="px-4 py-3.5 whitespace-nowrap">Rating</th>
                          )}
                          <th className="px-4 py-3.5 whitespace-nowrap">Company</th>
                          <th className="px-4 py-3.5 whitespace-nowrap">Contact Details</th>
                          <th className="px-4 py-3.5 text-left whitespace-nowrap">Status &amp; Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {prospects.length === 0 ? (
                          <tr>
                            <td
                              colSpan={dataSourceFilter === "google_maps" ? 7 : 6}
                              className="px-6 py-14 text-center text-sm text-slate-500 dark:text-slate-400"
                            >
                              {loading ? (
                                "Loading prospects from selected source..."
                              ) : (
                                <div className="flex flex-col items-center gap-2">
                                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                                    No prospects found for{" "}
                                    {dataSourceFilter === "google_maps"
                                      ? "Google Maps"
                                      : dataSourceFilter === "explorer"
                                        ? "Explorer"
                                        : dataSourceFilter === "api"
                                          ? "API / CSV Upload"
                                          : dataSourceFilter === "b2b"
                                            ? "B2B Database"
                                            : "this filter"}
                                    .
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    Import leads from this data source in Registration or switch back to All Sources.
                                  </p>
                                </div>
                              )}
                            </td>
                          </tr>
                        ) : prospects.map((prospect, idx) => {
                          const isUnlocked = prospect.contact.isUnlocked;
                          const isSynced = prospect.crmStatus.isSynced;
                          const icpScore = prospect.icpScore || 90;
                          const isFirstRows = idx < 4;
                          const tooltipPlacement = isFirstRows ? "top-full mt-2" : "bottom-full mb-2";
                          const isSelected = selectedProspectIds.includes(prospect.id);
                          const avatarThemes = [
                            "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
                            "bg-teal-50 text-teal-700 border-teal-200/80 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800",
                            "bg-cyan-50 text-cyan-700 border-cyan-200/80 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800",
                            "bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800"
                          ];
                          const avatarClass = avatarThemes[idx % avatarThemes.length];

                          return (
                            <tr
                              key={prospect.id}
                              onClick={() => setSelectedProspectDetail(prospect)}
                              className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                            >
                              {/* Checkbox + S.No */}
                              <td
                                className="px-4 py-3.5 align-middle w-16"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="flex items-center gap-2.5">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => {
                                      setSelectedProspectIds((prev) =>
                                        prev.includes(prospect.id)
                                          ? prev.filter((id) => id !== prospect.id)
                                          : [...prev, prospect.id]
                                      );
                                    }}
                                    className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                    aria-label={`Select ${prospect.fullName}`}
                                  />
                                  <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                                    {idx + 1}
                                  </span>
                                </div>
                              </td>

                              {/* Prospect Column */}
                              <td className="px-4 py-3.5 align-middle">
                                <div className="flex items-center gap-3">
                                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center font-bold text-xs shrink-0 ${avatarClass}`}>
                                    {prospect.firstName[0]}{prospect.lastName[0]}
                                  </div>
                                  <div className="min-w-0 flex flex-col justify-center">
                                    <div className="flex items-center gap-1.5 flex-nowrap">
                                      <span className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm whitespace-nowrap truncate max-w-[165px]">
                                        {prospect.fullName}
                                      </span>
                                      <a
                                        href={prospect.linkedinUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="text-[#0A66C2] hover:opacity-80 transition-opacity shrink-0"
                                        title="View LinkedIn Profile"
                                      >
                                        <LinkedInIcon className="w-3.5 h-3.5" />
                                      </a>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex-nowrap">
                                      <span className="truncate max-w-[130px] font-medium text-slate-600 dark:text-slate-300" title={prospect.title}>
                                        {prospect.title}
                                      </span>
                                      <span className="text-slate-300 dark:text-slate-600 text-[10px] shrink-0">•</span>
                                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-400 truncate max-w-[130px] shrink-0">
                                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                                        <span className="truncate">{prospect.location}</span>
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </td>

                              {/* ICP Fit Column */}
                              <td className="px-4 py-3.5 align-middle">
                                <div className="relative group inline-flex items-center">
                                  <span className="text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 cursor-default">
                                    {icpScore}%
                                  </span>
                                  <div className={`hidden group-hover:flex absolute left-0 ${tooltipPlacement} z-[60] w-64 p-3 bg-white text-slate-900 text-xs rounded-xl shadow-xl flex-col gap-1.5 pointer-events-none animate-in fade-in zoom-in-95 duration-150 border border-slate-200`}>
                                    <div className="font-bold text-[11px] text-emerald-700 flex items-center gap-1">
                                      <Target className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>ICP Match Breakdown ({icpScore}%)</span>
                                    </div>
                                    <div className="flex flex-col gap-1 text-[11px] text-slate-700 mt-0.5">
                                      {prospect.icpReason.split('•').map((part, pIdx) => (
                                        <div key={pIdx} className="flex items-start gap-1.5">
                                          <span className="text-emerald-600 font-bold shrink-0">✓</span>
                                          <span className="leading-tight">{part.trim()}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </td>

                              {/* Google Maps Rating Column (shown when Google Maps source is selected) */}
                              {dataSourceFilter === "google_maps" && (() => {
                                const signalText = String(
                                  prospect.intentSignal ||
                                  prospect.buyingSignals?.[0]?.title ||
                                  ""
                                );
                                const ratedMatch = signalText.match(/Rated\s+(\d+(?:\.\d+)?)\s*★/i);
                                const reviewsMatch = signalText.match(/\((\d+)\s+reviews?\)/i);
                                const seedScore = Number(prospect.icpScore || 88);
                                const ratingVal = ratedMatch
                                  ? Number(ratedMatch[1]).toFixed(1)
                                  : Math.min(4.9, Math.max(3.9, 3.8 + ((seedScore + idx * 3) % 12) * 0.09)).toFixed(1);
                                const reviewsCount = reviewsMatch ? Number(reviewsMatch[1]) : null;
                                return (
                                  <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                                    <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800">
                                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
                                      <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
                                        {ratingVal}
                                      </span>
                                      {reviewsCount !== null && (
                                        <span className="text-[10px] text-amber-700/80 dark:text-amber-400">
                                          ({reviewsCount})
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                );
                              })()}

                              {/* Company Column */}
                              <td className="px-4 py-3.5 align-middle">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0">
                                    <Building2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                                  </div>
                                  <div className="min-w-0 flex flex-col justify-center">
                                    <span className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm truncate max-w-[165px]">
                                      {prospect.company.name}
                                    </span>
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5 flex-nowrap">
                                      <span className="truncate max-w-[105px] text-[11px]">{prospect.company.industry}</span>
                                      <span className="text-slate-300 dark:text-slate-600 text-[10px] shrink-0">•</span>
                                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-1.5 py-0.5 rounded border border-slate-200/80 dark:border-slate-700 shrink-0 whitespace-nowrap">
                                        <Users className="w-2.5 h-2.5 text-slate-400" />
                                        {prospect.company.size} emp
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </td>

                              {/* Contact Details */}
                              <td className="px-4 py-3.5 align-middle">
                                <div className="flex flex-col gap-1">
                                  <div className="flex items-center gap-1.5 text-xs">
                                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span className={isUnlocked ? "font-medium text-slate-700 dark:text-slate-200 text-xs truncate max-w-[210px]" : "text-slate-400 text-xs truncate max-w-[185px]"}>
                                      {prospect.contact.workEmail}
                                    </span>
                                    {!isUnlocked && (
                                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium px-1.5 py-0.5 rounded flex items-center gap-0.5 border border-slate-200 dark:border-slate-700 shrink-0 whitespace-nowrap">
                                        <Lock className="w-2.5 h-2.5" /> Locked
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-1.5 text-xs">
                                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span className={isUnlocked ? "font-medium text-slate-700 dark:text-slate-200 text-xs" : "text-slate-400 text-xs"}>
                                      {prospect.contact.phone}
                                    </span>
                                    {isUnlocked && (
                                      <span className="text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded">
                                        {prospect.contact.phoneType}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>

                              {/* Status & Actions */}
                              <td
                                className="px-4 py-3.5 align-middle text-left whitespace-nowrap"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="flex items-center justify-start gap-2 flex-nowrap whitespace-nowrap">
                                  {!isUnlocked ? (
                                    <button
                                      onClick={() => handleEnrich(prospect.id)}
                                      disabled={enrichingId === prospect.id}
                                      className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#097391] hover:bg-[#075a72] text-white px-2.5 py-1.5 rounded-lg transition-all shadow-xs cursor-pointer active:scale-95 disabled:opacity-50 whitespace-nowrap shrink-0"
                                      title="Waterfall Unlock verified email & phone"
                                    >
                                      {enrichingId === prospect.id ? (
                                        <RefreshCw className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <Unlock className="w-3 h-3" />
                                      )}
                                      <span className="whitespace-nowrap">Unlock</span>
                                    </button>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0">
                                      <Check className="w-3 h-3 stroke-[2.5]" /> <span className="whitespace-nowrap">Enriched</span>
                                    </span>
                                  )}

                                  <button
                                    onClick={() => handlePushToCrm(prospect)}
                                    disabled={pushingId === prospect.id}
                                    className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1.5 rounded-lg transition-all border shadow-2xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${isSynced
                                      ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 font-semibold"
                                      : "bg-slate-900 hover:bg-slate-800 dark:bg-[#097391] dark:hover:bg-[#075a72] text-white border-slate-900 dark:border-[#097391] font-bold"
                                      }`}
                                    title={isSynced ? "Lead is synced to CRM" : "Push Lead to CRM with duplicate validation"}
                                  >
                                    {pushingId === prospect.id ? (
                                      <RefreshCw className="w-3 h-3 animate-spin" />
                                    ) : isSynced ? (
                                      <Check className="w-3 h-3 text-[#097391]" />
                                    ) : (
                                      <Send className="w-3 h-3" />
                                    )}
                                    <span className="whitespace-nowrap">{isSynced ? "In CRM" : "Push CRM"}</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* White-Themed Prospect Full Detail Card Modal */}
            {selectedProspectDetail && (() => {
              const p =
                prospects.find((item) => item.id === selectedProspectDetail.id) ||
                selectedProspectDetail;
              const pUnlocked = Boolean(p.contact?.isUnlocked);
              const pSynced = Boolean(p.crmStatus?.isSynced);

              return (
                <div
                  className="fixed inset-0 z-[70] bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
                  onClick={() => setSelectedProspectDetail(null)}
                >
                  <div
                    className="w-full max-w-2xl bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Header */}
                    <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4 bg-white">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-sm flex items-center justify-center shrink-0">
                          {p.firstName?.[0]}{p.lastName?.[0]}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-lg font-extrabold text-slate-900 truncate">
                              {p.fullName}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                              {p.icpScore || 90}% ICP Fit
                            </span>
                            {p.linkedinUrl && (
                              <a
                                href={p.linkedinUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A66C2] hover:underline"
                              >
                                <LinkedInIcon className="w-3.5 h-3.5" />
                                <span>LinkedIn</span>
                              </a>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                            {p.title}
                            {p.seniority ? ` · ${p.seniority}` : ""}
                            {p.location ? ` · ${p.location}` : ""}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedProspectDetail(null)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                        aria-label="Close prospect detail card"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Body */}
                    <div className="p-6 space-y-5 bg-white max-h-[75vh] overflow-y-auto">
                      {/* Summary Metrics Strip */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/70">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Prospect ID
                          </span>
                          <span className="font-mono font-bold text-slate-800 mt-0.5 block">
                            {p.id}
                          </span>
                        </div>
                        <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/70">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Department / Level
                          </span>
                          <span className="font-bold text-slate-800 mt-0.5 block capitalize">
                            {p.department || "Executive"} · {p.seniority || "Leader"}
                          </span>
                        </div>
                        <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/70">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Lead Status
                          </span>
                          <span className="font-bold text-slate-800 mt-0.5 block">
                            {p.status || "New"}
                          </span>
                        </div>
                        <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/70">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Location
                          </span>
                          <span className="font-bold text-slate-800 mt-0.5 block">
                            {p.city || p.location || "N/A"}{p.country ? `, ${p.country}` : ""}
                          </span>
                        </div>
                      </div>

                      {p.bio && (
                        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 text-xs text-slate-700 leading-relaxed">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Executive Bio
                          </span>
                          {p.bio}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Contact Card */}
                        <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                              Contact Waterfall Details
                            </span>
                            {pUnlocked ? (
                              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                Enriched
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                Locked
                              </span>
                            )}
                          </div>
                          <div className="space-y-1.5 text-xs">
                            <div className="flex items-center gap-2 text-slate-700">
                              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="font-medium break-all">
                                {p.contact?.workEmail || "Not available"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-700">
                              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="font-medium">
                                {p.contact?.phone || "Not available"}
                              </span>
                              {pUnlocked && p.contact?.phoneType && (
                                <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                  {p.contact.phoneType}
                                </span>
                              )}
                            </div>
                            <div className="pt-1 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                              <span>
                                Email Status: <strong className="text-slate-800">{p.contact?.emailStatus || "verified"}</strong>
                              </span>
                              <span>
                                Phone Status: <strong className="text-slate-800">{p.contact?.phoneStatus || "valid"}</strong>
                              </span>
                              <span>
                                Deliverability: <strong className="text-emerald-700">{p.contact?.deliverabilityScore || 92}%</strong>
                              </span>
                              {p.contact?.enrichedAt && (
                                <span>
                                  Enriched: <strong className="text-slate-800">{new Date(p.contact.enrichedAt).toLocaleDateString()}</strong>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Company Card */}
                        <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-2.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                            Company &amp; Firmographics
                          </span>
                          <div className="space-y-1.5 text-xs text-slate-700">
                            <p className="font-bold text-sm text-slate-900">
                              {p.company?.name}
                            </p>
                            <p className="text-slate-600">
                              Industry: <strong className="text-slate-800">{p.company?.industry || "N/A"}</strong>
                            </p>
                            <p className="text-slate-600">
                              Size: <strong className="text-slate-800">{p.company?.size || "N/A"} emp</strong>
                              {p.company?.headcount ? ` (${p.company.headcount} headcount)` : ""}
                            </p>
                            {p.company?.headquarters && (
                              <p className="text-slate-600">
                                HQ: <strong className="text-slate-800">{p.company.headquarters}</strong>
                              </p>
                            )}
                            {p.company?.website && (
                              <a
                                href={p.company.website}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[#097391] hover:underline font-medium"
                              >
                                <Globe className="w-3 h-3" />
                                <span>{p.company.domain || p.company.website}</span>
                              </a>
                            )}
                            {p.company?.funding && (
                              <p className="text-amber-700 font-semibold">
                                Funding: {p.company.funding.stage} ({p.company.funding.amount})
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Intent, Lead Source & CRM Sync Info */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div className="rounded-xl border border-slate-200 p-3.5 bg-white">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                            Intent Signal
                          </span>
                          <p className="font-semibold text-slate-800">{p.intentSignal || "None detected"}</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 p-3.5 bg-white">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                            Lead Source
                          </span>
                          <p className="font-semibold text-slate-800">{p.leadSource || "PiBi Prospect AI"}</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 p-3.5 bg-white">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                            CRM Sync Record
                          </span>
                          <p className="font-semibold text-slate-800">
                            {pSynced ? `Synced (${p.crmStatus?.syncedLeadId || "CRM"})` : "Not Synced"}
                          </p>
                          {p.crmStatus?.syncedAt && (
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {new Date(p.crmStatus.syncedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Matching Buying Signals for this Prospect / Company */}
                      {(() => {
                        const prospectSignals = signals.filter(
                          (s) => s.prospect?.id === p.id || s.company?.name === p.company?.name
                        );
                        if (prospectSignals.length === 0) return null;
                        return (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block">
                              Active Buying Signals ({prospectSignals.length})
                            </span>
                            <div className="space-y-2">
                              {prospectSignals.map((sig) => (
                                <div key={sig.id} className="rounded-lg bg-white border border-amber-200/70 p-2.5 text-xs">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-bold text-slate-900">{sig.title}</span>
                                    <span className="text-[10px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                                      {sig.date}
                                    </span>
                                  </div>
                                  {sig.description && (
                                    <p className="text-slate-600 mt-1">{sig.description}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Tech Stack */}
                      {Array.isArray(p.company?.techStack) && p.company.techStack.length > 0 && (
                        <div className="rounded-xl border border-slate-200 p-4 bg-white">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                            Tech Stack
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {p.company.techStack.map((tech, tIdx) => (
                              <span
                                key={tIdx}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200/70"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* ICP Match Breakdown */}
                      {p.icpReason && (
                        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block mb-2">
                            ICP Match Breakdown
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {p.icpReason.split("•").map((part, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 text-xs text-slate-700 bg-white border border-emerald-200/70 px-2.5 py-1 rounded-lg"
                              >
                                <Check className="w-3 h-3 text-emerald-600" />
                                {part.trim()}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">
                        {pSynced ? "Synced to CRM" : "Not yet pushed to CRM"}
                      </span>
                      <div className="flex items-center gap-2">
                        {!pUnlocked && (
                          <button
                            type="button"
                            onClick={() => handleEnrich(p.id)}
                            disabled={enrichingId === p.id}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#097391] hover:bg-[#075a72] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            <Unlock className="w-3.5 h-3.5" />
                            <span>{enrichingId === p.id ? "Unlocking..." : "Unlock Contact"}</span>
                          </button>
                        )}
                        {!pSynced && (
                          <button
                            type="button"
                            onClick={() => handlePushToCrm(p)}
                            disabled={pushingId === p.id}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{pushingId === p.id ? "Pushing..." : "Push CRM"}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedProspectDetail(null)}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* TAB 2: BUYING SIGNALS RADAR */}
            {activeTab === "signals" && (
              <div className="flex flex-col gap-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-amber-500" />
                    Actionable Buying Signals &amp; Trigger Tracking
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Real-time trigger alerts: job transitions of past champions, new executive hires, funding rounds, and hiring surges.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {signals.map((sig) => (
                    <div
                      key={sig.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-teal-300 dark:hover:border-teal-700 transition-colors shadow-xs"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-amber-900 bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300 px-2.5 py-0.5 rounded-lg border border-amber-200 dark:border-amber-800">
                            {sig.type.replace("_", " ")}
                          </span>
                          <span className="text-xs text-slate-400 font-medium">{sig.date}</span>
                        </div>

                        <h3 className="font-bold text-slate-900 dark:text-white text-base mt-2.5">{sig.title}</h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{sig.description}</p>

                        <div className="mt-4 p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">{sig.prospect.fullName}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{sig.prospect.title} at <span className="font-semibold text-teal-600 dark:text-teal-400">{sig.company.name}</span></p>
                          </div>
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-200/60 dark:bg-slate-700 px-2 py-0.5 rounded">{sig.company.size} employees</span>
                        </div>

                        <div className="mt-3 text-xs bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/90 dark:border-teal-800 p-3 rounded-xl text-teal-950 dark:text-teal-200">
                          <span className="font-bold block text-teal-800 dark:text-teal-300">Recommended Action:</span>
                          <span className="mt-0.5 block leading-relaxed">{sig.recommendedAction}</span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEnrich(sig.prospect.id)}
                          className="text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3.5 py-1.5 rounded-xl transition-colors border border-slate-200 dark:border-slate-700 cursor-pointer shadow-2xs"
                        >
                          Enrich Contact
                        </button>
                        <button
                          onClick={() => {
                            const prsp = prospects.find(p => p.id === sig.prospect.id);
                            if (prsp) handleOpenScribe(prsp);
                          }}
                          className="text-xs bg-teal-600 hover:bg-teal-700 text-white font-bold px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-98"
                        >
                          <span>Generate Pitch</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </main>
        </div>
      )}

      {/* VIEW 3: LEAD MANAGEMENT (Unassigned & Assigned Leads Assignment) */}
      {currentView === "lead_management" && <LeadManagementWorkspace />}

      {/* VIEW 4: MARKETING STAGE TRACKING BOARD (View-only for Admin) */}
      {currentView === "marketing_stage" && (
        <MarketingStageBoard
          boardType="marketing"
          prospects={prospects}
          isDarkMode={isDarkMode}
          companyProfile={companyProfile}
          onEnrich={handleEnrich}
          onPushToCrm={handlePushToCrm}
          readOnly={true}
        />
      )}

      {/* VIEW 5: SALES STAGE TRACKING BOARD (View-only for Admin) */}
      {currentView === "sales_stage" && (
        <MarketingStageBoard
          boardType="sales"
          prospects={prospects}
          isDarkMode={isDarkMode}
          companyProfile={companyProfile}
          onEnrich={handleEnrich}
          onPushToCrm={handlePushToCrm}
          onOpenDeals={() => navigateToView("deals")}
          readOnly={true}
        />
      )}

      {/* VIEW 5: DEALS (Won & Closed Deals) */}
      {currentView === "deals" && <DealsBoard isDarkMode={isDarkMode} />}

      {/* MODAL 1: AI SCRIBE (LeadIQ Scribe Outreach Generator) */}
      {scribeProspect && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-150 my-auto overflow-hidden">
            {/* Modal Fixed Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5 shrink-0 bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Prospect AI Scribe Copilot</h3>
                  <p className="text-xs text-slate-500">
                    Pitching <strong className="text-slate-700">{companyProfile.name}</strong> to {scribeProspect.fullName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setScribeProspect(null)}
                className="text-slate-400 hover:text-slate-700 transition-colors text-sm font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4">
              {scribeLoading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-3">
                  <RefreshCw className="w-8 h-8 text-[#0066FF] animate-spin" />
                  <p className="text-sm text-slate-700 font-semibold">
                    Synthesizing {companyProfile.name} value proposition with prospect signals...
                  </p>
                </div>
              ) : scribeResults ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                    {scribeResults.templates.map((tpl, idx) => (
                      <button
                        key={tpl.id}
                        onClick={() => setActiveAngleIndex(idx)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${activeAngleIndex === idx
                          ? "bg-teal-600 text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900 bg-slate-100"
                          }`}
                      >
                        {tpl.name}
                      </button>
                    ))}
                  </div>

                  {scribeResults.templates[activeAngleIndex] && (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded">
                          {scribeResults.templates[activeAngleIndex].badge}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          Confidence: {scribeResults.templates[activeAngleIndex].confidenceScore}%
                        </span>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Subject Line</label>
                        <div className="mt-1 flex items-center justify-between bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 font-medium">
                          <span>{scribeResults.templates[activeAngleIndex].subject}</span>
                          <button
                            onClick={() => handleCopy(scribeResults.templates[activeAngleIndex].subject, "subj")}
                            className="text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            {copiedText === "subj" ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Email Body</label>
                        <div className="mt-1 relative bg-white border border-slate-200 rounded-lg p-3 text-xs text-slate-800 whitespace-pre-line font-sans leading-relaxed">
                          {scribeResults.templates[activeAngleIndex].body}
                          <button
                            onClick={() => handleCopy(scribeResults.templates[activeAngleIndex].body, "body")}
                            className="absolute top-3 right-3 text-slate-400 hover:text-slate-700 p-1 rounded bg-slate-100 cursor-pointer"
                            title="Copy Body"
                          >
                            {copiedText === "body" ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">LinkedIn 300-Char InMail</label>
                        <div className="mt-1 bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-700">
                          {scribeResults.templates[activeAngleIndex].linkedInSnippet}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* Modal Fixed Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-100 p-4 shrink-0 bg-slate-50">
              <button
                onClick={() => setScribeProspect(null)}
                className="text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: WATERFALL AUDIT MODAL */}
      {waterfallAuditModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150 my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Waterfall Enrichment Verified</h3>
                  <p className="text-xs text-slate-500">{waterfallAuditModal.data.fullName} unlocked</p>
                </div>
              </div>
              <button
                onClick={() => setWaterfallAuditModal(null)}
                className="text-slate-400 hover:text-slate-700 transition-colors text-sm font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
              <div>
                <span className="text-xs font-mono text-slate-900 block font-bold">
                  {waterfallAuditModal.data.contact.workEmail.email}
                </span>
                <span className="text-[11px] font-semibold text-teal-700">
                  Deliverability: {waterfallAuditModal.data.contact.workEmail.deliverabilityScore}% ({waterfallAuditModal.data.contact.workEmail.verificationProtocol})
                </span>
              </div>

              <div>
                <span className="text-xs font-mono text-slate-900 block font-bold">
                  {waterfallAuditModal.data.contact.directPhone.number}
                </span>
                <span className="text-[11px] text-slate-500">
                  Type: {waterfallAuditModal.data.contact.directPhone.type} (Status: {waterfallAuditModal.data.contact.directPhone.status})
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Waterfall Audit Trail</p>
              <div className="space-y-2">
                {waterfallAuditModal.data.waterfallAudit.map((step) => (
                  <div key={step.step} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center text-[10px] shrink-0">
                      {step.step}
                    </span>
                    <div>
                      <span className="font-bold text-slate-800 block">{step.provider}</span>
                      <span className="text-[11px] text-slate-500">{step.detail}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setWaterfallAuditModal(null)}
              className="mt-2 text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white py-2.5 rounded-lg transition-colors shadow-2xs cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* TOAST FEEDBACK: GENERAL NOTIFICATION */}
      {toastNotification && (
        <div
          className={`fixed bottom-6 right-6 max-w-sm w-full rounded-xl px-4 py-3 shadow-xl z-[80] border flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom duration-200 ${
            toastNotification.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-white border-emerald-200 text-slate-900"
          }`}
        >
          {toastNotification.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          <span className="flex-1">{toastNotification.message}</span>
          <button
            type="button"
            onClick={() => setToastNotification(null)}
            className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TOAST FEEDBACK: CRM PUSH RESULT */}
      {crmPushFeedback && (
        <div className="fixed bottom-6 right-6 max-w-md w-full bg-white border border-slate-200 rounded-xl p-4 shadow-xl z-50 animate-in slide-in-from-bottom duration-200 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm text-slate-900">CRM Push Result: {crmPushFeedback.prospectName}</h4>
            <p className="text-xs text-slate-600 mt-0.5">{crmPushFeedback.result.message}</p>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {crmPushFeedback.result.crmRecordId && (
                <span className="font-mono text-[11px] bg-slate-100 text-[#0066FF] px-2 py-0.5 rounded border border-slate-200 font-bold">
                  Local CRM: {crmPushFeedback.result.crmRecordId}
                </span>
              )}
              {crmPushFeedback.result.odooLeadId && (
                <a
                  href={crmPushFeedback.result.odooUrl || "https://abc-tech11.odoo.com/odoo/crm"}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] bg-purple-50 hover:bg-purple-100 text-purple-700 px-2 py-0.5 rounded border border-purple-200 font-bold transition-colors cursor-pointer"
                >
                  <span>Odoo Lead #{crmPushFeedback.result.odooLeadId}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            {crmPushFeedback.result.odooError && (
              <div className="mt-1.5 text-[11px] text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                ⚠ Odoo Sync: {crmPushFeedback.result.odooError}
              </div>
            )}
          </div>
          <button
            onClick={() => setCrmPushFeedback(null)}
            className="text-slate-400 hover:text-slate-700 text-xs font-bold p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Bottom Validation Pop-up (When required fields are missing on Next/Submit) */}
      {validationPopup && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[80] w-[calc(100%-2rem)] max-w-lg animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="rounded-2xl border border-amber-300 bg-white dark:bg-slate-900 dark:border-amber-700 shadow-2xl px-4 py-3.5 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                Please fill out the required fields
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                Missing: <strong className="text-amber-700 dark:text-amber-300">{validationPopup.fields.join(", ")}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setValidationPopup(null)}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 rounded-lg cursor-pointer shrink-0"
              aria-label="Close popup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
