import crypto from "crypto";
import { sql } from "drizzle-orm";
import { getDb } from "./index.js";
import {
  companyProfiles,
  products,
  prospects,
  buyingSignals,
  crmRecords,
  marketingStageLeads,
  adminUsers,
  adminSettings,
  adminEmailDrafts,
  crmIntegrationSettings
} from "./schema.js";
import { INITIAL_PROSPECTS } from "../lib/data/prospectsData.js";

const DEFAULT_COMPANY_PROFILE = {
  name: "Smart CRM",
  description:
    "Next-generation B2B CRM, CPQ, and Sales Pipeline Automation platform designed to accelerate revenue operations and eliminate manual SDR admin.",
  website: "https://smartcrm.pibi.io",
  targetIndustries: [
    "Software & SaaS",
    "Financial Services & FinTech",
    "Artificial Intelligence"
  ],
  targetLocations: [
    "North America (US & Canada)",
    "EMEA / Europe",
    "Global / Worldwide"
  ],
  targetCustomerTypes: [
    "B2B SaaS / Tech Companies",
    "Mid-Market (50-500 employees)",
    "Enterprise (1,000+ employees)"
  ]
};

const DEFAULT_PRODUCTS = [
  {
    id: "prod_1",
    name: "Pipeline Automation & Deal Intelligence",
    category: "CRM & Revenue Operations",
    description:
      "Next-generation B2B sales pipeline automation, automated deal scoring, and stage progression alerts.",
    targetIndustries: [
      "Software & SaaS",
      "Financial Services & FinTech",
      "Artificial Intelligence",
      "Logistics & Supply Chain"
    ],
    targetRoles: [
      "VP of Revenue Operations",
      "Head of Global Sales",
      "Chief Information Officer",
      "Director of Product Management"
    ],
    isActive: true
  },
  {
    id: "prod_2",
    name: "CPQ Quoting & Billing Engine",
    category: "Sales Automation & CPQ",
    description:
      "Automate complex price configurations, margin guardrails, and enterprise contract drafting.",
    targetIndustries: [
      "Software & SaaS",
      "Logistics & Supply Chain",
      "Healthcare & MedTech"
    ],
    targetRoles: [
      "Head of Global Sales",
      "Director of Demand Generation",
      "Chief Information Officer"
    ],
    isActive: true
  },
  {
    id: "prod_3",
    name: "Customer Intelligence & Retention AI",
    category: "Customer Success & Retention",
    description:
      "Predictive account health scoring and proactive retention insights for client success teams.",
    targetIndustries: [
      "Software & SaaS",
      "Financial Services & FinTech",
      "Artificial Intelligence"
    ],
    targetRoles: ["Chief Information Officer", "VP of Revenue Operations"],
    isActive: false
  }
];

const globalForSeed = globalThis;

async function runSeed() {
  const db = getDb();

  // Ensure new admin & CRM integration tables exist
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id text PRIMARY KEY,
      email text NOT NULL UNIQUE,
      password_hash text NOT NULL,
      name text NOT NULL DEFAULT 'Admin Kumar',
      role text NOT NULL DEFAULT 'admin',
      team text,
      created_by text,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'admin'`);
  await db.execute(sql`ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS team text`);
  await db.execute(sql`ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS created_by text`);
  await db.execute(sql`ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token text PRIMARY KEY,
      admin_user_id text NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      role text NOT NULL DEFAULT 'admin',
      team text,
      expires_at timestamptz NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`ALTER TABLE admin_sessions ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'admin'`);
  await db.execute(sql`ALTER TABLE admin_sessions ADD COLUMN IF NOT EXISTS team text`);

  await db.execute(sql`ALTER TABLE prospects ADD COLUMN IF NOT EXISTS assigned_team text`);
  await db.execute(sql`ALTER TABLE prospects ADD COLUMN IF NOT EXISTS assigned_to text`);

  await db.execute(sql`ALTER TABLE marketing_stage_leads ADD COLUMN IF NOT EXISTS assigned_team text`);
  await db.execute(sql`ALTER TABLE marketing_stage_leads ADD COLUMN IF NOT EXISTS assigned_to text`);
  await db.execute(sql`ALTER TABLE marketing_stage_leads ADD COLUMN IF NOT EXISTS handoff_status text NOT NULL DEFAULT 'none'`);
  await db.execute(sql`ALTER TABLE marketing_stage_leads ADD COLUMN IF NOT EXISTS handoff_requested_by text`);
  await db.execute(sql`ALTER TABLE marketing_stage_leads ADD COLUMN IF NOT EXISTS handoff_note text NOT NULL DEFAULT ''`);

  await db.execute(sql`
    UPDATE marketing_stage_leads
    SET assigned_team = CASE
      WHEN stage IN ('sales_new_leads', 'sales_follow_ups', 'sales_warm_up', 'sales_conversion', 'deals_won', 'sales_lost') THEN 'sales'
      ELSE 'marketing'
    END
    WHERE assigned_team IS NULL
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id serial PRIMARY KEY,
      user_id text NOT NULL,
      user_email text NOT NULL DEFAULT '',
      user_name text NOT NULL DEFAULT '',
      role text NOT NULL DEFAULT 'admin',
      action text NOT NULL,
      entity text NOT NULL DEFAULT 'lead',
      entity_id text NOT NULL DEFAULT '',
      old_value jsonb,
      new_value jsonb,
      ip text NOT NULL DEFAULT '',
      is_suspicious boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS lead_assignment_history (
      id serial PRIMARY KEY,
      lead_id text NOT NULL DEFAULT '',
      prospect_id text NOT NULL DEFAULT '',
      assigned_by text NOT NULL DEFAULT '',
      assigned_by_name text NOT NULL DEFAULT '',
      from_team text,
      from_user text,
      to_team text,
      to_user text,
      note text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS admin_settings (
      id serial PRIMARY KEY,
      admin_name text NOT NULL DEFAULT 'Admin Kumar',
      email text NOT NULL DEFAULT 'admin@company.com',
      default_stage text NOT NULL DEFAULT 'marketing',
      notify_on_new_lead boolean NOT NULL DEFAULT true,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS admin_email_drafts (
      id text PRIMARY KEY,
      stage text NOT NULL DEFAULT 'marketing',
      subject text NOT NULL,
      body text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS crm_integration_settings (
      id serial PRIMARY KEY,
      webhook_url text NOT NULL DEFAULT '',
      api_key text NOT NULL DEFAULT 'pk_live_pibi_98a2f4b1d7c0',
      odoo_config jsonb NOT NULL DEFAULT '{"url":"","db":"","username":"","apiKey":"","enabled":false}'::jsonb,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  // 1. Company Profile & Default Products
  const existingProfiles = await db
    .select({ id: companyProfiles.id })
    .from(companyProfiles)
    .limit(1);

  if (existingProfiles.length === 0) {
    const [insertedProfile] = await db
      .insert(companyProfiles)
      .values(DEFAULT_COMPANY_PROFILE)
      .returning();

    const existingProducts = await db
      .select({ id: products.id })
      .from(products)
      .limit(1);

    if (existingProducts.length === 0 && insertedProfile) {
      await db
        .insert(products)
        .values(
          DEFAULT_PRODUCTS.map(p => ({
            ...p,
            companyProfileId: insertedProfile.id
          }))
        )
        .onConflictDoNothing();
    }
  }

  // 2. Prospects & Buying Signals from CSV
  const [{ count: prospectCount }] = await db
    .select({ count: sql`count(*)::int` })
    .from(prospects);

  if (Number(prospectCount) === 0 && INITIAL_PROSPECTS.length > 0) {
    const prospectRows = INITIAL_PROSPECTS.map(p => ({
      id: p.id,
      firstName: p.firstName,
      lastName: p.lastName,
      fullName: p.fullName,
      title: p.title,
      seniority: p.seniority,
      department: p.department,
      city: p.city || "",
      location: p.location || "",
      country: p.country || "India",
      linkedinUrl: p.linkedinUrl || "",
      bio: p.bio || "",
      leadSource: p.leadSource || "",
      intentSignal: p.intentSignal || "",
      status: p.status || "New",
      companyId: p.company?.id || p.id,
      companyName: p.company?.name || "",
      companyDomain: p.company?.domain || "",
      companyWebsite: p.company?.website || "",
      companyIndustry: p.company?.industry || "",
      companySize: p.company?.size || "11-50",
      companyHeadcount: Number(p.company?.headcount) || 0,
      companyHeadquarters: p.company?.headquarters || "",
      techStack: p.company?.techStack || [],
      funding: p.company?.funding || null,
      workEmail: p.contact?.workEmail || "",
      emailStatus: p.contact?.emailStatus || "verified",
      deliverabilityScore: Number(p.contact?.deliverabilityScore) || 92,
      phone: p.contact?.phone || "",
      phoneType: p.contact?.phoneType || "Direct Mobile",
      phoneStatus: p.contact?.phoneStatus || "valid",
      isUnlocked: Boolean(p.contact?.isUnlocked),
      isSynced: Boolean(p.crmStatus?.isSynced),
      syncedLeadId: p.crmStatus?.syncedLeadId || null
    }));

    await db.insert(prospects).values(prospectRows).onConflictDoNothing();

    const signalRows = INITIAL_PROSPECTS.flatMap(p =>
      (p.signals || []).map(sig => ({
        id: sig.id,
        prospectId: p.id,
        type: sig.type,
        title: sig.title,
        description: sig.description || "",
        signalDate: sig.date,
        weight: sig.weight || "medium"
      }))
    );

    if (signalRows.length > 0) {
      await db.insert(buyingSignals).values(signalRows).onConflictDoNothing();
    }
  }

  // 3. Initial CRM Record (matches simulator baseline)
  const [{ count: crmCount }] = await db
    .select({ count: sql`count(*)::int` })
    .from(crmRecords);

  if (Number(crmCount) === 0) {
    await db
      .insert(crmRecords)
      .values({
        crmRecordId: "crm_lead_001",
        entityType: "Lead",
        leadName: "Arthur Pendelton",
        fullName: "Arthur Pendelton",
        firstName: "Arthur",
        lastName: "Pendelton",
        companyName: "Acme Corp",
        company: "Acme Corp",
        email: "existing.client@acme.com",
        phone: "",
        designation: "VP Operations",
        title: "VP Operations",
        leadSource: "Existing CRM",
        assignedOwner: "Inbound SDR Team",
        status: "Customer"
      })
      .onConflictDoNothing();
  }

  // 4. Initial Marketing Stage Kanban Leads (only when table is empty)
  const [{ count: stageCount }] = await db
    .select({ count: sql`count(*)::int` })
    .from(marketingStageLeads);

  if (Number(stageCount) === 0 && INITIAL_PROSPECTS.length > 0) {
    const newLeads = INITIAL_PROSPECTS.filter(p => p.status === "New").slice(0, 8);
    const callbackLeads = INITIAL_PROSPECTS.filter(p => p.status === "Contacted").slice(0, 5);
    const interestLeads = INITIAL_PROSPECTS.filter(p => p.status === "Replied").slice(0, 3);
    const pricingLeads = INITIAL_PROSPECTS.filter(p => p.status === "Meeting Booked").slice(0, 2);

    const usedIds = new Set();
    const initialStageRows = [];

    const pushSeeded = (list, stageId) => {
      for (const p of list) {
        if (usedIds.has(p.id)) continue;
        usedIds.add(p.id);
        initialStageRows.push({
          id: p.id,
          prospectId: p.id,
          fullName: p.fullName,
          title: p.title || "Decision Maker",
          companyName: p.company?.name || "Unknown Company",
          industry: p.company?.industry || "",
          leadSource: p.leadSource || "PiBi Prospect AI",
          phone: p.contact?.phone || "",
          email: p.contact?.workEmail || "",
          isUnlocked: Boolean(p.contact?.isUnlocked),
          icpScore: 85,
          stage: stageId,
          note: "",
          quoteAmount: "",
          callbackAt: ""
        });
      }
    };

    pushSeeded(newLeads, "new_leads");
    pushSeeded(callbackLeads, "callback");
    pushSeeded(interestLeads, "interest");
    pushSeeded(pricingLeads, "pricing");

    if (initialStageRows.length > 0) {
      await db
        .insert(marketingStageLeads)
        .values(initialStageRows)
        .onConflictDoNothing();
    }
  }

  // 5. Default Hierarchy Users (Super Admin, Admin, Team Admins, Team Members)
  const hashPw = (pw) => crypto.createHash("sha256").update(pw).digest("hex");
  const defaultHierarchyUsers = [
    {
      id: "super_admin_1",
      email: "superadmin@company.com",
      passwordHash: hashPw("super123"),
      name: "Super Admin",
      role: "super_admin",
      team: null,
      createdBy: null,
      isActive: true
    },
    {
      id: "admin_1",
      email: "admin@company.com",
      passwordHash: hashPw("admin123"),
      name: "Admin Kumar",
      role: "admin",
      team: null,
      createdBy: "super_admin_1",
      isActive: true
    },
    {
      id: "mkt_admin_1",
      email: "marketing.admin@company.com",
      passwordHash: hashPw("mktadmin123"),
      name: "Priya (Marketing Admin)",
      role: "marketing_admin",
      team: "marketing",
      createdBy: "admin_1",
      isActive: true
    },
    {
      id: "mkt_member_1",
      email: "marketing.member@company.com",
      passwordHash: hashPw("mktmember123"),
      name: "Karthik (Marketing)",
      role: "marketing_member",
      team: "marketing",
      createdBy: "mkt_admin_1",
      isActive: true
    },
    {
      id: "sales_admin_1",
      email: "sales.admin@company.com",
      passwordHash: hashPw("salesadmin123"),
      name: "Arjun (Sales Admin)",
      role: "sales_admin",
      team: "sales",
      createdBy: "admin_1",
      isActive: true
    },
    {
      id: "sales_member_1",
      email: "sales.member@company.com",
      passwordHash: hashPw("salesmember123"),
      name: "Divya (Sales)",
      role: "sales_member",
      team: "sales",
      createdBy: "sales_admin_1",
      isActive: true
    }
  ];

  for (const u of defaultHierarchyUsers) {
    await db.insert(adminUsers).values(u).onConflictDoNothing();
  }

  // 6. Default Admin Settings
  const [{ count: adminSettingsCount }] = await db
    .select({ count: sql`count(*)::int` })
    .from(adminSettings);

  if (Number(adminSettingsCount) === 0) {
    await db.insert(adminSettings).values({
      adminName: "Admin Kumar",
      email: "admin@company.com",
      defaultStage: "marketing",
      notifyOnNewLead: true
    });
  }

  // 7. Default Admin Email Drafts
  const [{ count: draftCount }] = await db
    .select({ count: sql`count(*)::int` })
    .from(adminEmailDrafts);

  if (Number(draftCount) === 0) {
    await db
      .insert(adminEmailDrafts)
      .values([
        {
          id: "dft_1",
          stage: "marketing",
          subject: "Welcome to our community",
          body: "Hi {name},\n\nThanks for your interest. Here is a quick intro to what we do."
        },
        {
          id: "dft_2",
          stage: "sales",
          subject: "Quick demo & next steps",
          body: "Hi {name},\n\nWould you be available for a 15-minute walkthrough this week?"
        }
      ])
      .onConflictDoNothing();
  }

  // 8. Default CRM Integration Settings
  const [{ count: crmSettingsCount }] = await db
    .select({ count: sql`count(*)::int` })
    .from(crmIntegrationSettings);

  if (Number(crmSettingsCount) === 0) {
    await db.insert(crmIntegrationSettings).values({
      webhookUrl: "",
      apiKey: "pk_live_pibi_98a2f4b1d7c0",
      odooConfig: {
        url: "",
        db: "",
        username: "",
        apiKey: "",
        enabled: false
      }
    });
  }
}

export async function ensureDatabaseSeeded() {
  if (globalForSeed.__prospectDbSeeded) return;
  if (!globalForSeed.__prospectSeedPromise) {
    globalForSeed.__prospectSeedPromise = runSeed()
      .then(() => {
        globalForSeed.__prospectDbSeeded = true;
      })
      .catch(err => {
        globalForSeed.__prospectSeedPromise = null;
        throw err;
      });
  }
  await globalForSeed.__prospectSeedPromise;
}
