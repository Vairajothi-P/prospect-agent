"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import LeadManagementSection from "./admin-panel/LeadManagementSection";
import SearchFilterBar from "./admin-panel/SearchFilterBar";
import SwitchStageModal from "./admin-panel/SwitchStageModal";
import { mapApiItemsToLeads } from "./admin-panel/constants";

export default function LeadManagementWorkspace() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [allLeadsTab, setAllLeadsTab] = useState("unassigned");
  const [searchQuery, setSearchQuery] = useState("");
  const [seniorityFilter, setSeniorityFilter] = useState("all");
  const [industryFilter, setIndustryFilter] = useState("all");
  const [switchModalLead, setSwitchModalLead] = useState(null);

  const fetchLeads = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/admin/assign", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.items)) {
        setLeads(mapApiItemsToLeads(data.items));
      }
    } catch (err) {
      console.error("Failed to fetch lead management items:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) {
        await fetchLeads();
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchLeads]);

  const industries = useMemo(() => {
    const set = new Set(leads.map((l) => l.industry).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [leads]);

  const matchesFilters = useMemo(() => {
    return (lead) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${lead.name} ${lead.role} ${lead.company} ${lead.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (seniorityFilter !== "all") {
        const role = String(lead.role || "").toLowerCase();
        if (seniorityFilter === "c-level" && !/(ceo|cto|cfo|founder|chief)/.test(role)) {
          return false;
        }
        if (seniorityFilter === "vp" && !/(vp|vice president|head)/.test(role)) {
          return false;
        }
        if (seniorityFilter === "director" && !/(director|manager|lead)/.test(role)) {
          return false;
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

  const handleAssignStage = async (leadId, nextStage) => {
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
        exclusive: true
      });
    } catch (err) {
      console.error("Failed to assign lead stage:", err);
    }
  };

  const handleSwitchStage = async (leadId) => {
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
        exclusive: true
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

  const handleRemoveLead = async (leadId) => {
    setLeads((prev) => prev.filter((lead) => lead.id !== leadId));
    try {
      await postAdminAction({ prospectId: leadId, action: "remove" });
    } catch (err) {
      console.error("Failed to remove lead:", err);
    }
  };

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
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-sm text-slate-500">
          Loading Lead Management...
        </div>
      ) : (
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

      <SwitchStageModal
        lead={switchModalLead}
        onClose={() => setSwitchModalLead(null)}
        onSwitchStage={handleSwitchStage}
        onUnassign={handleUnassignLead}
      />
    </div>
  );
}
