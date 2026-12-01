import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb
} from "drizzle-orm/pg-core";

// 1. Company Onboarding & ICP Profile
export const companyProfiles = pgTable("company_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  website: text("website").notNull().default(""),
  targetIndustries: jsonb("target_industries").notNull().default([]),
  targetLocations: jsonb("target_locations").notNull().default([]),
  targetCustomerTypes: jsonb("target_customer_types").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// 2. Products & Services Portfolio
export const products = pgTable("products", {
  id: text("id").primaryKey(),
  companyProfileId: integer("company_profile_id").references(() => companyProfiles.id, {
    onDelete: "cascade"
  }),
  name: text("name").notNull(),
  category: text("category").notNull().default("B2B Solution"),
  description: text("description").notNull().default(""),
  targetIndustries: jsonb("target_industries").notNull().default([]),
  targetRoles: jsonb("target_roles").notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// 3. Discovered Prospects & Enrichment State
export const prospects = pgTable("prospects", {
  id: text("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  fullName: text("full_name").notNull(),
  title: text("title").notNull(),
  seniority: text("seniority").notNull().default("director"),
  department: text("department").notNull().default("executive"),
  city: text("city").notNull().default(""),
  location: text("location").notNull().default(""),
  country: text("country").notNull().default("India"),
  linkedinUrl: text("linkedin_url").notNull().default(""),
  bio: text("bio").notNull().default(""),
  leadSource: text("lead_source").notNull().default(""),
  intentSignal: text("intent_signal").notNull().default(""),
  status: text("status").notNull().default("New"),

  // Company details
  companyId: text("company_id").notNull().default(""),
  companyName: text("company_name").notNull(),
  companyDomain: text("company_domain").notNull().default(""),
  companyWebsite: text("company_website").notNull().default(""),
  companyIndustry: text("company_industry").notNull().default(""),
  companySize: text("company_size").notNull().default("11-50"),
  companyHeadcount: integer("company_headcount").notNull().default(0),
  companyHeadquarters: text("company_headquarters").notNull().default(""),
  techStack: jsonb("tech_stack").notNull().default([]),
  funding: jsonb("funding"),

  // Contact & Waterfall Enrichment
  workEmail: text("work_email").notNull().default(""),
  emailStatus: text("email_status").notNull().default("verified"),
  deliverabilityScore: integer("deliverability_score").notNull().default(92),
  phone: text("phone").notNull().default(""),
  phoneType: text("phone_type").notNull().default("Direct Mobile"),
  phoneStatus: text("phone_status").notNull().default("valid"),
  isUnlocked: boolean("is_unlocked").notNull().default(false),
  enrichedAt: timestamp("enriched_at", { withTimezone: true }),

  // CRM Sync state
  isSynced: boolean("is_synced").notNull().default(false),
  syncedLeadId: text("synced_lead_id"),
  syncedAt: timestamp("synced_at", { withTimezone: true }),

  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// 4. Buying Signals Radar
export const buyingSignals = pgTable("buying_signals", {
  id: text("id").primaryKey(),
  prospectId: text("prospect_id")
    .notNull()
    .references(() => prospects.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  signalDate: text("signal_date").notNull(),
  weight: text("weight").notNull().default("medium"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

// 5. Synced CRM Records
export const crmRecords = pgTable("crm_records", {
  crmRecordId: text("crm_record_id").primaryKey(),
  prospectId: text("prospect_id").references(() => prospects.id, {
    onDelete: "set null"
  }),
  entityType: text("entity_type").notNull().default("Lead"),
  leadName: text("lead_name").notNull(),
  fullName: text("full_name").notNull(),
  firstName: text("first_name").notNull().default(""),
  lastName: text("last_name").notNull().default(""),
  companyName: text("company_name").notNull(),
  company: text("company").notNull(),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  designation: text("designation").notNull().default(""),
  title: text("title").notNull().default(""),
  linkedinUrl: text("linkedin_url").notNull().default(""),
  leadScore: integer("lead_score").notNull().default(90),
  notes: text("notes").notNull().default(""),
  leadSource: text("lead_source").notNull().default("PiBi Prospect AI"),
  signalsSummary: text("signals_summary").notNull().default(""),
  assignedOwner: text("assigned_owner").notNull().default("Inbound SDR Team"),
  status: text("status").notNull().default("New"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// 6. Marketing Stage Kanban Leads (new_leads | callback | interest | pricing)
export const marketingStageLeads = pgTable("marketing_stage_leads", {
  id: text("id").primaryKey(),
  prospectId: text("prospect_id").references(() => prospects.id, {
    onDelete: "set null"
  }),
  fullName: text("full_name").notNull(),
  title: text("title").notNull().default("Decision Maker"),
  companyName: text("company_name").notNull(),
  industry: text("industry").notNull().default(""),
  leadSource: text("lead_source").notNull().default("PiBi Prospect AI"),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull().default(""),
  isUnlocked: boolean("is_unlocked").notNull().default(false),
  icpScore: integer("icp_score").notNull().default(85),
  stage: text("stage").notNull().default("new_leads"),
  note: text("note").notNull().default(""),
  quoteAmount: text("quote_amount").notNull().default(""),
  callbackAt: text("callback_at").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// 7. Marketing Stage Transition & Activity History
export const marketingStageHistory = pgTable("marketing_stage_history", {
  id: serial("id").primaryKey(),
  leadId: text("lead_id")
    .notNull()
    .references(() => marketingStageLeads.id, { onDelete: "cascade" }),
  stage: text("stage").notNull(),
  note: text("note").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

// 8. Email Activity Logs (Sent & Received)
export const emailLogs = pgTable("email_logs", {
  id: serial("id").primaryKey(),
  leadId: text("lead_id").references(() => marketingStageLeads.id, {
    onDelete: "set null"
  }),
  direction: text("direction").notNull().default("sent"), // "sent" | "received"
  stage: text("stage").notNull().default("callback"),
  toEmail: text("to_email").notNull(),
  fromEmail: text("from_email").notNull().default(""),
  subject: text("subject").notNull().default(""),
  body: text("body").notNull().default(""),
  messageId: text("message_id").notNull().default(""),
  status: text("status").notNull().default("sent"),
  isRead: boolean("is_read").notNull().default(false),
  sentAt: timestamp("sent_at", { withTimezone: true }).defaultNow().notNull()
});
