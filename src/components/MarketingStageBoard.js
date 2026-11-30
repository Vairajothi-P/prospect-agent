"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  PhoneCall,
  Sparkles,
  DollarSign,
  Building2,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  X,
  Check,
  ArrowRight,
  ArrowLeft,
  Clock,
  RefreshCw,
  Users,
  StickyNote,
  Unlock,
  UserPlus,
  Edit3,
  Trash2,
  Tag,
  AlertCircle,
  Bold,
  Italic,
  Underline,
  Paperclip
} from "lucide-react";

const STAGES = [
  {
    id: "new_leads",
    label: "New Leads",
    dotColor: "bg-teal-500",
    badgeBg: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800",
    ringColor: "ring-teal-500/40 border-teal-400 bg-teal-50/30 dark:bg-teal-950/20",
    icon: Users,
    description: "Freshly discovered & incoming leads"
  },
  {
    id: "callback",
    label: "Callback",
    dotColor: "bg-blue-500",
    badgeBg: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    ringColor: "ring-blue-500/40 border-blue-400 bg-blue-50/30 dark:bg-blue-950/20",
    icon: PhoneCall,
    description: "Scheduled & pending follow-up calls"
  },
  {
    id: "interest",
    label: "Interest",
    dotColor: "bg-amber-400",
    badgeBg: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    ringColor: "ring-amber-400/40 border-amber-400 bg-amber-50/30 dark:bg-amber-950/20",
    icon: Sparkles,
    description: "Qualified interest & product discovery"
  },
  {
    id: "pricing",
    label: "Pricing",
    dotColor: "bg-violet-500",
    badgeBg: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800",
    ringColor: "ring-violet-500/40 border-violet-400 bg-violet-50/30 dark:bg-violet-950/20",
    icon: DollarSign,
    description: "Quote shared & commercial negotiation"
  }
];

const STORAGE_KEY = "pibi_marketing_stage_items_v2";

function mapProspectToStageItem(prospect, stageId) {
  return {
    id: prospect.id,
    fullName: prospect.fullName || `${prospect.firstName || ""} ${prospect.lastName || ""}`.trim() || "Unknown Lead",
    title: prospect.title || "Decision Maker",
    companyName: prospect.company?.name || "Unknown Company",
    industry: prospect.company?.industry || "",
    leadSource: prospect.leadSource || "PiBi Prospect AI",
    phone: prospect.contact?.phone || "Not available",
    email: prospect.contact?.workEmail || "",
    isUnlocked: Boolean(prospect.contact?.isUnlocked),
    icpScore: prospect.icpScore || 85,
    stage: stageId,
    note: "",
    quoteAmount: "",
    callbackAt: "",
    updatedAt: new Date().toISOString(),
    history: []
  };
}

function seedItemsFromProspects(prospects = []) {
  if (!Array.isArray(prospects) || prospects.length === 0) return [];

  const newLeads = prospects.filter(p => p.status === "New").slice(0, 8);
  const callbackLeads = prospects.filter(p => p.status === "Contacted").slice(0, 5);
  const interestLeads = prospects.filter(p => p.status === "Replied").slice(0, 3);
  const pricingLeads = prospects.filter(p => p.status === "Meeting Booked").slice(0, 2);

  const usedIds = new Set();
  const seeded = [];

  for (const p of newLeads) {
    if (!usedIds.has(p.id)) {
      usedIds.add(p.id);
      seeded.push(mapProspectToStageItem(p, "new_leads"));
    }
  }
  for (const p of callbackLeads) {
    if (!usedIds.has(p.id)) {
      usedIds.add(p.id);
      seeded.push(mapProspectToStageItem(p, "callback"));
    }
  }
  for (const p of interestLeads) {
    if (!usedIds.has(p.id)) {
      usedIds.add(p.id);
      seeded.push(mapProspectToStageItem(p, "interest"));
    }
  }
  for (const p of pricingLeads) {
    if (!usedIds.has(p.id)) {
      usedIds.add(p.id);
      seeded.push(mapProspectToStageItem(p, "pricing"));
    }
  }

  // Fallback if statuses didn't match above buckets
  if (seeded.length === 0) {
    prospects.slice(0, 8).forEach((p, idx) => {
      const stageId = idx < 3 ? "new_leads" : idx < 5 ? "callback" : idx < 7 ? "interest" : "pricing";
      seeded.push(mapProspectToStageItem(p, stageId));
    });
  }

  return seeded;
}

export function pushProspectToMarketingNewLeads(prospect, allProspects = []) {
  if (!prospect || typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let current = null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        current = parsed;
      }
    }
    if (!current) {
      current = seedItemsFromProspects(allProspects);
    }

    const existingIdx = current.findIndex(item => item.id === prospect.id);
    let updated;

    if (existingIdx !== -1) {
      const existing = current[existingIdx];
      // If untouched auto-seeded card is in another stage, move it to New Leads;
      // if already manually tracked with history, keep its tracked history & details
      if (existing.stage !== "new_leads" && (!existing.history || existing.history.length === 0)) {
        const movedItem = {
          ...existing,
          stage: "new_leads",
          phone: prospect.contact?.phone || existing.phone,
          email: prospect.contact?.workEmail || existing.email,
          isUnlocked: Boolean(prospect.contact?.isUnlocked),
          updatedAt: new Date().toISOString()
        };
        updated = [movedItem, ...current.filter((_, idx) => idx !== existingIdx)];
      } else {
        updated = current.map((item, idx) =>
          idx === existingIdx
            ? {
              ...item,
              phone: prospect.contact?.phone || item.phone,
              email: prospect.contact?.workEmail || item.email,
              isUnlocked: Boolean(prospect.contact?.isUnlocked)
            }
            : item
        );
      }
    } else {
      const newItem = mapProspectToStageItem(prospect, "new_leads");
      updated = [newItem, ...current];
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (_) { }
}

export default function MarketingStageBoard({
  prospects = [],
  isDarkMode = false,
  onEnrich
}) {
  const [savedItems, setSavedItems] = useState(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (_) { }
    return null;
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedStages, setCollapsedStages] = useState({});
  const [draggedItemId, setDraggedItemId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  // Selected card detail drawer/modal
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [editIndustry, setEditIndustry] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editCallbackAt, setEditCallbackAt] = useState("");
  const [editQuoteAmount, setEditQuoteAmount] = useState("");

  // Email Composer Modal State
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [isGmailConnected, setIsGmailConnected] = useState(false);
  const [gmailEmail, setGmailEmail] = useState(null);
  const [isGmailConfigured, setIsGmailConfigured] = useState(true);
  const [gmailRedirectUri, setGmailRedirectUri] = useState("");
  const [emailSending, setEmailSending] = useState(false);
  const [emailError, setEmailError] = useState(null);
  const [emailStyles, setEmailStyles] = useState({ bold: false, italic: false, underline: false });
  const [attachedFileName, setAttachedFileName] = useState("");
  const [emailAttachmentData, setEmailAttachmentData] = useState(null);

  // Pending Stage Move Modal State (requires description before moving)
  const [pendingMove, setPendingMove] = useState(null); // { itemId, targetStageId } | null
  const [moveDescription, setMoveDescription] = useState("");

  // Quick Add Lead modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({
    fullName: "",
    companyName: "",
    phone: "",
    email: "",
    title: "",
    stage: "new_leads",
    note: ""
  });

  // Derive active stage items (from saved state or seeded from prospects) with live contact sync
  const stageItems = useMemo(() => {
    const baseItems = savedItems !== null ? savedItems : seedItemsFromProspects(prospects);
    if (!prospects || prospects.length === 0) return baseItems;

    return baseItems.map(item => {
      const match = prospects.find(p => p.id === item.id);
      if (!match) return item;
      return {
        ...item,
        phone: match.contact?.phone || item.phone,
        email: match.contact?.workEmail || item.email,
        isUnlocked: Boolean(match.contact?.isUnlocked)
      };
    });
  }, [savedItems, prospects]);

  // Persist user-modified stage items to localStorage
  useEffect(() => {
    if (savedItems === null || typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
    } catch (_) { }
  }, [savedItems]);

  // Check real Gmail OAuth connection status & listen for OAuth popup completion
  useEffect(() => {
    let active = true;
    fetch("/api/v1/gmail/status")
      .then(res => res.json())
      .then(data => {
        if (!active || !data?.success) return;
        setIsGmailConnected(Boolean(data.connected));
        setGmailEmail(data.email || null);
        setIsGmailConfigured(Boolean(data.configured));
        if (data.redirectUri) setGmailRedirectUri(data.redirectUri);
      })
      .catch(() => { });

    const onMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "GMAIL_OAUTH_SUCCESS") {
        setIsGmailConnected(true);
        setGmailEmail(event.data.email || null);
        setEmailError(null);
      } else if (event.data?.type === "GMAIL_OAUTH_ERROR") {
        setEmailError(event.data.error || "Gmail authorization failed.");
      }
    };

    window.addEventListener("message", onMessage);
    return () => {
      active = false;
      window.removeEventListener("message", onMessage);
    };
  }, []);

  const updateStageItems = (updater) => {
    setSavedItems(prev => {
      const current = prev !== null ? prev : seedItemsFromProspects(prospects);
      return typeof updater === "function" ? updater(current) : updater;
    });
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return stageItems;
    return stageItems.filter(item =>
      (item.fullName || "").toLowerCase().includes(q) ||
      (item.companyName || "").toLowerCase().includes(q) ||
      (item.phone || "").toLowerCase().includes(q) ||
      (item.title || "").toLowerCase().includes(q)
    );
  }, [stageItems, searchQuery]);

  const requestStageMove = (itemId, targetStageId) => {
    const item = stageItems.find(i => i.id === itemId);
    if (!item || item.stage === targetStageId) return;
    setMoveDescription("");
    setPendingMove({ itemId, targetStageId });
  };

  const handleConfirmStageMove = (e) => {
    e?.preventDefault();
    if (!pendingMove) return;
    const desc = moveDescription.trim();
    if (!desc) return;

    const { itemId, targetStageId } = pendingMove;
    const now = new Date().toISOString();

    updateStageItems(prev =>
      prev.map(item => {
        if (item.id !== itemId || item.stage === targetStageId) return item;
        return {
          ...item,
          stage: targetStageId,
          note: desc,
          updatedAt: now,
          history: [
            {
              stage: targetStageId,
              at: now,
              note: desc
            },
            ...(item.history || [])
          ]
        };
      })
    );

    if (selectedItemId === itemId) {
      setEditNote(desc);
    }

    setPendingMove(null);
    setMoveDescription("");
  };

  const handleToggleCollapse = (stageId) => {
    setCollapsedStages(prev => ({
      ...prev,
      [stageId]: !prev[stageId]
    }));
  };

  const handleDragStart = (e, itemId) => {
    setDraggedItemId(itemId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", itemId);
  };

  const handleDragOver = (e, stageId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverStage !== stageId) {
      setDragOverStage(stageId);
    }
  };

  const handleDrop = (e, targetStageId) => {
    e.preventDefault();
    const droppedId = draggedItemId || e.dataTransfer.getData("text/plain");
    if (droppedId) {
      requestStageMove(droppedId, targetStageId);
    }
    setDraggedItemId(null);
    setDragOverStage(null);
  };

  const handleDragEnd = () => {
    setDraggedItemId(null);
    setDragOverStage(null);
  };

  const handleOpenDetails = (item) => {
    setSelectedItemId(item.id);
    setIsEditingDetails(false);
    setEditEmail(item.email || "");
    setEditPhone(item.phone || "");
    setEditCompany(item.companyName || "");
    setEditIndustry(item.industry || "");
    setEditNote(item.note || "");
    setEditCallbackAt(item.callbackAt || "");
    setEditQuoteAmount(item.quoteAmount || "");
  };

  const handleSaveDetails = (e) => {
    e?.preventDefault();
    if (!selectedItemId) return;
    const now = new Date().toISOString();
    updateStageItems(prev =>
      prev.map(item =>
        item.id === selectedItemId
          ? {
            ...item,
            email: editEmail.trim(),
            phone: editPhone.trim() || item.phone,
            companyName: editCompany.trim() || item.companyName,
            industry: editIndustry.trim(),
            note: editNote.trim(),
            callbackAt: editCallbackAt.trim(),
            quoteAmount: editQuoteAmount.trim(),
            updatedAt: now,
            history: [
              {
                stage: item.stage,
                at: now,
                note: "Updated lead details & notes"
              },
              ...(item.history || [])
            ]
          }
          : item
      )
    );
    setIsEditingDetails(false);
  };

  const handleDeleteItem = (itemId) => {
    updateStageItems(prev => prev.filter(item => item.id !== itemId));
    setSelectedItemId(null);
    setIsEditingDetails(false);
  };

  const handleOpenEmailModal = (item) => {
    setEmailTo(item?.email || "");
    setEmailSubject("");
    setEmailBody("");
    setAttachedFileName("");
    setEmailAttachmentData(null);
    setEmailError(null);
    setShowEmailModal(true);

    fetch("/api/v1/gmail/status")
      .then(res => res.json())
      .then(data => {
        if (!data?.success) return;
        setIsGmailConnected(Boolean(data.connected));
        setGmailEmail(data.email || null);
        setIsGmailConfigured(Boolean(data.configured));
        if (data.redirectUri) setGmailRedirectUri(data.redirectUri);
      })
      .catch(() => { });
  };

  const handleConnectGmail = async () => {
    setEmailError(null);
    try {
      const res = await fetch("/api/v1/gmail/status");
      const status = await res.json();
      if (!status.configured) {
        setIsGmailConfigured(false);
        if (status.redirectUri) setGmailRedirectUri(status.redirectUri);
        setEmailError(
          `Google OAuth credentials are missing. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local (Authorized Redirect URI: ${status.redirectUri || `${window.location.origin}/api/v1/gmail/callback`}) and restart the dev server.`
        );
        return;
      }

      const width = 520;
      const height = 640;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;
      const popup = window.open(
        "/api/v1/gmail/auth?mode=popup",
        "pibi_gmail_oauth",
        `width=${width},height=${height},left=${left},top=${top}`
      );

      if (!popup) {
        setEmailError("Popup was blocked by your browser. Please allow popups for this site and click Connect Gmail again.");
      }
    } catch (err) {
      setEmailError(err.message || "Unable to start Gmail authorization.");
    }
  };

  const handleDisconnectGmail = async () => {
    try {
      await fetch("/api/v1/gmail/disconnect", { method: "POST" });
      setIsGmailConnected(false);
      setGmailEmail(null);
      setEmailError(null);
    } catch (_) { }
  };

  const handleSendEmail = async (e) => {
    e?.preventDefault();
    if (!selectedItemId || !emailTo.trim()) return;
    setEmailError(null);

    if (!isGmailConnected) {
      setEmailError("Please connect your Gmail account before sending.");
      return;
    }

    if (emailTo.includes("***")) {
      setEmailError("This contact email is masked. Click 'Unlock Contact' first or type a valid email address.");
      return;
    }

    setEmailSending(true);
    try {
      const res = await fetch("/api/v1/gmail/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: emailTo.trim(),
          subject: emailSubject.trim(),
          body: emailBody,
          textSize: "Normal",
          styles: emailStyles,
          attachment: emailAttachmentData
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        if (res.status === 401) {
          setIsGmailConnected(false);
          setGmailEmail(null);
        }
        setEmailError(data.error || "Failed to send email via Gmail.");
        return;
      }

      const now = new Date().toISOString();
      updateStageItems(prev =>
        prev.map(item =>
          item.id === selectedItemId
            ? {
              ...item,
              updatedAt: now,
              history: [
                {
                  stage: item.stage,
                  at: now,
                  note: `Email sent via Gmail (${data.from || gmailEmail || "me"}) to ${emailTo.trim()}${emailSubject.trim() ? ` — "${emailSubject.trim()}"` : ""}`
                },
                ...(item.history || [])
              ]
            }
            : item
        )
      );
      setShowEmailModal(false);
    } catch (err) {
      setEmailError(err.message || "Network error while sending email.");
    } finally {
      setEmailSending(false);
    }
  };

  const handleAddLead = (e) => {
    e?.preventDefault();
    if (!newLeadForm.fullName.trim() || !newLeadForm.companyName.trim()) return;
    const now = new Date().toISOString();
    const newItem = {
      id: `mkt_${Date.now()}`,
      fullName: newLeadForm.fullName.trim(),
      title: newLeadForm.title.trim() || "Prospect Lead",
      companyName: newLeadForm.companyName.trim(),
      industry: "",
      phone: newLeadForm.phone.trim() || "Not provided",
      email: newLeadForm.email.trim(),
      isUnlocked: true,
      icpScore: 90,
      stage: newLeadForm.stage,
      note: newLeadForm.note.trim(),
      quoteAmount: "",
      callbackAt: "",
      updatedAt: now,
      history: [
        {
          stage: newLeadForm.stage,
          at: now,
          note: "Created in Marketing Stage"
        }
      ]
    };

    updateStageItems(prev => [newItem, ...prev]);
    setNewLeadForm({
      fullName: "",
      companyName: "",
      phone: "",
      email: "",
      title: "",
      stage: "new_leads",
      note: ""
    });
    setShowAddModal(false);
  };

  const handleResetFromProspects = () => {
    const fresh = seedItemsFromProspects(prospects);
    updateStageItems(fresh);
    setCollapsedStages({});
  };

  const selectedItem = stageItems.find(i => i.id === selectedItemId) || null;
  const matchedRawProspect = selectedItem
    ? prospects.find(p => p.id === selectedItem.id)
    : null;

  return (
    <div className="flex-1 flex flex-col w-full max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-5 gap-4 animate-in fade-in duration-200">
      {/* Compact Toolbar: Full-width Search, Sync & Add Lead */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leads by name, company, or phone..."
            className={`w-full h-9 pl-9 pr-3 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-teal-500 transition-all ${isDarkMode
              ? "bg-slate-900 border-slate-800 text-slate-100 placeholder-slate-500"
              : "bg-white border-slate-200 text-slate-800 placeholder-slate-400"
              }`}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetFromProspects}
            className={`h-9 inline-flex items-center gap-1.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${isDarkMode
              ? "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            title="Reload initial prospects into stages"
          >
            <RefreshCw className="w-3.5 h-3.5 text-teal-600" />
            <span>Sync Prospects</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-[#097391] hover:bg-[#075f78] text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* 4-Stage Kanban Board (New Leads | Callback | Interest | Pricing) */}
      <div className="grid gap-4 items-start grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage, stageIndex) => {
          const items = filteredItems.filter(item => item.stage === stage.id);
          const isCollapsed = Boolean(collapsedStages[stage.id]);
          const isDragOver = dragOverStage === stage.id;

          return (
            <div
              key={stage.id}
              onDragOver={(e) => handleDragOver(e, stage.id)}
              onDragLeave={() => {
                if (dragOverStage === stage.id) setDragOverStage(null);
              }}
              onDrop={(e) => handleDrop(e, stage.id)}
              className={`rounded-xl border transition-all flex flex-col min-h-[540px] ${isDragOver
                ? `ring-2 ${stage.ringColor}`
                : isDarkMode
                  ? "bg-slate-900/70 border-slate-800"
                  : "bg-[#f3f6fa] border-slate-200/80"
                }`}
            >
              {/* Column Header (Matching Reference Image: Colored Dot + Stage Name + Count Pill + < Toggle) */}
              <div
                className={`px-3.5 py-3 flex items-center justify-between border-b rounded-t-xl ${isDarkMode
                  ? "border-slate-800 bg-slate-900/90"
                  : "border-slate-200/70 bg-white/70"
                  }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${stage.dotColor}`} />
                  <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 truncate">
                    {stage.label}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs font-bold min-w-[24px] text-center px-2 py-0.5 rounded-full border ${isDarkMode
                      ? "bg-slate-800 text-slate-300 border-slate-700"
                      : "bg-slate-100 text-slate-600 border-slate-200/80"
                      }`}
                  >
                    {items.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleCollapse(stage.id)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title={isCollapsed ? `Expand ${stage.label}` : `Collapse ${stage.label}`}
                  >
                    {isCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronLeft className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Column Body */}
              {isCollapsed ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-2">
                  <span className="text-xs font-semibold text-slate-400">
                    {stage.label} collapsed ({items.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleCollapse(stage.id)}
                    className="text-xs font-bold text-[#097391] hover:underline cursor-pointer"
                  >
                    Expand column
                  </button>
                </div>
              ) : (
                <div className="flex-1 p-2.5 space-y-2.5 max-h-[calc(100vh-290px)] overflow-y-auto">
                  {items.length === 0 ? (
                    <div className="h-full min-h-[240px] flex items-center justify-center">
                      <span className="text-sm font-medium text-slate-400 dark:text-slate-500">
                        Empty
                      </span>
                    </div>
                  ) : (
                    items.map((item) => {
                      const initial = (item.fullName || "L").charAt(0).toUpperCase();
                      const prevStage = stageIndex > 0 ? STAGES[stageIndex - 1] : null;
                      const nextStage = stageIndex < STAGES.length - 1 ? STAGES[stageIndex + 1] : null;
                      const isDragging = draggedItemId === item.id;

                      return (
                        <div
                          key={item.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, item.id)}
                          onDragEnd={handleDragEnd}
                          onClick={() => handleOpenDetails(item)}
                          className={`rounded-xl border p-3.5 transition-all cursor-pointer select-none group ${isDragging ? "opacity-50 scale-[0.98]" : "opacity-100"
                            } ${isDarkMode
                              ? "bg-slate-900 border-slate-800 hover:border-teal-600/70"
                              : "bg-white border-slate-200/90 hover:border-teal-400/80 shadow-2xs hover:shadow-md"
                            }`}
                        >
                          {/* Row 1: Circular Initial Avatar + Full Name + Stage Dot */}
                          <div className="flex items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-full bg-[#097391] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                                {initial}
                              </div>
                              <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                                {item.fullName}
                              </span>
                            </div>
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${stage.dotColor}`}
                              title={stage.label}
                            />
                          </div>

                          {/* Row 2: Company Icon + Company Name */}
                          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{item.companyName}</span>
                          </div>

                          {/* Row 3: Phone Number */}
                          <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-400 dark:text-slate-400 font-mono">
                            <span className="truncate">{item.phone}</span>
                            {item.quoteAmount && (
                              <span className="font-sans text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800 shrink-0">
                                {item.quoteAmount}
                              </span>
                            )}
                          </div>

                          {/* Optional Note / Callback time pill */}
                          {(item.callbackAt || item.note) && (
                            <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-col gap-1">
                              {item.callbackAt && (
                                <div className="flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                                  <Clock className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{item.callbackAt}</span>
                                </div>
                              )}
                              {item.note && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                                  <StickyNote className="w-3 h-3 shrink-0 text-slate-400" />
                                  <span className="truncate">{item.note}</span>
                                </p>
                              )}
                            </div>
                          )}

                          {/* Quick Stage Navigation Controls (Hover or Always subtle) */}
                          <div
                            className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center flex-wrap gap-1">
                              {STAGES.map(s => {
                                const isCurrent = s.id === item.stage;
                                return (
                                  <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => requestStageMove(item.id, s.id)}
                                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border transition-all cursor-pointer whitespace-nowrap ${isCurrent
                                      ? s.badgeBg
                                      : isDarkMode
                                        ? "border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                                        : "border-slate-200/80 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                                      }`}
                                  >
                                    {s.label}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex items-center gap-1">
                              {prevStage && (
                                <button
                                  type="button"
                                  onClick={() => requestStageMove(item.id, prevStage.id)}
                                  className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                  title={`Move back to ${prevStage.label}`}
                                >
                                  <ArrowLeft className="w-3 h-3" />
                                </button>
                              )}
                              {nextStage && (
                                <button
                                  type="button"
                                  onClick={() => requestStageMove(item.id, nextStage.id)}
                                  className="p-1 rounded-md text-teal-600 hover:text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/50 cursor-pointer"
                                  title={`Advance to ${nextStage.label}`}
                                >
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Lead Stage Detail Modal (Two-column layout with General Information, Stage History & Bottom Pipeline) */}
      {selectedItem && (() => {
        const currentStageObj = STAGES.find(s => s.id === selectedItem.stage) || STAGES[0];
        const stageHistory = selectedItem.history || [];
        const isNewLeadsStage = selectedItem.stage === "new_leads";

        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div
              className={`rounded-2xl border w-full max-h-[88vh] shadow-2xl overflow-hidden my-auto flex flex-col animate-in fade-in zoom-in-95 duration-150 ${
                isNewLeadsStage ? "max-w-2xl" : "max-w-4xl"
              } ${
                isDarkMode
                  ? "bg-slate-900 border-slate-800 text-slate-100"
                  : "bg-white border-slate-200 text-slate-900"
              }`}
            >
              {/* Top Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#097391] to-[#0d9488] text-white font-bold flex items-center justify-center text-base shrink-0 shadow-xs">
                    {(selectedItem.fullName || "L").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-lg leading-tight truncate">
                      {selectedItem.fullName}
                    </h3>
                    <div className="mt-1 flex items-center gap-2">
                      <span
                        className={`inline-flex items-center text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${currentStageObj.badgeBg}`}
                      >
                        {currentStageObj.label}
                      </span>
                      {selectedItem.title && (
                        <span className="text-xs text-slate-400 truncate">
                          {selectedItem.title}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Top Right Actions: Email (hidden on New Leads), Edit, Delete, Close */}
                <div className="flex items-center gap-2 shrink-0">
                  {!isNewLeadsStage && (
                    <button
                      type="button"
                      onClick={() => handleOpenEmailModal(selectedItem)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${isDarkMode
                        ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs"
                        }`}
                    >
                      <Mail className="w-3.5 h-3.5 text-slate-500" />
                      <span>Email</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsEditingDetails(prev => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${isEditingDetails
                      ? "border-teal-500 bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300"
                      : isDarkMode
                        ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs"
                      }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEditingDetails ? "Editing" : "Edit"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteItem(selectedItem.id)}
                    className="p-2 rounded-xl border border-red-200/80 dark:border-red-900/60 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                    title="Delete lead from Marketing Stage"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedItemId(null);
                      setIsEditingDetails(false);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ml-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Middle Two-Column Split: Left = Lead Details, Right = Vertical Stage Tracker (+ Stage History after New Leads) */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-[310px_1fr] min-h-[360px] overflow-hidden">
                {/* Left Column: GENERAL INFORMATION */}
                <div
                  className={`p-5 overflow-y-auto flex flex-col gap-4 border-b md:border-b-0 md:border-r ${isDarkMode ? "border-slate-800" : "border-slate-200/80"
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      General Information
                    </h4>
                  </div>

                  {isEditingDetails ? (
                    <form onSubmit={handleSaveDetails} className="flex flex-col gap-3">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Email
                        </label>
                        <input
                          type="text"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          placeholder="name@company.com"
                          className={`w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                            ? "bg-slate-800 border-slate-700 text-slate-100"
                            : "bg-white border-slate-200 text-slate-800"
                            }`}
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Phone
                        </label>
                        <input
                          type="text"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          placeholder="Phone number"
                          className={`w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                            ? "bg-slate-800 border-slate-700 text-slate-100"
                            : "bg-white border-slate-200 text-slate-800"
                            }`}
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Company
                        </label>
                        <input
                          type="text"
                          value={editCompany}
                          onChange={(e) => setEditCompany(e.target.value)}
                          placeholder="Company name"
                          className={`w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                            ? "bg-slate-800 border-slate-700 text-slate-100"
                            : "bg-white border-slate-200 text-slate-800"
                            }`}
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Industry
                        </label>
                        <input
                          type="text"
                          value={editIndustry}
                          onChange={(e) => setEditIndustry(e.target.value)}
                          placeholder="e.g. Pharma"
                          className={`w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                            ? "bg-slate-800 border-slate-700 text-slate-100"
                            : "bg-white border-slate-200 text-slate-800"
                            }`}
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Callback Schedule
                        </label>
                        <input
                          type="text"
                          value={editCallbackAt}
                          onChange={(e) => setEditCallbackAt(e.target.value)}
                          placeholder="e.g. Tomorrow 3:00 PM"
                          className={`w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                            ? "bg-slate-800 border-slate-700 text-slate-100"
                            : "bg-white border-slate-200 text-slate-800"
                            }`}
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Pricing / Quote
                        </label>
                        <input
                          type="text"
                          value={editQuoteAmount}
                          onChange={(e) => setEditQuoteAmount(e.target.value)}
                          placeholder="e.g. ₹45,000 / mo"
                          className={`w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                            ? "bg-slate-800 border-slate-700 text-slate-100"
                            : "bg-white border-slate-200 text-slate-800"
                            }`}
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Description / Notes
                        </label>
                        <textarea
                          rows={3}
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          placeholder="Add call notes or pricing context..."
                          className={`w-full p-2.5 rounded-lg border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                            ? "bg-slate-800 border-slate-700 text-slate-100"
                            : "bg-white border-slate-200 text-slate-800"
                            }`}
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsEditingDetails(false)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#097391] hover:bg-[#075f78] text-white cursor-pointer flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col gap-4 text-xs">
                      <div className="flex items-start gap-2.5">
                        <Mail className="w-4 h-4 text-[#097391] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Email
                          </span>
                          <span className="text-slate-800 dark:text-slate-200 font-medium break-all">
                            {selectedItem.email || "Not provided"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Phone className="w-4 h-4 text-[#097391] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Phone
                          </span>
                          <span className="text-slate-800 dark:text-slate-200 font-medium">
                            {selectedItem.phone}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Building2 className="w-4 h-4 text-[#097391] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Company
                          </span>
                          <span className="text-slate-800 dark:text-slate-200 font-medium">
                            {selectedItem.companyName}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Tag className="w-4 h-4 text-[#097391] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Industry
                          </span>
                          <span className="text-slate-800 dark:text-slate-200 font-medium">
                            {selectedItem.industry || "General"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Tag className="w-4 h-4 text-[#097391] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Source
                          </span>
                          <span className="text-slate-800 dark:text-slate-200 font-medium">
                            {selectedItem.leadSource || "PiBi Prospect AI"}
                          </span>
                        </div>
                      </div>

                      {selectedItem.callbackAt && (
                        <div className="flex items-start gap-2.5">
                          <Clock className="w-4 h-4 text-[#097391] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                              Callback Schedule
                            </span>
                            <span className="text-slate-800 dark:text-slate-200 font-medium">
                              {selectedItem.callbackAt}
                            </span>
                          </div>
                        </div>
                      )}

                      {selectedItem.quoteAmount && (
                        <div className="flex items-start gap-2.5">
                          <DollarSign className="w-4 h-4 text-[#097391] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                              Pricing Quote
                            </span>
                            <span className="text-slate-800 dark:text-slate-200 font-medium">
                              {selectedItem.quoteAmount}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="pt-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Description
                        </span>
                        <div
                          className={`rounded-xl border p-2.5 text-xs ${isDarkMode
                            ? "bg-slate-800/50 border-slate-800 text-slate-300"
                            : "bg-slate-50 border-slate-200/80 text-slate-600"
                            }`}
                        >
                          {selectedItem.note || "No notes recorded. Click Edit to add callback schedule, quote, or notes."}
                        </div>
                      </div>

                      {matchedRawProspect && !matchedRawProspect.contact?.isUnlocked && onEnrich && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => onEnrich(matchedRawProspect.id)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100 cursor-pointer"
                          >
                            <Unlock className="w-3 h-3" />
                            <span>Unlock Contact</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Column: Vertical Lead Pipeline on New Leads | Stage History on Callback, Interest & Pricing */}
                <div className="p-6 overflow-y-auto flex flex-col">
                  {isNewLeadsStage ? (
                    <div className="flex flex-col flex-1">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-5">
                        Lead Pipeline
                      </h4>

                      <div className="flex-1 flex flex-col justify-between py-1">
                        {STAGES.map((s, idx) => {
                          const activeIndex = STAGES.findIndex(st => st.id === selectedItem.stage);
                          const active = selectedItem.stage === s.id;
                          const isCompleted = activeIndex > idx;
                          const isLast = idx === STAGES.length - 1;

                          return (
                            <div
                              key={s.id}
                              className={`relative flex items-stretch gap-3.5 ${
                                isLast ? "" : "flex-1"
                              }`}
                            >
                              {/* Vertical Step Indicator + Connector Line */}
                              <div className="flex flex-col items-center shrink-0 pt-2">
                                <span
                                  className={`w-8 h-8 rounded-full text-xs font-semibold flex items-center justify-center transition-all z-10 ${
                                    active
                                      ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-sm ring-4 ring-teal-500/15"
                                      : isCompleted
                                        ? "bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-300 dark:border-teal-700"
                                        : isDarkMode
                                          ? "bg-slate-800 text-slate-400 border border-slate-700"
                                          : "bg-slate-100 text-slate-500 border border-slate-200"
                                  }`}
                                >
                                  {isCompleted ? <Check className="w-4 h-4" /> : idx + 1}
                                </span>
                                {!isLast && (
                                  <div
                                    className={`w-0.5 flex-1 min-h-[20px] my-1.5 rounded-full ${
                                      isCompleted
                                        ? "bg-teal-400/70"
                                        : isDarkMode
                                          ? "bg-slate-800"
                                          : "bg-slate-200"
                                    }`}
                                  />
                                )}
                              </div>

                              {/* Stage Row Button (Stage name only, spacious) */}
                              <div className={`flex-1 ${isLast ? "" : "pb-4"}`}>
                                <button
                                  type="button"
                                  onClick={() => requestStageMove(selectedItem.id, s.id)}
                                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                                    active
                                      ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white border-transparent shadow-sm"
                                      : isDarkMode
                                        ? "bg-slate-800/60 border-slate-800 text-slate-200 hover:border-slate-600 hover:bg-slate-800"
                                        : "bg-white border-slate-200/90 text-slate-700 hover:border-teal-300 hover:bg-teal-50/30 shadow-2xs"
                                  }`}
                                >
                                  <span className="text-sm font-medium leading-tight truncate">
                                    {s.label}
                                  </span>

                                  {active ? (
                                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/20 text-white shrink-0">
                                      Current
                                    </span>
                                  ) : (
                                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col flex-1">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-4">
                        Stage History
                      </h4>

                      {stageHistory.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                          <Tag className="w-10 h-10 text-slate-200 dark:text-slate-700 mb-3" />
                          <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">
                            No stage history recorded yet.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {stageHistory.map((entry, idx) => {
                            const stageMeta = STAGES.find(s => s.id === entry.stage) || STAGES[0];
                            return (
                              <div
                                key={`${entry.at}_${idx}`}
                                className={`flex items-start gap-3 p-3 rounded-xl border ${isDarkMode
                                  ? "bg-slate-800/50 border-slate-800"
                                  : "bg-slate-50/80 border-slate-200/70"
                                  }`}
                              >
                                <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${stageMeta.dotColor}`} />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                      {stageMeta.label}
                                    </span>
                                    <span className="text-[11px] text-slate-400 shrink-0">
                                      {new Date(entry.at).toLocaleString()}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    {entry.note}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Horizontal Lead Pipeline Bar (Shown on Callback, Interest & Pricing) */}
              {!isNewLeadsStage && (
                <div
                  className={`px-6 py-3.5 border-t flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0 ${
                    isDarkMode
                      ? "bg-slate-900/90 border-slate-800"
                      : "bg-slate-50/70 border-slate-200/80"
                  }`}
                >
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                    Lead Pipeline:
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 flex-1">
                    {STAGES.map((s, idx) => {
                      const active = selectedItem.stage === s.id;
                      return (
                        <React.Fragment key={s.id}>
                          <button
                            type="button"
                            onClick={() => requestStageMove(selectedItem.id, s.id)}
                            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                              active
                                ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-sm"
                                : isDarkMode
                                  ? "bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-600"
                                  : "bg-white border border-slate-200/90 text-slate-600 hover:text-slate-900 hover:border-teal-300 shadow-2xs"
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-full text-[11px] font-semibold flex items-center justify-center ${
                                active
                                  ? "bg-white text-[#097391]"
                                  : isDarkMode
                                    ? "bg-slate-700 text-slate-300"
                                    : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <span>{s.label}</span>
                          </button>

                          {idx < STAGES.length - 1 && (
                            <ChevronRight className="w-3.5 h-3.5 text-teal-500/70 shrink-0" />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Stage Transition Description Modal */}
      {pendingMove && (() => {
        const movingItem = stageItems.find(i => i.id === pendingMove.itemId);
        const fromStage = STAGES.find(s => s.id === movingItem?.stage);
        const toStage = STAGES.find(s => s.id === pendingMove.targetStageId);
        if (!movingItem || !toStage) return null;

        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[70] flex items-center justify-center p-4 overflow-y-auto">
            <form
              onSubmit={handleConfirmStageMove}
              className={`rounded-2xl border max-w-md w-full shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150 ${isDarkMode
                ? "bg-slate-900 border-slate-800 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
                }`}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="font-bold text-base">Move to {toStage.label}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {movingItem.fullName} • {movingItem.companyName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingMove(null);
                    setMoveDescription("");
                  }}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 flex flex-col gap-4">
                <div className="flex items-center gap-2 text-xs">
                  {fromStage && (
                    <span className={`px-2.5 py-1 rounded-lg border font-semibold ${fromStage.badgeBg}`}>
                      {fromStage.label}
                    </span>
                  )}
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className={`px-2.5 py-1 rounded-lg border font-semibold ${toStage.badgeBg}`}>
                    {toStage.label}
                  </span>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">
                    Description *
                  </label>
                  <textarea
                    rows={4}
                    required
                    autoFocus
                    value={moveDescription}
                    onChange={(e) => setMoveDescription(e.target.value)}
                    placeholder={`Add a description before moving to ${toStage.label}...`}
                    className={`w-full p-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                      ? "bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
                      : "bg-white border-slate-200 text-slate-800 placeholder-slate-400"
                      }`}
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingMove(null);
                      setMoveDescription("");
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!moveDescription.trim()}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-[#097391] hover:bg-[#075f78] text-white shadow-xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <span>Move</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        );
      })()}

      {/* New Email Message Composer Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[60] flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSendEmail}
            className={`rounded-2xl border max-w-2xl w-full shadow-2xl overflow-hidden my-auto flex flex-col animate-in fade-in zoom-in-95 duration-150 ${isDarkMode
              ? "bg-slate-900 border-slate-800 text-slate-100"
              : "bg-white border-slate-200 text-slate-900"
              }`}
          >
            {/* Dark Header Bar */}
            <div className="bg-[#181e2a] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-teal-400" />
                <h3 className="font-bold text-sm">New Email Message</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEmailModal(false)}
                className="text-slate-400 hover:text-white transition-colors p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Gmail Connection Banner */}
            {!isGmailConnected ? (
              <div className="bg-[#fffbeb] border-b border-amber-200/80 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-amber-900">Gmail not connected</p>
                    <p className="text-[11px] text-amber-700">
                      Authorize Gmail to send emails from this CRM.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleConnectGmail}
                  className="inline-flex items-center gap-1.5 bg-[#e67e22] hover:bg-[#d35400] text-white text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-2xs transition-colors cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Connect Gmail</span>
                </button>
              </div>
            ) : (
              <div className="bg-emerald-50 dark:bg-emerald-950/50 border-b border-emerald-200 dark:border-emerald-800 px-5 py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>
                    Gmail connected{gmailEmail ? ` (${gmailEmail})` : ""} — ready to send
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleDisconnectGmail}
                  className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  Disconnect
                </button>
              </div>
            )}

            {/* Error / Setup Notice */}
            {emailError && (
              <div className="bg-red-50 dark:bg-red-950/40 border-b border-red-200 dark:border-red-900 px-5 py-2.5 text-xs text-red-700 dark:text-red-300 flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                  <div className="space-y-1">
                    <p className="font-medium leading-relaxed">{emailError}</p>
                    {!isGmailConfigured && gmailRedirectUri && (
                      <p className="text-[11px] text-red-600 dark:text-red-400 font-mono">
                        Redirect URI: {gmailRedirectUri}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEmailError(null)}
                  className="text-red-400 hover:text-red-600 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* To & Subject Fields */}
            <div className="px-5 py-3 space-y-2.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <label className="text-xs font-medium text-slate-500 w-14 shrink-0">To</label>
                <input
                  type="email"
                  required
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="recipient@company.com"
                  className={`flex-1 h-9 px-3 rounded-lg border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="text-xs font-medium text-slate-500 w-14 shrink-0">Subject</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Email subject..."
                  className={`flex-1 h-9 px-3 rounded-lg border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
                    : "bg-white border-slate-200 text-slate-800 placeholder-slate-400"
                    }`}
                />
              </div>
            </div>

            {/* Message Body */}
            <div className="p-5 flex-1 flex flex-col gap-2">
              <textarea
                rows={9}
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="Write your message here..."
                className={`w-full resize-none focus:outline-none bg-transparent text-sm ${emailStyles.bold ? "font-bold" : "font-normal"
                  } ${emailStyles.italic ? "italic" : ""
                  } ${emailStyles.underline ? "underline" : ""} ${isDarkMode ? "text-slate-100 placeholder-slate-500" : "text-slate-800 placeholder-slate-400"
                  }`}
              />
              {attachedFileName && (
                <div className="inline-flex items-center gap-2 self-start px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  <Paperclip className="w-3 h-3" />
                  <span>{attachedFileName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachedFileName("");
                      setEmailAttachmentData(null);
                    }}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Formatting & Send Toolbar */}
            <div
              className={`px-5 py-3 border-t flex items-center gap-2.5 ${isDarkMode
                ? "bg-slate-900 border-slate-800"
                : "bg-slate-50/70 border-slate-200/80"
                }`}
            >
              <button
                type="submit"
                disabled={emailSending || !emailTo.trim() || !isGmailConnected}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold text-white transition-all cursor-pointer flex items-center gap-1.5 ${isGmailConnected
                  ? "bg-blue-600 hover:bg-blue-700 shadow-2xs"
                  : "bg-blue-400"
                  } disabled:opacity-50`}
              >
                {emailSending && <RefreshCw className="w-3 h-3 animate-spin" />}
                <span>{emailSending ? "Sending..." : "Send"}</span>
              </button>

              <div className="flex items-center gap-1 ml-1">
                <button
                  type="button"
                  onClick={() => setEmailStyles(s => ({ ...s, bold: !s.bold }))}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${emailStyles.bold
                    ? "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                    }`}
                  title="Bold"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEmailStyles(s => ({ ...s, italic: !s.italic }))}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${emailStyles.italic
                    ? "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                    }`}
                  title="Italic"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEmailStyles(s => ({ ...s, underline: !s.underline }))}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${emailStyles.underline
                    ? "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                    }`}
                  title="Underline"
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <label
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Attach file"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setAttachedFileName(f.name);
                      const reader = new FileReader();
                      reader.onload = () => {
                        const result = typeof reader.result === "string" ? reader.result : "";
                        const base64 = result.includes(",") ? result.split(",")[1] : result;
                        setEmailAttachmentData({
                          name: f.name,
                          type: f.type || "application/octet-stream",
                          base64
                        });
                      };
                      reader.readAsDataURL(f);
                    }}
                  />
                </label>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Add Lead to Marketing Stage Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className={`rounded-2xl border max-w-md w-full shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150 ${isDarkMode
              ? "bg-slate-900 border-slate-800 text-slate-100"
              : "bg-white border-slate-200 text-slate-900"
              }`}
          >
            <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#097391]" />
                <h3 className="font-bold text-base">Add Lead to Marketing Stage</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddLead} className="p-5 flex flex-col gap-3.5">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={newLeadForm.fullName}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, fullName: e.target.value })}
                  placeholder="e.g. Rajesh Menon"
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={newLeadForm.companyName}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, companyName: e.target.value })}
                  placeholder="e.g. Veda Exports"
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    placeholder="9399085574"
                    className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                      ? "bg-slate-800 border-slate-700 text-slate-100"
                      : "bg-white border-slate-200 text-slate-800"
                      }`}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                    Initial Stage
                  </label>
                  <select
                    value={newLeadForm.stage}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, stage: e.target.value })}
                    className={`w-full h-9 px-3 rounded-xl border text-xs font-semibold focus:outline-none focus:border-teal-500 ${isDarkMode
                      ? "bg-slate-800 border-slate-700 text-slate-100"
                      : "bg-white border-slate-200 text-slate-800"
                      }`}
                  >
                    <option value="new_leads">New Leads</option>
                    <option value="callback">Callback</option>
                    <option value="interest">Interest</option>
                    <option value="pricing">Pricing</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={newLeadForm.note}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, note: e.target.value })}
                  placeholder="Initial call or pricing context..."
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#097391] hover:bg-[#075f78] text-white cursor-pointer"
                >
                  Add Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
