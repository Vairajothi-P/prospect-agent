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

  // Role-based assignment
  assignedTeam: text("assigned_team"),
  assignedTo: text("assigned_to"),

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
  assignedTeam: text("assigned_team"),
  assignedTo: text("assigned_to"),
  handoffStatus: text("handoff_status").notNull().default("none"), // none | requested | approved | rejected
  handoffRequestedBy: text("handoff_requested_by"),
  handoffNote: text("handoff_note").notNull().default(""),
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

// 9. Users (Super Admin, Admin, Team Admins, Team Members)
export const adminUsers = pgTable("admin_users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull().default("Admin Kumar"),
  role: text("role").notNull().default("admin"), // super_admin | admin | marketing_admin | marketing_member | sales_admin | sales_member
  team: text("team"), // marketing | sales | null
  createdBy: text("created_by"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// 10. DB Sessions (stores role & team)
export const adminSessions = pgTable("admin_sessions", {
  token: text("token").primaryKey(),
  adminUserId: text("admin_user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("admin"),
  team: text("team"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

// 14. Audit Logs (Super Admin & Admin monitoring)
export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  userEmail: text("user_email").notNull().default(""),
  userName: text("user_name").notNull().default(""),
  role: text("role").notNull().default("admin"),
  action: text("action").notNull(),
  entity: text("entity").notNull().default("lead"),
  entityId: text("entity_id").notNull().default(""),
  oldValue: jsonb("old_value"),
  newValue: jsonb("new_value"),
  ip: text("ip").notNull().default(""),
  isSuspicious: boolean("is_suspicious").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

// 15. Lead Assignment History
export const leadAssignmentHistory = pgTable("lead_assignment_history", {
  id: serial("id").primaryKey(),
  leadId: text("lead_id").notNull().default(""),
  prospectId: text("prospect_id").notNull().default(""),
  assignedBy: text("assigned_by").notNull().default(""),
  assignedByName: text("assigned_by_name").notNull().default(""),
  fromTeam: text("from_team"),
  fromUser: text("from_user"),
  toTeam: text("to_team"),
  toUser: text("to_user"),
  note: text("note").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

// 11. Admin Panel Settings
export const adminSettings = pgTable("admin_settings", {
  id: serial("id").primaryKey(),
  adminName: text("admin_name").notNull().default("Admin Kumar"),
  email: text("email").notNull().default("admin@company.com"),
  defaultStage: text("default_stage").notNull().default("marketing"),
  notifyOnNewLead: boolean("notify_on_new_lead").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// 12. Admin Panel Email Drafts
export const adminEmailDrafts = pgTable("admin_email_drafts", {
  id: text("id").primaryKey(),
  stage: text("stage").notNull().default("marketing"),
  subject: text("subject").notNull(),
  body: text("body").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// 13. CRM Integration & Sync Settings (replaces browser localStorage)
export const crmIntegrationSettings = pgTable("crm_integration_settings", {
  id: serial("id").primaryKey(),
  webhookUrl: text("webhook_url").notNull().default(""),
  apiKey: text("api_key").notNull().default("pk_live_pibi_98a2f4b1d7c0"),
  odooConfig: jsonb("odoo_config").notNull().default({
    url: "",
    db: "",
    username: "",
    apiKey: "",
    enabled: false
  }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// 16. Self-Serve Registration Accounts (/register 6-step wizard)
export const registeredAccounts = pgTable("registered_accounts", {
  id: text("id").primaryKey(),
  // Step 1: Create account
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  termsAccepted: boolean("terms_accepted").notNull().default(false),
  // Step 2: Verify email
  emailVerified: boolean("email_verified").notNull().default(false),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  // Step 3: Your business
  businessName: text("business_name").notNull().default(""),
  website: text("website").notNull().default(""),
  noWebsite: boolean("no_website").notNull().default(false),
  industry: text("industry").notNull().default(""),
  country: text("country").notNull().default("India"),
  teamSize: text("team_size").notNull().default(""),
  sellDescription: text("sell_description").notNull().default(""),
  // Step 4: Data sources
  dataSources: jsonb("data_sources").notNull().default([]),
  // Step 5: Targeting
  targetTitles: text("target_titles").notNull().default(""),
  targetSeniorities: jsonb("target_seniorities").notNull().default([]),
  targetIndustry: text("target_industry").notNull().default(""),
  targetSize: text("target_size").notNull().default("Any size"),
  targetTier: text("target_tier").notNull().default("Any tier"),
  targetLocation: text("target_location").notNull().default(""),
  contactNeeds: jsonb("contact_needs").notNull().default(["Verified email"]),
  startLeadsVolume: text("start_leads_volume").notNull().default("Up to 500"),
  mapsCategory: text("maps_category").notNull().default(""),
  mapsCity: text("maps_city").notNull().default(""),
  mapsOnlyOpen: boolean("maps_only_open").notNull().default(true),
  mapsSkipChains: boolean("maps_skip_chains").notNull().default(false),
  mapsOnlyWithWebsite: boolean("maps_only_with_website").notNull().default(false),
  mapsMinRating: text("maps_min_rating").notNull().default("Any"),
  mapsMinReviews: text("maps_min_reviews").notNull().default("Any"),
  mapsContactNeeds: jsonb("maps_contact_needs").notNull().default(["Phone number"]),
  apiUseCase: text("api_use_case").notNull().default(""),
  apiDevEmail: text("api_dev_email").notNull().default(""),
  apiDataType: text("api_data_type").notNull().default(""),
  apiOutputFields: jsonb("api_output_fields").notNull().default(["Verified email"]),
  apiDestination: text("api_destination").notNull().default(""),
  apiInputMethod: text("api_input_method").notNull().default("file"), // file | api_key
  apiFileName: text("api_file_name").notNull().default(""),
  apiFileSize: integer("api_file_size").notNull().default(0),
  apiFileType: text("api_file_type").notNull().default(""),
  apiFileData: text("api_file_data").notNull().default(""),
  apiMatchBy: text("api_match_by").notNull().default("Company domain"),
  apiSkipDuplicates: boolean("api_skip_duplicates").notNull().default(true),
  apiEnv: text("api_env").notNull().default("Test"),
  apiWebhookUrl: text("api_webhook_url").notNull().default(""),
  apiKey: text("api_key").notNull().default(""),
  apiConsent: boolean("api_consent").notNull().default(false),
  emailLanguage: text("email_language").notNull().default("English"),
  dailyEmailLimit: integer("daily_email_limit").notNull().default(200),
  monthlyVolume: text("monthly_volume").notNull().default("Under 1,000"),
  // Step 6: Billing metadata (never store raw card number or CVV)
  cardHolderName: text("card_holder_name").notNull().default(""),
  cardLast4: text("card_last4").notNull().default(""),
  cardBrand: text("card_brand").notNull().default(""),
  cardExpiry: text("card_expiry").notNull().default(""),
  gstNumber: text("gst_number").notNull().default(""),
  lawfulUseAccepted: boolean("lawful_use_accepted").notNull().default(false),
  // Progress & status
  currentStep: integer("current_step").notNull().default(1),
  status: text("status").notNull().default("pending_verification"), // pending_verification | onboarding | active
  launchedAt: timestamp("launched_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// 17. Email Verification OTPs (hashed, expiring, attempt-limited)
export const emailVerificationOtps = pgTable("email_verification_otps", {
  id: serial("id").primaryKey(),
  accountId: text("account_id")
    .notNull()
    .references(() => registeredAccounts.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  otpHash: text("otp_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  maxAttempts: integer("max_attempts").notNull().default(5),
  consumed: boolean("consumed").notNull().default(false),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});
