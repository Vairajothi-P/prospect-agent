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
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token text PRIMARY KEY,
      admin_user_id text NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      expires_at timestamptz NOT NULL,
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

  // 5. Default Admin User (for /admin-panel DB authentication)
  const [{ count: adminUserCount }] = await db
    .select({ count: sql`count(*)::int` })
    .from(adminUsers);

  if (Number(adminUserCount) === 0) {
    const defaultPasswordHash = crypto
      .createHash("sha256")
      .update("admin123")
      .digest("hex");
    await db
      .insert(adminUsers)
      .values({
        id: "admin_1",
        email: "admin@company.com",
        passwordHash: defaultPasswordHash,
        name: "Admin Kumar"
      })
      .onConflictDoNothing();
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
