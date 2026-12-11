"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  PhoneCall,
  Sparkles,
  DollarSign,
  Building2,
  Phone,
  Mail,
  ChevronRight,
  Search,
  Plus,
  X,
  Check,
  ArrowRight,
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
  Paperclip,
  ArrowUpRight,
  ArrowDownLeft,
  Bell,
  UserMinus,
  Send,
  MessageSquare,
  History
} from "lucide-react";

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

function getNoReply24hInfo(item, nowTs) {
  if (!item || item.stage !== "callback" || !nowTs) return null;
  const activities = [...(item.emailActivities || [])].sort(
    (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
  );
  const latestSent = activities.find((e) => (e.direction || "sent") !== "received");
  if (!latestSent || !latestSent.sentAt) return null;

  const latestSentTs = new Date(latestSent.sentAt).getTime();
  if (!Number.isFinite(latestSentTs)) return null;

  const hasReplyAfter = activities.some(
    (e) => e.direction === "received" && new Date(e.sentAt).getTime() >= latestSentTs
  );
  if (hasReplyAfter) return null;

  const elapsedMs = nowTs - latestSentTs;
  if (elapsedMs < TWENTY_FOUR_HOURS_MS) return null;

  return {
    latestSent,
    hoursElapsed: Math.floor(elapsedMs / (60 * 60 * 1000))
  };
}

const MARKETING_STAGES = [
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

const SALES_STAGES = [
  {
    id: "sales_new_leads",
    label: "New Leads",
    dotColor: "bg-teal-500",
    badgeBg: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800",
    ringColor: "ring-teal-500/40 border-teal-400 bg-teal-50/30 dark:bg-teal-950/20",
    icon: Users,
    description: "Freshly pushed & incoming sales leads"
  },
  {
    id: "sales_follow_ups",
    label: "Follow Ups",
    dotColor: "bg-blue-500",
    badgeBg: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    ringColor: "ring-blue-500/40 border-blue-400 bg-blue-50/30 dark:bg-blue-950/20",
    icon: PhoneCall,
    description: "Active follow-up outreach & mail"
  },
  {
    id: "sales_warm_up",
    label: "Warm Up",
    dotColor: "bg-amber-400",
    badgeBg: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    ringColor: "ring-amber-400/40 border-amber-400 bg-amber-50/30 dark:bg-amber-950/20",
    icon: Sparkles,
    description: "Relationship warm-up & engagement"
  },
  {
    id: "sales_conversion",
    label: "Conversion",
    dotColor: "bg-violet-500",
    badgeBg: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800",
    ringColor: "ring-violet-500/40 border-violet-400 bg-violet-50/30 dark:bg-violet-950/20",
    icon: DollarSign,
    description: "Closing & deal conversion"
  }
];

export default function MarketingStageBoard({
  prospects = [],
  isDarkMode = false,
  onEnrich,
  boardType = "marketing",
  onOpenDeals,
  readOnly = false
}) {
  const isSalesBoard = boardType === "sales";
  const STAGES = isSalesBoard ? SALES_STAGES : MARKETING_STAGES;
  const firstStageId = STAGES[0].id;
  const [dbItems, setDbItems] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [draggedItemId, setDraggedItemId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  // Selected card detail modal & dedicated Edit Lead modal
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: "",
    title: "",
    email: "",
    phone: "",
    companyName: "",
    industry: "",
    leadSource: "",
    callbackAt: "",
    quoteAmount: "",
    note: ""
  });

  // Email Composer Modal State
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [emailSending, setEmailSending] = useState(false);
  const [emailError, setEmailError] = useState(null);
  const [emailStyles, setEmailStyles] = useState({ bold: false, italic: false, underline: false });
  const [attachedFileName, setAttachedFileName] = useState("");
  const [emailAttachmentData, setEmailAttachmentData] = useState(null);
  const [syncingReplies, setSyncingReplies] = useState(false);
  const [replySyncStatus, setReplySyncStatus] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState(null);
  const [nowTs, setNowTs] = useState(0);
  const [isResendEmail, setIsResendEmail] = useState(false);
  const [removingMember, setRemovingMember] = useState(false);
  const [processingOutcome, setProcessingOutcome] = useState(false);
  const [outcomePopup, setOutcomePopup] = useState(null); // { type: "won" | "lost", leadName, companyName, quoteAmount }

  const handlePushToDeals = async (item) => {
    if (!item || processingOutcome) return;
    setProcessingOutcome(true);
    try {
      const res = await fetch(`/api/v1/marketing-stages/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "move_stage",
          stage: "deals_won",
          note: "Won & Closed — Pushed to Deals"
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDbItems((prev) => prev.filter((x) => x.id !== item.id));
        setSelectedItemId(null);
        setShowEditModal(false);
        setShowNotifications(false);
        setOutcomePopup({
          type: "won",
          leadName: item.fullName,
          companyName: item.companyName,
          quoteAmount: item.quoteAmount || ""
        });
      }
    } catch (err) {
      console.error("Failed to push lead to Deals:", err);
    } finally {
      setProcessingOutcome(false);
    }
  };

  const handleCloseAsLost = async (item) => {
    if (!item || processingOutcome) return;
    setProcessingOutcome(true);
    try {
      const res = await fetch(`/api/v1/marketing-stages/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "move_stage",
          stage: "sales_lost",
          note: "Lost & Closed — Removed from Conversion"
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDbItems((prev) => prev.filter((x) => x.id !== item.id));
        setSelectedItemId(null);
        setShowEditModal(false);
        setShowNotifications(false);
        setOutcomePopup({
          type: "lost",
          leadName: item.fullName,
          companyName: item.companyName
        });
      }
    } catch (err) {
      console.error("Failed to close lead as Lost:", err);
    } finally {
      setProcessingOutcome(false);
    }
  };

  // Warm Up Stage Deal Chatbot (Ollama)
  const [warmUpRightMode, setWarmUpRightMode] = useState("history"); // "history" | "chat"
  const [dealChatsByLeadId, setDealChatsByLeadId] = useState({});
  const [dealChatInput, setDealChatInput] = useState("");
  const [dealChatSending, setDealChatSending] = useState(false);
  const [dealChatError, setDealChatError] = useState(null);
  const [ollamaStatus, setOllamaStatus] = useState({
    checked: false,
    connected: false,
    models: [],
    selectedModel: "llama3.2"
  });

  const loadOllamaModels = async () => {
    try {
      const res = await fetch("/api/v1/sales/chat", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setOllamaStatus((prev) => ({
          checked: true,
          connected: Boolean(data.connected),
          models: Array.isArray(data.models) ? data.models : [],
          selectedModel:
            prev.selectedModel && data.models?.includes(prev.selectedModel)
              ? prev.selectedModel
              : data.defaultModel || prev.selectedModel || "llama3.2"
        }));
      }
    } catch {
      setOllamaStatus((prev) => ({ ...prev, checked: true, connected: false }));
    }
  };

  const handleSendDealChat = async (customText = null, leadOverride = null) => {
    const activeLead = leadOverride || selectedItem;
    if (!activeLead || dealChatSending) return;

    const text = String(customText !== null ? customText : dealChatInput).trim();
    if (!text) return;

    const leadId = activeLead.id;
    const prevMessages = dealChatsByLeadId[leadId] || [];
    const nextMessages = [
      ...prevMessages,
      { id: `u_${prevMessages.length + 1}`, role: "user", content: text }
    ];

    setDealChatsByLeadId((prev) => ({ ...prev, [leadId]: nextMessages }));
    if (customText === null) setDealChatInput("");
    setDealChatError(null);
    setDealChatSending(true);

    try {
      const res = await fetch("/api/v1/sales/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: ollamaStatus.selectedModel,
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          lead: {
            fullName: activeLead.fullName,
            title: activeLead.title,
            companyName: activeLead.companyName,
            industry: activeLead.industry,
            icpScore: activeLead.icpScore,
            leadSource: activeLead.leadSource,
            quoteAmount: activeLead.quoteAmount,
            note: activeLead.note,
            stage: activeLead.stage,
            history: activeLead.history,
            emailActivities: activeLead.emailActivities
          }
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setDealChatError(data.error || "Failed to get response from Ollama.");
        return;
      }

      setDealChatsByLeadId((prev) => ({
        ...prev,
        [leadId]: [
          ...(prev[leadId] || nextMessages),
          {
            id: `a_${Date.now()}`,
            role: "assistant",
            content: data.reply,
            model: data.model
          }
        ]
      }));
      setOllamaStatus((prev) => ({
        ...prev,
        checked: true,
        connected: !data.fallback
      }));
    } catch (err) {
      setDealChatError(err?.message || "Network error while talking to Ollama.");
    } finally {
      setDealChatSending(false);
    }
  };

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
    stage: firstStageId,
    note: ""
  });

  const reloadStageItems = async () => {
    try {
      const res = await fetch(`/api/v1/marketing-stages?board=${boardType}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.leads)) {
        setDbItems(data.leads);
      }
    } catch (err) {
      console.error("Failed to fetch stage leads:", err);
    } finally {
      setLoadingLeads(false);
    }
  };

  const handleSyncCallbackReplies = async (leadId, { silent = false } = {}) => {
    if (!leadId) return;
    setSyncingReplies(true);
    if (!silent) {
      setReplySyncStatus(null);
    }
    try {
      const res = await fetch("/api/v1/email/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId })
      });
      const data = await res.json();
      if (data.lead) {
        setDbItems(prev => prev.map(item => (item.id === leadId ? data.lead : item)));
      }
      if (data.newRepliesCount > 0) {
        setReplySyncStatus({
          type: "success",
          text: `${data.newRepliesCount} new email ${data.newRepliesCount === 1 ? "reply" : "replies"} synced`
        });
      } else if (!silent) {
        if (!data.success && data.error) {
          setReplySyncStatus({ type: "error", text: data.error });
        } else if (data.skipped && data.reason) {
          setReplySyncStatus({ type: "info", text: data.reason });
        } else {
          setReplySyncStatus({ type: "info", text: "Inbox checked — no new replies yet." });
        }
      }
    } catch (err) {
      if (!silent) {
        setReplySyncStatus({ type: "error", text: err.message || "Failed to sync email replies." });
      }
    } finally {
      setSyncingReplies(false);
    }
  };

  const handleMarkReplyRead = async (leadId, emailLogId = null) => {
    if (!leadId) return;
    try {
      const res = await fetch("/api/v1/email/sync", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, emailLogId })
      });
      const data = await res.json();
      if (data.success && data.lead) {
        setDbItems(prev => prev.map(item => (item.id === leadId ? data.lead : item)));
      }
    } catch (err) {
      console.error("Failed to mark email notifications read:", err);
    }
  };

  const openCallbackLeadId = useMemo(() => {
    if (!selectedItemId) return null;
    const item = dbItems.find((i) => i.id === selectedItemId);
    return item?.stage === "callback" ? item.id : null;
  }, [dbItems, selectedItemId]);

  useEffect(() => {
    if (!openCallbackLeadId) return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch("/api/v1/email/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ leadId: openCallbackLeadId })
        });
        const data = await res.json();
        if (data.lead) {
          setDbItems((prev) =>
            prev.map((item) => (item.id === openCallbackLeadId ? data.lead : item))
          );
        }
      } catch (_) { }
    }, 25000);
    return () => clearInterval(timer);
  }, [openCallbackLeadId]);

  // Load persisted stage leads from PostgreSQL via API
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/v1/marketing-stages?board=${boardType}`, { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.leads)) {
          setDbItems(data.leads);
        }
      } catch (err) {
        console.error("Failed to load stage leads:", err);
      } finally {
        if (!cancelled) {
          setLoadingLeads(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [prospects, boardType, firstStageId]);

  // Keep a lightweight clock tick for 24-hour Callback no-reply notifications
  useEffect(() => {
    const initTimer = Promise.resolve().then(() => setNowTs(Date.now()));
    void initTimer;
    const interval = setInterval(() => {
      setNowTs(Date.now());
    }, 60000);
    return () => clearInterval(interval);
  }, [selectedItemId, showNotifications]);

  // Overlay live prospect contact unlock status if enriched in parent view (without overwriting edited DB fields)
  const stageItems = useMemo(() => {
    if (!prospects || prospects.length === 0) return dbItems;
    return dbItems.map((item) => {
      const lookupId = item.prospectId || item.id;
      const match = prospects.find((p) => p.id === lookupId);
      if (!match) return item;
      if (!item.isUnlocked && match.contact?.isUnlocked) {
        return {
          ...item,
          phone: match.contact?.phone || item.phone,
          email: match.contact?.workEmail || item.email,
          isUnlocked: true
        };
      }
      return item;
    });
  }, [dbItems, prospects]);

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

  const handleConfirmStageMove = async (e) => {
    e?.preventDefault();
    if (!pendingMove) return;
    const desc = moveDescription.trim();
    if (!desc) return;

    const { itemId, targetStageId } = pendingMove;
    try {
      const res = await fetch(`/api/v1/marketing-stages/${encodeURIComponent(itemId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "move_stage",
          stage: targetStageId,
          description: desc
        })
      });
      const data = await res.json();
      if (data.success && data.lead) {
        setDbItems(prev => prev.map(item => (item.id === itemId ? data.lead : item)));
        if (selectedItemId === itemId) {
          setSelectedItemId(null);
          setShowEditModal(false);
          setShowNotifications(false);
          setSelectedActivity(null);
        }
      }
    } catch (err) {
      console.error("Failed to move lead stage:", err);
    } finally {
      setPendingMove(null);
      setMoveDescription("");
    }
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
    setShowEditModal(false);
    setReplySyncStatus(null);
    setSelectedActivity(null);
    setShowNotifications(false);
    setWarmUpRightMode("history");
    setDealChatError(null);
    const hasSentOrValidEmail =
      (item.email && item.email.includes("@") && !item.email.includes("***")) ||
      (item.emailActivities || []).length > 0;
    if (item.stage === "callback" && hasSentOrValidEmail) {
      handleSyncCallbackReplies(item.id, { silent: true });
    }
  };

  const handleOpenEditModal = (item) => {
    if (!item) return;
    setEditError(null);
    setEditForm({
      fullName: item.fullName || "",
      title: item.title || "",
      email: item.email || "",
      phone: item.phone || "",
      companyName: item.companyName || "",
      industry: item.industry || "",
      leadSource: item.leadSource || "PiBi Prospect AI",
      callbackAt: item.callbackAt || "",
      quoteAmount: item.quoteAmount || "",
      note: item.note || ""
    });
    setShowEditModal(true);
  };

  const handleSaveDetails = async (e) => {
    e?.preventDefault();
    if (!selectedItemId || savingEdit) return;
    setEditError(null);
    setSavingEdit(true);

    try {
      const res = await fetch(`/api/v1/marketing-stages/${encodeURIComponent(selectedItemId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "edit",
          fullName: editForm.fullName.trim(),
          title: editForm.title.trim(),
          email: editForm.email.trim(),
          phone: editForm.phone.trim(),
          companyName: editForm.companyName.trim(),
          industry: editForm.industry.trim(),
          leadSource: editForm.leadSource.trim(),
          callbackAt: editForm.callbackAt.trim(),
          quoteAmount: editForm.quoteAmount.trim(),
          note: editForm.note.trim()
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.lead) {
        setEditError(data.error || "Failed to save lead details.");
        return;
      }
      setDbItems(prev => prev.map(item => (item.id === selectedItemId ? data.lead : item)));
      setShowEditModal(false);
    } catch (err) {
      console.error("Failed to save lead details:", err);
      setEditError(err.message || "Network error while saving lead details.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!itemId || removingMember) return;
    setRemovingMember(true);
    try {
      const res = await fetch(`/api/v1/marketing-stages/${encodeURIComponent(itemId)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        setDbItems(prev => prev.filter(item => item.id !== itemId));
      }
    } catch (err) {
      console.error("Failed to delete lead:", err);
    } finally {
      setRemovingMember(false);
    }
    setShowNotifications(false);
    setSelectedActivity(null);
    setSelectedItemId(null);
    setShowEditModal(false);
  };

  const buildDefaultEmailTemplate = (item) => {
    const name = item?.fullName || "there";
    const company = item?.companyName || "your team";

    if (item?.stage === "pricing" || item?.stage === "sales_conversion") {
      return {
        subject: `Pricing & next steps for ${company}`,
        body: `Hi ${name},\n\nThank you for your interest! As discussed, I'm sharing our pricing overview and next steps tailored for ${company}.\n\nPlease let me know if you'd like to review the plan options together on a quick call.\n\nBest regards,\nProspect AI Team`
      };
    }

    if (item?.stage === "interest" || item?.stage === "sales_warm_up") {
      return {
        subject: `Following up on our discussion — ${company}`,
        body: `Hi ${name},\n\nGreat speaking with you! I wanted to share a quick follow-up for ${company} and see if you have any questions about how our platform can help your team.\n\nWould you be available for a 15-minute walkthrough this week?\n\nBest regards,\nProspect AI Team`
      };
    }

    if (item?.stage === "sales_new_leads") {
      return {
        subject: `Quick introduction for ${company}`,
        body: `Hi ${name},\n\nI noticed ${company} and wanted to reach out briefly about how our platform helps teams automate prospecting and revenue follow-ups.\n\nWould you be open to a quick 10-minute chat this week?\n\nBest regards,\nProspect AI Team`
      };
    }

    return {
      subject: `Quick follow-up — ${company}`,
      body: `Hi ${name},\n\nHope you're doing well! I'm reaching out to follow up with ${company} regarding our solution and see when would be a good time for a quick call.\n\nLooking forward to connecting with you.\n\nBest regards,\nProspect AI Team`
    };
  };

  const handleOpenEmailModal = (item) => {
    const template = buildDefaultEmailTemplate(item);
    setIsResendEmail(false);
    setEmailTo(item?.email || "");
    setEmailSubject(template.subject);
    setEmailBody(template.body);
    setAttachedFileName("");
    setEmailAttachmentData(null);
    setEmailError(null);
    setShowEmailModal(true);
  };

  const handleResendEmailModal = (item, lastSentEmail) => {
    const template = buildDefaultEmailTemplate(item);
    setIsResendEmail(true);
    setEmailTo(lastSentEmail?.toEmail || item?.email || "");
    setEmailSubject(lastSentEmail?.subject || template.subject);
    setEmailBody(lastSentEmail?.body || template.body);
    setAttachedFileName("");
    setEmailAttachmentData(null);
    setEmailError(null);
    setShowNotifications(false);
    setShowEmailModal(true);
  };

  const handleSendEmail = async (e) => {
    e?.preventDefault();
    if (!selectedItemId || !emailTo.trim()) return;
    setEmailError(null);

    if (emailTo.includes("***")) {
      setEmailError("This contact email is masked. Click 'Unlock Contact' first or type a valid email address.");
      return;
    }

    setEmailSending(true);
    try {
      const res = await fetch("/api/v1/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: emailTo.trim(),
          subject: emailSubject.trim(),
          body: emailBody,
          styles: emailStyles,
          attachment: emailAttachmentData,
          leadId: selectedItemId
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setEmailError(data.error || "Failed to send email via SMTP.");
        return;
      }

      await reloadStageItems();
      setIsResendEmail(false);
      setShowEmailModal(false);
    } catch (err) {
      setEmailError(err.message || "Network error while sending email.");
    } finally {
      setEmailSending(false);
    }
  };

  const handleAddLead = async (e) => {
    e?.preventDefault();
    if (!newLeadForm.fullName.trim() || !newLeadForm.companyName.trim()) return;

    try {
      const res = await fetch("/api/v1/marketing-stages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          board: boardType,
          fullName: newLeadForm.fullName.trim(),
          companyName: newLeadForm.companyName.trim(),
          phone: newLeadForm.phone.trim(),
          email: newLeadForm.email.trim(),
          title: newLeadForm.title.trim() || "Prospect Lead",
          stage: newLeadForm.stage || firstStageId,
          note: newLeadForm.note.trim()
        })
      });
      const data = await res.json();
      if (data.success && data.lead) {
        setDbItems(prev => [data.lead, ...prev]);
        setNewLeadForm({
          fullName: "",
          companyName: "",
          phone: "",
          email: "",
          title: "",
          stage: firstStageId,
          note: ""
        });
        setShowAddModal(false);
      }
    } catch (err) {
      console.error("Failed to create lead:", err);
    }
  };

  const handleResetFromProspects = () => {
    setLoadingLeads(true);
    reloadStageItems();
  };

  const selectedItem = stageItems.find(i => i.id === selectedItemId) || null;
  const matchedRawProspect = selectedItem
    ? prospects.find(p => p.id === (selectedItem.prospectId || selectedItem.id))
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
          {readOnly ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 text-xs font-semibold">
              View Only (Admin)
            </span>
          ) : (
            <>
              <button
                type="button"
                onClick={handleResetFromProspects}
                className={`h-9 inline-flex items-center gap-1.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${isDarkMode
                  ? "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                title="Reload initial prospects into stages"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-teal-600 ${loadingLeads ? "animate-spin" : ""}`} />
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
            </>
          )}
        </div>
      </div>

      {/* 4-Stage Kanban Board (New Leads | Callback | Interest | Pricing) */}
      <div className="grid gap-4 items-start grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => {
          const items = filteredItems.filter(item => item.stage === stage.id);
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
              {/* Column Header */}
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

                <span
                  className={`text-xs font-bold min-w-[24px] text-center px-2 py-0.5 rounded-full border shrink-0 ${isDarkMode
                    ? "bg-slate-800 text-slate-300 border-slate-700"
                    : "bg-slate-100 text-slate-600 border-slate-200/80"
                    }`}
                >
                  {items.length}
                </span>
              </div>

              {/* Column Body */}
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
                    const isDragging = draggedItemId === item.id;
                    const card24hAlert = getNoReply24hInfo(item, nowTs);

                    return (
                      <div
                        key={item.id}
                        draggable={!readOnly}
                        onDragStart={readOnly ? undefined : (e) => handleDragStart(e, item.id)}
                        onDragEnd={readOnly ? undefined : handleDragEnd}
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
                          <div className="flex items-center gap-1.5 shrink-0">
                            {card24hAlert && (
                              <span
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800"
                                title="No email reply after 24 hours"
                              >
                                <Clock className="w-2.5 h-2.5" />
                                24h+
                              </span>
                            )}
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${stage.dotColor}`}
                              title={stage.label}
                            />
                          </div>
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

                        {/* Quick Stage Pills */}
                        <div
                          className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/70 flex items-center flex-wrap gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {STAGES.map(s => {
                            const isCurrent = s.id === item.stage;
                            return (
                              <button
                                key={s.id}
                                type="button"
                                disabled={readOnly}
                                onClick={() => !readOnly && requestStageMove(item.id, s.id)}
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border transition-all whitespace-nowrap ${readOnly ? "cursor-default" : "cursor-pointer"} ${isCurrent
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
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Lead Stage Detail Modal (Two-column layout with General Information, Stage History & Bottom Pipeline) */}
      {selectedItem && (() => {
        const currentStageObj = STAGES.find(s => s.id === selectedItem.stage) || STAGES[0];
        const currentStageIdx = STAGES.findIndex(s => s.id === selectedItem.stage);
        const nextStage =
          currentStageIdx >= 0 && currentStageIdx < STAGES.length - 1
            ? STAGES[currentStageIdx + 1]
            : null;
        const stageHistory = selectedItem.history || [];
        const isNewLeadsStage =
          selectedItem.stage === "new_leads" || selectedItem.stage === "sales_new_leads";
        const isCallbackStage = selectedItem.stage === "callback";
        const callbackEmailActivities = isCallbackStage ? (selectedItem.emailActivities || []) : [];
        const sentEmailCount = callbackEmailActivities.filter(e => e.direction !== "received").length;
        const receivedEmailCount = callbackEmailActivities.filter(e => e.direction === "received").length;
        const receivedEmailReplies = callbackEmailActivities.filter(e => e.direction === "received");
        const unreadReplyCount = receivedEmailReplies.filter(e => !e.isRead).length;
        const noReply24hInfo = isCallbackStage ? getNoReply24hInfo(selectedItem, nowTs) : null;
        const totalNotifCount = unreadReplyCount + (noReply24hInfo ? 1 : 0);

        const callbackTimeline = isCallbackStage
          ? (() => {
            const emailEvents = callbackEmailActivities
              .map((e) => ({
                kind: "email",
                emailId: e.id,
                key: `email_${e.id}`,
                direction: e.direction || "sent",
                at: e.sentAt,
                subject: e.subject || "(No Subject)",
                body: e.body || "",
                fromEmail: e.fromEmail || "",
                toEmail: e.toEmail || "",
                isRead: Boolean(e.isRead)
              }))
              .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

            if (emailEvents.length > 0 && emailEvents[0].direction !== "received") {
              return [
                {
                  kind: "waiting",
                  key: `waiting_${emailEvents[0].emailId || emailEvents[0].at}`,
                  at: emailEvents[0].at,
                  toEmail: emailEvents[0].toEmail || selectedItem.email || "Lead",
                  subject: emailEvents[0].subject
                },
                ...emailEvents
              ];
            }

            return emailEvents;
          })()
          : [];

        const nonEmailStageHistory = stageHistory.filter((entry) => {
          const noteLower = (entry.note || "").toLowerCase();
          return !noteLower.startsWith("sent email:") && !noteLower.startsWith("email received:");
        });

        const displayedTimeline = isCallbackStage
          ? callbackTimeline
          : nonEmailStageHistory.map((entry, idx) => ({
            kind: "stage",
            key: `stage_${entry.id || entry.at}_${idx}`,
            stage: entry.stage,
            at: entry.at,
            note: entry.note
          }));

        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div
              className={`rounded-2xl border w-full max-h-[88vh] shadow-2xl overflow-hidden my-auto flex flex-col animate-in fade-in zoom-in-95 duration-150 ${isNewLeadsStage ? "max-w-md" : "max-w-4xl"
                } ${isDarkMode
                  ? "bg-slate-900 border-slate-800 text-slate-100"
                  : "bg-white border-slate-200 text-slate-900"
                }`}
            >
              {/* Top Header */}
              <div className="relative z-20 flex items-center justify-between px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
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

                {/* Top Right Actions: Notification Bell (Callback), Email (hidden on New Leads), Edit, Delete, Close */}
                <div className="flex items-center gap-2 shrink-0">
                  {isCallbackStage && (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          const nextOpen = !showNotifications;
                          setShowNotifications(nextOpen);
                          if (nextOpen) {
                            handleSyncCallbackReplies(selectedItem.id, { silent: true });
                          }
                        }}
                        className={`relative p-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${showNotifications
                          ? "border-[#097391] bg-teal-50 text-[#097391] dark:border-teal-600 dark:bg-teal-950/60 dark:text-teal-300"
                          : isDarkMode
                            ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs"
                          }`}
                        title="Email Reply & 24h Follow-up Notifications"
                      >
                        <Bell
                          className={`w-4 h-4 ${noReply24hInfo
                            ? "text-amber-500"
                            : unreadReplyCount > 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-slate-500 dark:text-slate-400"
                            }`}
                        />
                        {totalNotifCount > 0 ? (
                          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                            {totalNotifCount}
                          </span>
                        ) : receivedEmailReplies.length > 0 ? (
                          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500" />
                        ) : null}
                      </button>

                      {/* Email Reply & 24h No-Reply Notifications Popover */}
                      {showNotifications && (
                        <div
                          className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border shadow-2xl overflow-hidden z-30 animate-in fade-in zoom-in-95 duration-150 ${isDarkMode
                            ? "bg-slate-900 border-slate-700 text-slate-100"
                            : "bg-white border-slate-200 text-slate-900"
                            }`}
                        >
                          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Bell className="w-3.5 h-3.5 text-[#097391]" />
                              <span className="text-xs font-bold">
                                Notifications
                              </span>
                              {totalNotifCount > 0 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[10px] font-bold">
                                  {totalNotifCount} new
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {unreadReplyCount > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkReplyRead(selectedItem.id)}
                                  className="text-[11px] font-semibold text-[#097391] dark:text-teal-400 hover:underline px-1.5 py-0.5 cursor-pointer"
                                >
                                  Mark all read
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={syncingReplies}
                                onClick={() => handleSyncCallbackReplies(selectedItem.id)}
                                className="p-1 rounded-lg text-slate-400 hover:text-[#097391] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                title="Refresh replies"
                              >
                                <RefreshCw className={`w-3.5 h-3.5 ${syncingReplies ? "animate-spin" : ""}`} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setShowNotifications(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                            {noReply24hInfo && (
                              <div
                                className={`p-4 ${isDarkMode
                                  ? "bg-amber-950/25"
                                  : "bg-amber-50/60"
                                  }`}
                              >
                                <div className="flex items-start gap-2.5">
                                  <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
                                    <Clock className="w-3.5 h-3.5" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                        No Reply in 24 Hours
                                      </span>
                                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/70 text-amber-700 dark:text-amber-300 shrink-0">
                                        {noReply24hInfo.hoursElapsed}h ago
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                                      No reply received for &ldquo;{noReply24hInfo.latestSent.subject}&rdquo; sent to{" "}
                                      <span className="font-semibold">
                                        {noReply24hInfo.latestSent.toEmail || selectedItem.email || "lead"}
                                      </span>.
                                    </p>

                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleResendEmailModal(selectedItem, noReply24hInfo.latestSent)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#097391] hover:bg-[#075f78] text-white text-[11px] font-bold shadow-2xs transition-colors cursor-pointer"
                                      >
                                        <Mail className="w-3 h-3" />
                                        <span>Resend Email</span>
                                      </button>

                                      <button
                                        type="button"
                                        disabled={removingMember}
                                        onClick={() => handleDeleteItem(selectedItem.id)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 hover:bg-red-100 dark:bg-red-950/50 dark:hover:bg-red-950/80 text-red-600 dark:text-red-300 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                                      >
                                        <UserMinus className="w-3 h-3" />
                                        <span>{removingMember ? "Removing..." : "Remove Member"}</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {!noReply24hInfo && receivedEmailReplies.length === 0 ? (
                              <div className="px-4 py-8 text-center">
                                <Mail className="w-8 h-8 text-slate-200 dark:text-slate-700 mx-auto mb-2" />
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                  No replies received yet
                                </p>
                                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                                  Replies or 24-hour no-reply follow-up alerts will appear here.
                                </p>
                                <button
                                  type="button"
                                  disabled={syncingReplies}
                                  onClick={() => handleSyncCallbackReplies(selectedItem.id)}
                                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-[#097391] dark:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  <RefreshCw className={`w-3 h-3 ${syncingReplies ? "animate-spin" : ""}`} />
                                  <span>{syncingReplies ? "Checking inbox..." : "Check for replies"}</span>
                                </button>
                              </div>
                            ) : (
                              receivedEmailReplies.map((reply) => (
                                <button
                                  key={`notif_${reply.id}`}
                                  type="button"
                                  onClick={() => {
                                    if (!reply.isRead) {
                                      handleMarkReplyRead(selectedItem.id, reply.id);
                                    }
                                    setShowNotifications(false);
                                    setSelectedActivity({
                                      kind: "email",
                                      emailId: reply.id,
                                      key: `email_${reply.id}`,
                                      direction: "received",
                                      at: reply.sentAt,
                                      subject: reply.subject || "(No Subject)",
                                      body: reply.body || "",
                                      fromEmail: reply.fromEmail || "",
                                      toEmail: reply.toEmail || "",
                                      isRead: true
                                    });
                                  }}
                                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer flex items-start gap-2.5 ${!reply.isRead
                                    ? isDarkMode
                                      ? "bg-emerald-950/30 hover:bg-emerald-950/50"
                                      : "bg-emerald-50/50 hover:bg-emerald-50/80"
                                    : isDarkMode
                                      ? "hover:bg-slate-800/70"
                                      : "hover:bg-slate-50"
                                    }`}
                                >
                                  <span
                                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!reply.isRead
                                      ? "bg-emerald-500"
                                      : "bg-slate-300 dark:bg-slate-600"
                                      }`}
                                  />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                                        {reply.fromEmail || selectedItem.fullName}
                                      </span>
                                      <span className="text-[10px] text-slate-400 shrink-0">
                                        {new Date(reply.sentAt).toLocaleString()}
                                      </span>
                                    </div>
                                    <p className="text-xs font-semibold text-[#097391] dark:text-teal-400 truncate mt-0.5">
                                      {reply.subject}
                                    </p>
                                    {reply.body && (
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                                        {reply.body}
                                      </p>
                                    )}
                                  </div>
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {(!isNewLeadsStage || isSalesBoard) && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowNotifications(false);
                        handleOpenEmailModal(selectedItem);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${isSalesBoard
                        ? "border-teal-200 bg-teal-50 text-[#097391] hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300"
                        : isDarkMode
                          ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs"
                        }`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{isSalesBoard ? "Send Mail" : "Email"}</span>
                    </button>
                  )}

                  {selectedItem.stage === "sales_warm_up" && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowNotifications(false);
                        const nextMode = warmUpRightMode === "chat" ? "history" : "chat";
                        setWarmUpRightMode(nextMode);
                        if (nextMode === "chat") {
                          loadOllamaModels();
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${warmUpRightMode === "chat"
                        ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                        : "border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-300"
                        }`}
                    >
                      {warmUpRightMode === "chat" ? (
                        <>
                          <History className="w-3.5 h-3.5" />
                          <span>Stage History</span>
                        </>
                      ) : (
                        <>
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Chat</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setShowNotifications(false);
                      handleOpenEditModal(selectedItem);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${isDarkMode
                      ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs"
                      }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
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
                      setShowEditModal(false);
                      setShowNotifications(false);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ml-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Middle Split: Single column on New Leads | Two-column with Stage History on Callback, Interest & Pricing */}
              <div
                className={`flex-1 grid min-h-0 overflow-hidden ${isNewLeadsStage
                  ? "grid-cols-1"
                  : "grid-cols-1 md:grid-cols-[310px_1fr] md:grid-rows-[minmax(0,1fr)]"
                  }`}
              >
                {/* Left Column: GENERAL INFORMATION */}
                <div
                  className={`p-5 overflow-y-auto flex flex-col gap-4 ${isNewLeadsStage
                    ? ""
                    : isDarkMode
                      ? "border-b md:border-b-0 md:border-r border-slate-800"
                      : "border-b md:border-b-0 md:border-r border-slate-200/80"
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      General Information
                    </h4>
                  </div>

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

                    {((matchedRawProspect && !matchedRawProspect.contact?.isUnlocked && onEnrich) || isSalesBoard) && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        {matchedRawProspect && !matchedRawProspect.contact?.isUnlocked && onEnrich && (
                          <button
                            type="button"
                            onClick={() => onEnrich(matchedRawProspect.id)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100 cursor-pointer"
                          >
                            <Unlock className="w-3 h-3" />
                            <span>Unlock Contact</span>
                          </button>
                        )}
                        {isSalesBoard && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowNotifications(false);
                              handleOpenEmailModal(selectedItem);
                            }}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-lg border border-[#097391]/25 bg-[#097391]/10 text-[#097391] hover:bg-[#097391]/15 dark:border-teal-700 dark:bg-teal-950/60 dark:text-teal-300 cursor-pointer"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Send Mail</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Warm Up Ollama Deal Chatbot OR Stage History */}
                {selectedItem.stage === "sales_warm_up" && warmUpRightMode === "chat" ? (
                  <div className="p-5 flex flex-col h-full min-h-[340px] max-h-full overflow-hidden">
                    {/* Chatbot Header: Contact Name + Online Status */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 leading-tight">
                          {selectedItem.fullName}
                        </h4>
                        <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mt-0.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          Online
                        </span>
                      </div>

                      {(dealChatsByLeadId[selectedItem.id] || []).length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setDealChatsByLeadId((prev) => ({ ...prev, [selectedItem.id]: [] }));
                            setDealChatError(null);
                          }}
                          className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer px-1.5 py-1"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto py-3 space-y-3 min-h-0">
                      {(dealChatsByLeadId[selectedItem.id] || []).length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center px-3 gap-3">
                          <div>
                            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                              Chat with {selectedItem.fullName}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5 max-w-xs">
                              Discuss deal strategy, objection handling, pricing angles, or next steps to move {selectedItem.fullName} to Conversion.
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1">
                            {[
                              "Summarize deal & next steps",
                              "Draft warm-up pitch",
                              "Handle pricing objections",
                              "How to move to Conversion?"
                            ].map((prompt) => (
                              <button
                                key={prompt}
                                type="button"
                                onClick={() => handleSendDealChat(prompt, selectedItem)}
                                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${isDarkMode
                                  ? "border-slate-700 bg-slate-800 text-slate-200 hover:border-teal-600"
                                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#097391]/40 hover:bg-teal-50/40"
                                  }`}
                              >
                                {prompt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        (dealChatsByLeadId[selectedItem.id] || []).map((msg) => (
                          <div
                            key={msg.id}
                            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${msg.role === "user"
                                ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white rounded-br-sm"
                                : isDarkMode
                                  ? "bg-slate-800 border border-slate-700 text-slate-100 rounded-bl-sm"
                                  : "bg-slate-100/90 border border-slate-200/80 text-slate-800 rounded-bl-sm"
                                }`}
                            >
                              {msg.content}
                            </div>
                          </div>
                        ))
                      )}

                      {dealChatSending && (
                        <div className="flex justify-start">
                          <div
                            className={`rounded-2xl rounded-bl-sm px-3.5 py-2 text-xs font-medium flex items-center gap-2 ${isDarkMode
                              ? "bg-slate-800 border border-slate-700 text-slate-300"
                              : "bg-slate-100 text-slate-600"
                              }`}
                          >
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#097391]" />
                            <span>Typing...</span>
                          </div>
                        </div>
                      )}

                      {dealChatError && (
                        <div className="rounded-xl border border-red-200 bg-red-50/90 dark:border-red-900/60 dark:bg-red-950/40 px-3 py-2 text-[11px] text-red-700 dark:text-red-300 flex items-start gap-2">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{dealChatError}</span>
                        </div>
                      )}
                    </div>

                    {/* Input Box */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendDealChat();
                      }}
                      className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-2 shrink-0"
                    >
                      <input
                        type="text"
                        value={dealChatInput}
                        onChange={(e) => setDealChatInput(e.target.value)}
                        placeholder={`Ask about ${selectedItem.companyName} deal...`}
                        className={`flex-1 h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                          ? "bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
                          : "bg-white border-slate-200 text-slate-800 placeholder-slate-400"
                          }`}
                      />
                      <button
                        type="submit"
                        disabled={dealChatSending || !dealChatInput.trim()}
                        className="h-9 px-3.5 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </button>
                    </form>
                  </div>
                ) : !isNewLeadsStage ? (
                  <div className="p-6 overflow-y-auto flex flex-col">
                    <div className="flex flex-col flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            {isCallbackStage ? "Email Activity" : "Stage History"}
                          </h4>

                          {isCallbackStage && (
                            <>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                                <ArrowUpRight className="w-3 h-3" />
                                Sent: {sentEmailCount}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                <ArrowDownLeft className="w-3 h-3" />
                                Received: {receivedEmailCount}
                              </span>
                            </>
                          )}
                        </div>

                        {isCallbackStage && (
                          <button
                            type="button"
                            disabled={syncingReplies}
                            onClick={() => handleSyncCallbackReplies(selectedItem.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-60 ${isDarkMode
                              ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs"
                              }`}
                            title="Check inbox for email replies from this Callback lead"
                          >
                            <RefreshCw className={`w-3 h-3 text-[#097391] ${syncingReplies ? "animate-spin" : ""}`} />
                            <span>{syncingReplies ? "Checking..." : "Sync Replies"}</span>
                          </button>
                        )}
                      </div>

                      {isCallbackStage && replySyncStatus && (
                        <div
                          className={`mb-4 px-3 py-2 rounded-xl border text-[11px] font-medium flex items-center justify-between gap-2 ${replySyncStatus.type === "success"
                            ? "border-emerald-200 bg-emerald-50/80 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : replySyncStatus.type === "error"
                              ? "border-red-200 bg-red-50/80 text-red-600 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
                              : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
                            }`}
                        >
                          <span>{replySyncStatus.text}</span>
                          <button
                            type="button"
                            onClick={() => setReplySyncStatus(null)}
                            className="opacity-70 hover:opacity-100 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      {displayedTimeline.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                          {isCallbackStage ? (
                            <>
                              <Mail className="w-10 h-10 text-slate-200 dark:text-slate-700 mb-3" />
                              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                                No email sent yet.
                              </p>
                              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                                Click Email above to send a mail and track reply status here.
                              </p>
                            </>
                          ) : (
                            <>
                              <Tag className="w-10 h-10 text-slate-200 dark:text-slate-700 mb-3" />
                              <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">
                                No stage history recorded yet.
                              </p>
                            </>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-col">
                          {displayedTimeline.map((entry, idx) => {
                            const isLast = idx === displayedTimeline.length - 1;
                            const isWaiting = entry.kind === "waiting";
                            const isEmail = entry.kind === "email";
                            const isReceived = isEmail && entry.direction === "received";
                            const stageMeta =
                              entry.kind === "stage"
                                ? STAGES.find(s => s.id === entry.stage) || STAGES[0]
                                : null;

                            const ringClass = isWaiting
                              ? "border-amber-500"
                              : isEmail
                                ? isReceived
                                  ? "border-emerald-500"
                                  : "border-blue-500"
                                : idx === 0 || entry.stage === selectedItem.stage
                                  ? "border-amber-500"
                                  : "border-slate-300 dark:border-slate-600";

                            const cardTitle = isWaiting
                              ? "Waiting for Reply"
                              : isEmail
                                ? isReceived
                                  ? "Mail Received"
                                  : "Mail Sent"
                                : `Stage: ${stageMeta.label}`;

                            const cardHeadline = isWaiting
                              ? `Waiting for reply from ${entry.toEmail}`
                              : isEmail
                                ? entry.subject
                                : entry.note || `Moved to ${stageMeta.label}`;

                            const badgeText = isWaiting
                              ? "Pending Reply"
                              : isEmail
                                ? isReceived
                                  ? "Reply Received"
                                  : "Sent"
                                : stageMeta.label;

                            const badgeStyle = isWaiting
                              ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                              : isEmail
                                ? isReceived
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                                  : "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                                : stageMeta.badgeBg;

                            return (
                              <div key={entry.key} className="relative flex items-stretch gap-4">
                                {/* Left Timeline Track: Ring Point & Connecting Line */}
                                <div className="w-4 shrink-0 relative flex justify-center">
                                  <span
                                    className={`w-3 h-3 rounded-full border-2 bg-white dark:bg-slate-900 z-10 mt-5 shrink-0 ${ringClass}`}
                                  />
                                  {!isLast && (
                                    <div className="w-px bg-slate-200 dark:bg-slate-700/90 absolute top-8 bottom-0" />
                                  )}
                                </div>

                                {/* Right Clickable History Card */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isWaiting) {
                                      handleSyncCallbackReplies(selectedItem.id);
                                      return;
                                    }
                                    if (isReceived && !entry.isRead && entry.emailId) {
                                      handleMarkReplyRead(selectedItem.id, entry.emailId);
                                    }
                                    setSelectedActivity(entry);
                                  }}
                                  className={`group flex-1 min-w-0 text-left rounded-xl border px-4 py-3.5 transition-all cursor-pointer ${isLast ? "mb-1" : "mb-3.5"
                                    } ${isDarkMode
                                      ? "bg-slate-900/90 border-slate-800 hover:border-teal-700/80 hover:bg-slate-800/70"
                                      : "bg-white border-slate-200/80 shadow-xs hover:shadow-sm hover:border-[#097391]/40"
                                    }`}
                                >
                                  <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span
                                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${isWaiting
                                          ? "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300"
                                          : isEmail
                                            ? isReceived
                                              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300"
                                              : "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300"
                                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                          }`}
                                      >
                                        {isWaiting ? (
                                          <Clock className="w-3.5 h-3.5" />
                                        ) : isEmail ? (
                                          isReceived ? (
                                            <ArrowDownLeft className="w-3.5 h-3.5" />
                                          ) : (
                                            <ArrowUpRight className="w-3.5 h-3.5" />
                                          )
                                        ) : (
                                          <Tag className="w-3.5 h-3.5" />
                                        )}
                                      </span>

                                      <span className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                                        {cardTitle}
                                      </span>

                                      <span
                                        className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-semibold shrink-0 ${badgeStyle}`}
                                      >
                                        {badgeText}
                                      </span>
                                    </div>

                                    <span className="text-[11px] font-medium text-slate-400 tabular-nums shrink-0">
                                      {isWaiting
                                        ? syncingReplies
                                          ? "Checking..."
                                          : "Awaiting reply"
                                        : new Date(entry.at).toLocaleString()}
                                    </span>
                                  </div>

                                  <div
                                    className={`mt-2.5 pt-2 border-t flex items-center justify-between gap-3 ${isDarkMode ? "border-slate-800/80" : "border-slate-100"
                                      }`}
                                  >
                                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
                                      {cardHeadline}
                                    </span>
                                    <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-[#097391] dark:group-hover:text-teal-400 shrink-0 transition-transform group-hover:translate-x-0.5" />
                                  </div>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Bottom Bar: Full-width Move to Next Stage CTA on New Leads | Horizontal Lead Pipeline + Move Next CTA */}
              {isNewLeadsStage && nextStage ? (
                <div
                  className={`px-5 py-3.5 border-t flex items-center justify-end shrink-0 ${isDarkMode
                    ? "bg-slate-900/90 border-slate-800"
                    : "bg-slate-50/70 border-slate-200/80"
                    }`}
                >
                  <button
                    type="button"
                    onClick={() => requestStageMove(selectedItem.id, nextStage.id)}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] hover:opacity-95 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99]"
                  >
                    <span>{isSalesBoard ? `Move to ${nextStage.label}` : "Move to Callback Stage"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div
                  className={`px-6 py-3.5 border-t flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0 ${isDarkMode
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
                            disabled={readOnly}
                            onClick={() => !readOnly && requestStageMove(selectedItem.id, s.id)}
                            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${readOnly ? "cursor-default" : "cursor-pointer"} ${active
                              ? "bg-gradient-to-r from-[#097391] to-[#0d9488] text-white shadow-sm"
                              : isDarkMode
                                ? "bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-600"
                                : "bg-white border border-slate-200/90 text-slate-600 hover:text-slate-900 hover:border-teal-300 shadow-2xs"
                              }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-full text-[11px] font-semibold flex items-center justify-center ${active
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

                  {!readOnly && (selectedItem.stage === "pricing" || selectedItem.stage === "sales_conversion") && (
                    <div className="flex items-center gap-2 ml-auto shrink-0">
                      <button
                        type="button"
                        disabled={processingOutcome}
                        onClick={() => handlePushToDeals(selectedItem)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#059669] to-[#0d9488] hover:opacity-95 disabled:opacity-60 text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{processingOutcome ? "Pushing..." : "Push to Deals"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={processingOutcome}
                        onClick={() => handleCloseAsLost(selectedItem)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer disabled:opacity-60 active:scale-95 ${isDarkMode
                          ? "border-rose-800 bg-rose-950/40 text-rose-300 hover:bg-rose-950/70"
                          : "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                          }`}
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Closed</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Stage Activity Detail Modal Card (Click any Stage History timeline card to inspect) */}
      {selectedActivity && selectedItem && (() => {
        const isEmail = selectedActivity.kind === "email";
        const isReceived = isEmail && selectedActivity.direction === "received";
        const stageMeta = !isEmail
          ? STAGES.find(s => s.id === selectedActivity.stage) || STAGES[0]
          : null;

        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[65] flex items-center justify-center p-4 overflow-y-auto">
            <div
              className={`rounded-2xl border max-w-lg w-full shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150 ${isDarkMode
                ? "bg-slate-900 border-slate-800 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
                }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isEmail
                      ? isReceived
                        ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300"
                      : "bg-teal-50 text-[#097391] dark:bg-teal-950/60 dark:text-teal-300"
                      }`}
                  >
                    {isEmail ? (
                      isReceived ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <Tag className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-base truncate">
                      {isEmail
                        ? isReceived
                          ? "Email Received Activity"
                          : "Email Sent Activity"
                        : `${stageMeta.label} Stage Activity`}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {selectedItem.fullName} • {new Date(selectedActivity.at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedActivity(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Detail Body */}
              <div className="p-5 space-y-4">
                {isEmail ? (
                  <>
                    <div
                      className={`rounded-xl border p-3.5 space-y-2 text-xs ${isDarkMode
                        ? "bg-slate-800/60 border-slate-800"
                        : "bg-slate-50/80 border-slate-200/80"
                        }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-slate-400 font-semibold w-16 shrink-0">Activity</span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${isReceived
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                            }`}
                        >
                          {isReceived ? "Email Received (Inbound Reply)" : "Email Sent (Outbound SMTP)"}
                        </span>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="text-slate-400 font-semibold w-16 shrink-0">From</span>
                        <span className="text-slate-800 dark:text-slate-200 font-medium break-all flex-1 text-right">
                          {selectedActivity.fromEmail || "—"}
                        </span>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="text-slate-400 font-semibold w-16 shrink-0">To</span>
                        <span className="text-slate-800 dark:text-slate-200 font-medium break-all flex-1 text-right">
                          {selectedActivity.toEmail || "—"}
                        </span>
                      </div>

                      <div className="flex items-start gap-3 pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                        <span className="text-slate-400 font-semibold w-16 shrink-0">Subject</span>
                        <span className="text-slate-900 dark:text-slate-100 font-bold flex-1 text-right">
                          {selectedActivity.subject}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                        Message Content
                      </span>
                      <div
                        className={`rounded-xl border p-4 max-h-[260px] overflow-y-auto text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words ${isDarkMode
                          ? "bg-slate-800/40 border-slate-800 text-slate-200"
                          : "bg-slate-50/50 border-slate-200/80 text-slate-700"
                          }`}
                      >
                        {selectedActivity.body || "No message content recorded."}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div
                      className={`rounded-xl border p-3.5 space-y-2 text-xs ${isDarkMode
                        ? "bg-slate-800/60 border-slate-800"
                        : "bg-slate-50/80 border-slate-200/80"
                        }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-400 font-semibold">Stage</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${stageMeta.badgeBg}`}>
                          {stageMeta.label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-400 font-semibold">Recorded At</span>
                        <span className="text-slate-800 dark:text-slate-200 font-medium">
                          {new Date(selectedActivity.at).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                        Activity Details / Notes
                      </span>
                      <div
                        className={`rounded-xl border p-4 max-h-[240px] overflow-y-auto text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words ${isDarkMode
                          ? "bg-slate-800/40 border-slate-800 text-slate-200"
                          : "bg-slate-50/50 border-slate-200/80 text-slate-700"
                          }`}
                      >
                        {selectedActivity.note || `Moved to ${stageMeta.label}`}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                {isEmail && selectedItem.stage === "callback" && (
                  <button
                    type="button"
                    onClick={() => {
                      const subj = selectedActivity.subject || "";
                      setSelectedActivity(null);
                      handleOpenEmailModal(selectedItem);
                      if (isReceived && subj) {
                        setEmailSubject(subj.toLowerCase().startsWith("re:") ? subj : `Re: ${subj}`);
                      }
                    }}
                    className="h-9 px-3.5 rounded-xl bg-[#097391] hover:bg-[#075f78] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{isReceived ? "Reply Email" : "Send Follow-up"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedActivity(null)}
                  className={`h-9 px-4 rounded-xl border text-xs font-semibold cursor-pointer ${isDarkMode
                    ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Dedicated Edit Lead Modal Card */}
      {showEditModal && selectedItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[65] flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveDetails}
            className={`rounded-2xl border max-w-lg w-full shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150 ${isDarkMode
              ? "bg-slate-900 border-slate-800 text-slate-100"
              : "bg-white border-slate-200 text-slate-900"
              }`}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-[#097391] flex items-center justify-center">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Edit Lead Details</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedItem.fullName} • {selectedItem.companyName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Contact Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Title / Role
                </label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  placeholder="e.g. CTO"
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Email
                </label>
                <input
                  type="text"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  placeholder="name@company.com"
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  placeholder="Phone number"
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Company
                </label>
                <input
                  type="text"
                  required
                  value={editForm.companyName}
                  onChange={(e) => setEditForm({ ...editForm, companyName: e.target.value })}
                  placeholder="Company name"
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Industry
                </label>
                <input
                  type="text"
                  value={editForm.industry}
                  onChange={(e) => setEditForm({ ...editForm, industry: e.target.value })}
                  placeholder="e.g. EdTech"
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Callback Schedule
                </label>
                <input
                  type="text"
                  value={editForm.callbackAt}
                  onChange={(e) => setEditForm({ ...editForm, callbackAt: e.target.value })}
                  placeholder="e.g. Tomorrow 3:00 PM"
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Pricing / Quote
                </label>
                <input
                  type="text"
                  value={editForm.quoteAmount}
                  onChange={(e) => setEditForm({ ...editForm, quoteAmount: e.target.value })}
                  placeholder="e.g. ₹45,000 / mo"
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Source
                </label>
                <input
                  type="text"
                  value={editForm.leadSource}
                  onChange={(e) => setEditForm({ ...editForm, leadSource: e.target.value })}
                  placeholder="e.g. PiBi Prospect AI"
                  className={`w-full h-9 px-3 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-slate-800"
                    }`}
                />
              </div>
            </div>

            {editError && (
              <div className="mx-5 mt-3 px-3 py-2 rounded-xl border border-red-200 bg-red-50/90 dark:border-red-800 dark:bg-red-950/40 text-red-600 dark:text-red-300 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#097391] hover:bg-[#075f78] disabled:opacity-60 text-white shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{savingEdit ? "Saving..." : "Save Changes"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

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
                <h3 className="font-bold text-sm">
                  {isResendEmail ? "Resend Email Message" : "New Email Message"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsResendEmail(false);
                  setShowEmailModal(false);
                }}
                className="text-slate-400 hover:text-white transition-colors p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Error Notice */}
            {emailError && (
              <div className="bg-red-50 dark:bg-red-950/40 border-b border-red-200 dark:border-red-900 px-5 py-2.5 text-xs text-red-700 dark:text-red-300 flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                  <p className="font-medium leading-relaxed">{emailError}</p>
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
                disabled={emailSending || !emailTo.trim()}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                {emailSending && <RefreshCw className="w-3 h-3 animate-spin" />}
                <span>{emailSending ? "Sending..." : isResendEmail ? "Resend Email" : "Send"}</span>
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
                    {STAGES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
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

      {/* Centered Outcome Pop-up (Won, Closed OR Lost, Closed) */}
      {outcomePopup && (
        <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs z-[70] flex items-center justify-center p-4">
          <div
            className={`w-full max-w-sm rounded-2xl border p-6 text-center shadow-2xl animate-in fade-in zoom-in-95 duration-150 ${isDarkMode
              ? "bg-slate-900 border-slate-800 text-slate-100"
              : "bg-white border-slate-200 text-slate-900"
              }`}
          >
            <div
              className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center mb-4 ${outcomePopup.type === "won"
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300"
                }`}
            >
              {outcomePopup.type === "won" ? (
                <Check className="w-6 h-6 stroke-[2.5]" />
              ) : (
                <X className="w-6 h-6 stroke-[2.5]" />
              )}
            </div>

            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold border mb-3 ${outcomePopup.type === "won"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
                : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800"
                }`}
            >
              {outcomePopup.type === "won" ? "Won • Closed" : "Lost • Closed"}
            </span>

            <h3 className="text-lg font-black tracking-tight">
              {outcomePopup.type === "won" ? "Won, Closed" : "Lost, Closed"}
            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              {outcomePopup.type === "won" ? (
                <>
                  <strong className="text-slate-800 dark:text-slate-200">
                    {outcomePopup.leadName}
                  </strong>{" "}
                  ({outcomePopup.companyName}) pushed to Deals successfully.
                </>
              ) : (
                <>
                  <strong className="text-slate-800 dark:text-slate-200">
                    {outcomePopup.leadName}
                  </strong>{" "}
                  ({outcomePopup.companyName}) removed from Conversion stage.
                </>
              )}
            </p>

            <div className="mt-5 flex items-center justify-center gap-2.5">
              {outcomePopup.type === "won" && onOpenDeals && (
                <button
                  type="button"
                  onClick={() => {
                    setOutcomePopup(null);
                    onOpenDeals();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#059669] to-[#0d9488] hover:opacity-95 text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  Open Deals
                </button>
              )}
              <button
                type="button"
                onClick={() => setOutcomePopup(null)}
                className={`py-2.5 px-5 rounded-xl text-xs font-bold border cursor-pointer ${outcomePopup.type === "won" && onOpenDeals
                  ? isDarkMode
                    ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  : "w-full bg-slate-900 text-white border-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:border-slate-700"
                  }`}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
