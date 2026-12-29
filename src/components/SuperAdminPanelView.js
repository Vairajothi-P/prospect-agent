"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Briefcase,
  Building2,
  Compass,
  FileText,
  GitBranch,
  Handshake,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Settings,
  Users,
  X
} from "lucide-react";
import { mapApiItemsToLeads } from "./super-admin-panel/constants";
import AdminLogin from "./super-admin-panel/AdminLogin";
import AnalyticsSection from "./super-admin-panel/AnalyticsSection";
import WorkflowSection from "./super-admin-panel/WorkflowSection";
import SearchFilterBar from "./super-admin-panel/SearchFilterBar";
import LeadManagementSection from "./super-admin-panel/LeadManagementSection";
import StageLeadsSection from "./super-admin-panel/StageLeadsSection";
import DealClosuresSection from "./super-admin-panel/DealClosuresSection";
import TeamAdminsSection from "./super-admin-panel/TeamAdminsSection";
import EmailDraftsSection from "./super-admin-panel/EmailDraftsSection";
import SettingsSection from "./super-admin-panel/SettingsSection";
import SwitchStageModal from "./super-admin-panel/SwitchStageModal";
import ProspectingHubDashboard from "./ProspectingHubDashboard";

export default function SuperAdminPanelView() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  const [activeNav, setActiveNav] = useState("analytics");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [allLeadsTab, setAllLeadsTab] = useState("unassigned");
  const [leads, setLeads] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [seniorityFilter, setSeniorityFilter] = useState("all");
  const [industryFilter, setIndustryFilter] = useState("all");
  const [switchModalLead, setSwitchModalLead] = useState(null);

  const [drafts, setDrafts] = useState([]);
  const [draftFilterStage, setDraftFilterStage] = useState("marketing");
  const [editingDraftId, setEditingDraftId] = useState(null);
  const [draftForm, setDraftForm] = useState({
    stage: "marketing",
    subject: "",
    body: ""
  });

  const [settings, setSettings] = useState({
    adminName: "Admin Kumar",
    email: "admin@company.com",
    defaultStage: "marketing",
    notifyOnNewLead: true
  });
  const [savedProfileName, setSavedProfileName] = useState("Admin Kumar");
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  // Check DB session cookie on mount
  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const res = await fetch("/api/v1/admin/auth", { cache: "no-store" });
        const data = await res.json();
        if (active) {
          setIsAuthenticated(Boolean(res.ok && data.authenticated));
          setAuthReady(true);
        }
      } catch {
        if (active) {
          setIsAuthenticated(false);
          setAuthReady(true);
        }
      }
    };
    checkSession();
    return () => {
      active = false;
    };
  }, []);

  const fetchLiveLeads = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/admin/assign", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.items)) {
        setLeads(mapApiItemsToLeads(data.items));
      }
    } catch (err) {
      console.error("Failed to load live admin leads:", err);
    }
  }, []);

  // Load leads, email drafts, and settings from PostgreSQL once authenticated
  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;
    const loadAllFromDb = async () => {
      try {
        const [assignRes, draftsRes, settingsRes] = await Promise.all([
          fetch("/api/v1/admin/assign", { cache: "no-store" }),
          fetch("/api/v1/admin/drafts", { cache: "no-store" }),
          fetch("/api/v1/admin/settings", { cache: "no-store" })
        ]);
        const [assignData, draftsData, settingsData] = await Promise.all([
          assignRes.json(),
          draftsRes.json(),
          settingsRes.json()
        ]);

        if (!active) return;

        if (assignRes.ok && assignData.success && Array.isArray(assignData.items)) {
          setLeads(mapApiItemsToLeads(assignData.items));
        }
        if (draftsRes.ok && draftsData.success && Array.isArray(draftsData.drafts)) {
          setDrafts(draftsData.drafts);
        }
        if (settingsRes.ok && settingsData.success && settingsData.settings) {
          setSettings(settingsData.settings);
          setSavedProfileName(settingsData.settings.adminName || "Admin Kumar");
        }
      } catch (err) {
        console.error("Failed to load admin panel DB state:", err);
      }
    };

    loadAllFromDb();
    const handleFocus = () => {
      fetchLiveLeads();
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", handleFocus);
    };
  }, [isAuthenticated, fetchLiveLeads]);

  const counts = useMemo(() => {
    const unassigned = leads.filter((l) => !l.stage).length;
    const marketing = leads.filter((l) => l.stage === "marketing").length;
    const sales = leads.filter((l) => l.stage === "sales").length;
    const deals = leads.filter((l) => l.stage === "deal").length;
    return {
      total: leads.length,
      unassigned,
      marketing,
      sales,
      deals
    };
  }, [leads]);

  const analyticsData = useMemo(() => {
    const total = leads.length || 1;
    const stageSegments = [
      { key: "unassigned", label: "Unassigned", count: counts.unassigned, color: "#94a3b8" },
      { key: "marketing", label: "Marketing", count: counts.marketing, color: "#097391" },
      { key: "sales", label: "Sales", count: counts.sales, color: "#3b82f6" },
      { key: "deal", label: "Deals", count: counts.deals, color: "#10b981" }
    ];

    const circumference = 2 * Math.PI * 64;
    let accumulatedOffset = 0;
    const donutSegments = stageSegments.map((seg) => {
      const fraction = seg.count / total;
      const dashLength = fraction * circumference;
      const segment = {
        ...seg,
        pct: Math.round(fraction * 100),
        dashArray: `${dashLength} ${circumference}`,
        dashOffset: -accumulatedOffset
      };
      accumulatedOffset += dashLength;
      return segment;
    });

    const levelStatuses = [
      { label: "New Leads", color: "bg-[#097391]" },
      { label: "Callback", color: "bg-blue-500" },
      { label: "Interest", color: "bg-amber-500" },
      { label: "Pricing", color: "bg-emerald-500" }
    ].map((item) => {
      const count = leads.filter((l) => l.levelStatus === item.label).length;
      return {
        ...item,
        count,
        pct: Math.round((count / total) * 100)
      };
    });

    const industryCounts = Object.entries(
      leads.reduce((acc, lead) => {
        const ind = lead.industry || "Other";
        acc[ind] = (acc[ind] || 0) + 1;
        return acc;
      }, {})
    )
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / total) * 100)
      }))
      .sort((a, b) => b.count - a.count);

    const assignedCount = counts.marketing + counts.sales + counts.deals;
    const assignmentRate = Math.round((assignedCount / total) * 100);
    const dealRate = Math.round((counts.deals / total) * 100);

    const weeklyTrend = [
      { day: "Mon", added: 4, converted: 2 },
      { day: "Tue", added: 6, converted: 3 },
      { day: "Wed", added: 5, converted: 4 },
      { day: "Thu", added: 8, converted: 5 },
      { day: "Fri", added: 7, converted: 4 },
      { day: "Sat", added: 3, converted: 2 },
      { day: "Sun", added: 5, converted: 3 }
    ];

    return {
      donutSegments,
      levelStatuses,
      industryCounts,
      assignmentRate,
      dealRate,
      weeklyTrend
    };
  }, [leads, counts]);

  const industries = useMemo(
    () => Array.from(new Set(leads.map((l) => l.industry).filter(Boolean))),
    [leads]
  );

  const matchesFilters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (lead) => {
      if (q) {
        const haystack = [lead.name, lead.role, lead.company, lead.email, lead.industry]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (seniorityFilter !== "all") {
        const roleLower = (lead.role || "").toLowerCase();
        if (seniorityFilter === "c_level") {
          if (!/(ceo|cto|cfo|coo|founder)/.test(roleLower)) return false;
        } else if (seniorityFilter === "vp") {
          if (!roleLower.includes("vp")) return false;
        } else if (seniorityFilter === "director") {
          if (!/(director|head)/.test(roleLower)) return false;
        } else if (seniorityFilter === "manager") {
          if (!/(manager|lead)/.test(roleLower)) return false;
        }
      }

      if (industryFilter !== "all" && lead.industry !== industryFilter) {
        return false;
      }
      return true;
    };
  }, [searchQuery, seniorityFilter, industryFilter]);

  const unassignedLeads = useMemo(
    () => leads.filter((l) => !l.stage && matchesFilters(l)),
    [leads, matchesFilters]
  );
  const assignedLeads = useMemo(
    () => leads.filter((l) => Boolean(l.stage) && matchesFilters(l)),
    [leads, matchesFilters]
  );
  const marketingLeads = useMemo(
    () => leads.filter((l) => l.stage === "marketing" && matchesFilters(l)),
    [leads, matchesFilters]
  );
  const salesLeads = useMemo(
    () => leads.filter((l) => l.stage === "sales" && matchesFilters(l)),
    [leads, matchesFilters]
  );
  const dealLeads = useMemo(
    () => leads.filter((l) => l.stage === "deal" && matchesFilters(l)),
    [leads, matchesFilters]
  );

  const postAdminAction = async (payload) => {
    const res = await fetch("/api/v1/admin/assign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (res.ok && data.success && Array.isArray(data.items)) {
      setLeads(mapApiItemsToLeads(data.items));
    }
  };

  const handleAssignStage = async (leadId, nextStage, assignedTo = null) => {
    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId ? { ...lead, stage: nextStage, convertedFrom: null } : lead
      )
    );
    try {
      await postAdminAction({
        prospectId: leadId,
        target: nextStage,
        action: "assign",
        exclusive: true,
        ...(assignedTo ? { assignedTo } : {})
      });
    } catch (err) {
      console.error("Failed to assign lead stage:", err);
    }
  };

  const handleSwitchStage = async (leadId, assignedTo = null) => {
    const currentLead = leads.find((l) => l.id === leadId);
    if (!currentLead) return;
    const nextStage =
      currentLead.stage === "marketing"
        ? "sales"
        : currentLead.stage === "sales"
          ? "marketing"
          : currentLead.convertedFrom === "marketing"
            ? "sales"
            : "marketing";

    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId
          ? { ...lead, stage: nextStage, levelStatus: "New Leads", convertedFrom: null }
          : lead
      )
    );
    try {
      await postAdminAction({
        prospectId: leadId,
        target: nextStage,
        action: "switch",
        exclusive: true,
        ...(assignedTo ? { assignedTo } : {})
      });
    } catch (err) {
      console.error("Failed to switch lead stage:", err);
    }
  };

  const handleUnassignLead = async (leadId) => {
    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId ? { ...lead, stage: null, convertedFrom: null } : lead
      )
    );
    try {
      await postAdminAction({
        prospectId: leadId,
        target: "both",
        action: "unassign"
      });
    } catch (err) {
      console.error("Failed to move lead to unassigned:", err);
    }
  };

  const handleMoveBackFromDeal = async (leadId) => {
    const currentLead = leads.find((l) => l.id === leadId);
    if (!currentLead) return;
    const target = currentLead.convertedFrom === "marketing" ? "marketing" : "sales";
    await handleAssignStage(leadId, target);
  };

  const handleRemoveLead = async (leadId) => {
    setLeads((prev) => prev.filter((lead) => lead.id !== leadId));
    try {
      await postAdminAction({ prospectId: leadId, action: "remove" });
    } catch (err) {
      console.error("Failed to remove lead:", err);
    }
  };

  const handleSaveDraft = async (e) => {
    e.preventDefault();
    const subject = draftForm.subject.trim();
    const body = draftForm.body.trim();
    if (!subject && !body) return;

    try {
      if (editingDraftId) {
        const res = await fetch("/api/v1/admin/drafts", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingDraftId,
            stage: draftForm.stage,
            subject: subject || "(No Subject)",
            body
          })
        });
        const data = await res.json();
        if (res.ok && data.success && data.draft) {
          setDrafts((prev) =>
            prev.map((d) => (d.id === editingDraftId ? data.draft : d))
          );
          setEditingDraftId(null);
        }
      } else {
        const res = await fetch("/api/v1/admin/drafts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            stage: draftForm.stage,
            subject: subject || "(No Subject)",
            body
          })
        });
        const data = await res.json();
        if (res.ok && data.success && data.draft) {
          setDrafts((prev) => [data.draft, ...prev]);
        }
      }
      setDraftFilterStage(draftForm.stage);
      setDraftForm((prev) => ({ ...prev, subject: "", body: "" }));
    } catch (err) {
      console.error("Failed to save draft:", err);
    }
  };

  const handleEditDraft = (draft) => {
    setEditingDraftId(draft.id);
    setDraftForm({
      stage: draft.stage,
      subject: draft.subject,
      body: draft.body
    });
  };

  const handleDeleteDraft = async (draftId) => {
    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
    if (editingDraftId === draftId) {
      setEditingDraftId(null);
      setDraftForm((prev) => ({ ...prev, subject: "", body: "" }));
    }
    try {
      await fetch(`/api/v1/admin/drafts?id=${encodeURIComponent(draftId)}`, {
        method: "DELETE"
      });
    } catch (err) {
      console.error("Failed to delete draft:", err);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/v1/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (res.ok && data.success && data.settings) {
        setSettings(data.settings);
        setSavedProfileName(data.settings.adminName || "Admin Kumar");
        setSettingsSavedMsg(true);
        setTimeout(() => setSettingsSavedMsg(false), 2000);
      }
    } catch (err) {
      console.error("Failed to save settings:", err);
    }
  };

  const handleLoginSuccess = (user) => {
    if (user?.email) {
      setSettings((prev) => ({ ...prev, email: user.email }));
    }
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/v1/admin/auth", { method: "DELETE" });
    } catch (err) {
      console.error("Failed to clear admin session:", err);
    }
    setIsAuthenticated(false);
  };

  if (!authReady) {
    return <div className="min-h-screen bg-[#F8FAFC]" />;
  }

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  const navItems = [
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "workflow", label: "Workflow", icon: GitBranch },
    { id: "company_profile", label: "Company Profile", icon: Building2 },
    { id: "prospect_hub", label: "Prospect Hub", icon: Compass },
    { id: "all_leads", label: "Lead Management", icon: FileText },
    { id: "marketing", label: "Marketing Stage", icon: Megaphone },
    { id: "sales", label: "Sales Stage", icon: Briefcase },
    { id: "deals", label: "Deal Closures", icon: Handshake },
    { id: "team_admins", label: "Admins", icon: Users },
    { id: "email_drafts", label: "Email Drafts", icon: Mail },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  const filteredDrafts = drafts.filter((d) => d.stage === draftFilterStage);
  const adminInitial = (savedProfileName || "A").charAt(0).toUpperCase();

  const searchFilterBar = (
    <SearchFilterBar
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      seniorityFilter={seniorityFilter}
      onSeniorityChange={setSeniorityFilter}
      industryFilter={industryFilter}
      onIndustryChange={setIndustryFilter}
      industries={industries}
    />
  );

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row bg-[#F8FAFC] text-slate-900 font-sans">
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-tight text-[#097391] truncate">
              Super Admin Panel
            </h1>
            <p className="text-[11px] text-slate-500 truncate">
              {navItems.find((n) => n.id === activeNav)?.label}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          title="Sign out"
          className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-white h-full flex flex-col justify-between overflow-y-auto shadow-xl">
            <div>
              <div className="px-5 pt-5 pb-4 flex items-center justify-between border-b border-slate-100">
                <h1 className="text-base font-bold tracking-tight text-[#097391]">
                  Super Admin Panel
                </h1>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="p-3 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveNav(item.id);
                        setMobileMenuOpen(false);
                        if (item.id === "analytics" || item.id === "all_leads") {
                          fetchLiveLeads();
                        }
                      }}
                      className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${isActive
                        ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-xs font-semibold"
                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                        }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="p-4 border-t border-slate-200/80 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#097391] to-[#0d9488] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {adminInitial}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{savedProfileName}</p>
                  <p className="text-[11px] text-slate-400 truncate">Super Admin</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 bg-white border-r border-slate-200/80 flex-col justify-between h-full overflow-y-auto">
        <div>
          <div className="px-5 pt-6 pb-5">
            <h1 className="text-lg font-bold tracking-tight text-[#097391]">
              Super Admin Panel
            </h1>
          </div>

          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    if (item.id === "analytics" || item.id === "all_leads") {
                      fetchLiveLeads();
                    }
                  }}
                  className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${isActive
                    ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-xs font-semibold"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                    }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"
                        }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Admin Profile Footer + Logout */}
        <div className="p-4 border-t border-slate-200/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#097391] to-[#0d9488] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {adminInitial}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">
                {savedProfileName}
              </p>
              <p className="text-[11px] text-slate-400 truncate">Super Admin</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={`flex-1 min-w-0 lg:h-full ${activeNav === "prospect_hub" ? "overflow-x-hidden lg:overflow-hidden" : "overflow-y-auto p-4 sm:p-6 lg:p-8"}`}>
        {activeNav === "analytics" && (
          <AnalyticsSection counts={counts} analyticsData={analyticsData} />
        )}

        {activeNav === "workflow" && (
          <WorkflowSection
            counts={counts}
            onNavigate={(navId) => {
              setActiveNav(navId);
              if (navId === "analytics" || navId === "all_leads") {
                fetchLiveLeads();
              }
            }}
          />
        )}

        {activeNav === "company_profile" && (
          <div className="-m-6 lg:-m-8">
            <ProspectingHubDashboard
              key="company_onboarding"
              initialView="company_onboarding"
              embedded
              onNavigateSection={setActiveNav}
            />
          </div>
        )}

        {activeNav === "prospect_hub" && (
          <div className="h-full">
            <ProspectingHubDashboard key="prospect_hub" initialView="prospect_hub" embedded />
          </div>
        )}

        {activeNav === "all_leads" && (
          <LeadManagementSection
            allLeadsTab={allLeadsTab}
            onTabChange={setAllLeadsTab}
            unassignedLeads={unassignedLeads}
            assignedLeads={assignedLeads}
            searchFilterBar={searchFilterBar}
            onAssignStage={handleAssignStage}
            onOpenSwitchModal={setSwitchModalLead}
            onRemoveLead={handleRemoveLead}
          />
        )}

        {activeNav === "marketing" && (
          <StageLeadsSection
            title="Marketing Stage"
            subtitle="Leads currently being nurtured by marketing."
            emptyMessage="No leads in Marketing stage."
            defaultLevelStatus="Callback"
            leads={marketingLeads}
            searchFilterBar={searchFilterBar}
            onOpenSwitchModal={setSwitchModalLead}
            onRemoveLead={handleRemoveLead}
          />
        )}

        {activeNav === "sales" && (
          <StageLeadsSection
            title="Sales Stage"
            subtitle="Leads currently handled by the sales team."
            emptyMessage="No leads in Sales stage."
            defaultLevelStatus="Interest"
            leads={salesLeads}
            searchFilterBar={searchFilterBar}
            onOpenSwitchModal={setSwitchModalLead}
            onRemoveLead={handleRemoveLead}
          />
        )}

        {activeNav === "deals" && (
          <DealClosuresSection
            dealLeads={dealLeads}
            searchFilterBar={searchFilterBar}
            onMoveBackFromDeal={handleMoveBackFromDeal}
            onRemoveLead={handleRemoveLead}
          />
        )}

        {activeNav === "team_admins" && <TeamAdminsSection />}

        {activeNav === "email_drafts" && (
          <EmailDraftsSection
            draftForm={draftForm}
            setDraftForm={setDraftForm}
            editingDraftId={editingDraftId}
            draftFilterStage={draftFilterStage}
            setDraftFilterStage={setDraftFilterStage}
            filteredDrafts={filteredDrafts}
            onSaveDraft={handleSaveDraft}
            onCancelEdit={() => {
              setEditingDraftId(null);
              setDraftForm((prev) => ({ ...prev, subject: "", body: "" }));
            }}
            onEditDraft={handleEditDraft}
            onDeleteDraft={handleDeleteDraft}
          />
        )}

        {activeNav === "settings" && (
          <SettingsSection
            settings={settings}
            setSettings={setSettings}
            settingsSavedMsg={settingsSavedMsg}
            onSaveSettings={handleSaveSettings}
          />
        )}
      </main>

      <SwitchStageModal
        lead={switchModalLead}
        onClose={() => setSwitchModalLead(null)}
        onMoveToUnassigned={(leadId) => {
          setSwitchModalLead(null);
          handleUnassignLead(leadId);
        }}
        onSwitchStage={(leadId, assignedTo) => {
          setSwitchModalLead(null);
          handleSwitchStage(leadId, assignedTo);
        }}
      />
    </div>
  );
}
