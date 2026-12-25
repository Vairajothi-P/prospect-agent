import crypto from "crypto";
import { sql } from "drizzle-orm";
import { getDb } from "@/db/index";
import { sendEmailViaSmtp } from "@/lib/services/smtpService";

let ensureTablesPromise = null;

export async function ensureRegistrationTables() {
  if (!ensureTablesPromise) {
    ensureTablesPromise = (async () => {
      const db = getDb();
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS registered_accounts (
          id text PRIMARY KEY,
          full_name text NOT NULL,
          email text NOT NULL UNIQUE,
          password_hash text NOT NULL,
          terms_accepted boolean NOT NULL DEFAULT false,
          email_verified boolean NOT NULL DEFAULT false,
          email_verified_at timestamptz,
          business_name text NOT NULL DEFAULT '',
          website text NOT NULL DEFAULT '',
          no_website boolean NOT NULL DEFAULT false,
          industry text NOT NULL DEFAULT '',
          country text NOT NULL DEFAULT 'India',
          team_size text NOT NULL DEFAULT '',
          sell_description text NOT NULL DEFAULT '',
          data_sources jsonb NOT NULL DEFAULT '[]'::jsonb,
          target_titles text NOT NULL DEFAULT '',
          target_seniorities jsonb NOT NULL DEFAULT '[]'::jsonb,
          target_industry text NOT NULL DEFAULT '',
          target_size text NOT NULL DEFAULT 'Any size',
          target_tier text NOT NULL DEFAULT 'Any tier',
          target_location text NOT NULL DEFAULT '',
          contact_needs jsonb NOT NULL DEFAULT '["Verified email"]'::jsonb,
          start_leads_volume text NOT NULL DEFAULT 'Up to 500',
          maps_category text NOT NULL DEFAULT '',
          maps_city text NOT NULL DEFAULT '',
          maps_only_open boolean NOT NULL DEFAULT true,
          maps_skip_chains boolean NOT NULL DEFAULT false,
          maps_only_with_website boolean NOT NULL DEFAULT false,
          maps_min_rating text NOT NULL DEFAULT 'Any',
          maps_min_reviews text NOT NULL DEFAULT 'Any',
          maps_contact_needs jsonb NOT NULL DEFAULT '["Phone number"]'::jsonb,
          api_use_case text NOT NULL DEFAULT '',
          api_dev_email text NOT NULL DEFAULT '',
          api_data_type text NOT NULL DEFAULT '',
          api_output_fields jsonb NOT NULL DEFAULT '["Verified email"]'::jsonb,
          api_destination text NOT NULL DEFAULT '',
          api_input_method text NOT NULL DEFAULT 'file',
          api_file_name text NOT NULL DEFAULT '',
          api_file_size integer NOT NULL DEFAULT 0,
          api_file_type text NOT NULL DEFAULT '',
          api_file_data text NOT NULL DEFAULT '',
          api_match_by text NOT NULL DEFAULT 'Company domain',
          api_skip_duplicates boolean NOT NULL DEFAULT true,
          api_env text NOT NULL DEFAULT 'Test',
          api_webhook_url text NOT NULL DEFAULT '',
          api_key text NOT NULL DEFAULT '',
          api_consent boolean NOT NULL DEFAULT false,
          email_language text NOT NULL DEFAULT 'English',
          daily_email_limit integer NOT NULL DEFAULT 200,
          monthly_volume text NOT NULL DEFAULT 'Under 1,000',
          card_holder_name text NOT NULL DEFAULT '',
          card_last4 text NOT NULL DEFAULT '',
          card_brand text NOT NULL DEFAULT '',
          card_expiry text NOT NULL DEFAULT '',
          gst_number text NOT NULL DEFAULT '',
          lawful_use_accepted boolean NOT NULL DEFAULT false,
          current_step integer NOT NULL DEFAULT 1,
          status text NOT NULL DEFAULT 'pending_verification',
          launched_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
      `);

      await db.execute(sql`
        ALTER TABLE registered_accounts
          ADD COLUMN IF NOT EXISTS api_input_method text NOT NULL DEFAULT 'file',
          ADD COLUMN IF NOT EXISTS api_file_name text NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS api_file_size integer NOT NULL DEFAULT 0,
          ADD COLUMN IF NOT EXISTS api_file_type text NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS api_file_data text NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS api_key text NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS target_seniorities jsonb NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS target_tier text NOT NULL DEFAULT 'Any tier',
          ADD COLUMN IF NOT EXISTS contact_needs jsonb NOT NULL DEFAULT '["Verified email"]'::jsonb,
          ADD COLUMN IF NOT EXISTS start_leads_volume text NOT NULL DEFAULT 'Up to 500',
          ADD COLUMN IF NOT EXISTS maps_only_open boolean NOT NULL DEFAULT true,
          ADD COLUMN IF NOT EXISTS maps_skip_chains boolean NOT NULL DEFAULT false,
          ADD COLUMN IF NOT EXISTS maps_min_reviews text NOT NULL DEFAULT 'Any',
          ADD COLUMN IF NOT EXISTS maps_contact_needs jsonb NOT NULL DEFAULT '["Phone number"]'::jsonb,
          ADD COLUMN IF NOT EXISTS api_data_type text NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS api_output_fields jsonb NOT NULL DEFAULT '["Verified email"]'::jsonb,
          ADD COLUMN IF NOT EXISTS api_destination text NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS api_match_by text NOT NULL DEFAULT 'Company domain',
          ADD COLUMN IF NOT EXISTS api_skip_duplicates boolean NOT NULL DEFAULT true,
          ADD COLUMN IF NOT EXISTS api_env text NOT NULL DEFAULT 'Test',
          ADD COLUMN IF NOT EXISTS api_webhook_url text NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS api_consent boolean NOT NULL DEFAULT false;
      `);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS email_verification_otps (
          id serial PRIMARY KEY,
          account_id text NOT NULL REFERENCES registered_accounts(id) ON DELETE CASCADE,
          email text NOT NULL,
          otp_hash text NOT NULL,
          attempts integer NOT NULL DEFAULT 0,
          max_attempts integer NOT NULL DEFAULT 5,
          consumed boolean NOT NULL DEFAULT false,
          expires_at timestamptz NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
    })().catch((err) => {
      ensureTablesPromise = null;
      throw err;
    });
  }
  return ensureTablesPromise;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtp(otp, email) {
  return crypto
    .createHash("sha256")
    .update(`${String(email || "").trim().toLowerCase()}:${String(otp || "").trim()}`)
    .digest("hex");
}

export function timingSafeEqualHex(a, b) {
  try {
    const bufA = Buffer.from(String(a || ""), "hex");
    const bufB = Buffer.from(String(b || ""), "hex");
    if (bufA.length !== bufB.length || bufA.length === 0) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

export function detectCardBrand(digits) {
  const clean = String(digits || "").replace(/\D/g, "");
  if (/^4/.test(clean)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(clean)) return "Mastercard";
  if (/^3[47]/.test(clean)) return "Amex";
  if (/^(60|65|81|82)/.test(clean)) return "RuPay";
  if (/^6(?:011|5)/.test(clean)) return "Discover";
  return "Card";
}

export function sanitizeAccount(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.fullName,
    email: row.email,
    terms: Boolean(row.termsAccepted),
    emailVerified: Boolean(row.emailVerified),
    emailVerifiedAt: row.emailVerifiedAt,
    biz: row.businessName,
    site: row.website,
    nosite: Boolean(row.noWebsite),
    industry: row.industry,
    country: row.country,
    teamSize: row.teamSize,
    sell: row.sellDescription,
    sources: Array.isArray(row.dataSources) ? row.dataSources : [],
    titles: row.targetTitles,
    targetSeniorities: Array.isArray(row.targetSeniorities) ? row.targetSeniorities : [],
    targetIndustry: row.targetIndustry,
    targetSize: row.targetSize,
    targetTier: row.targetTier || "Any tier",
    targetLocation: row.targetLocation,
    contactNeeds: Array.isArray(row.contactNeeds) ? row.contactNeeds : ["Verified email"],
    startLeadsVolume: row.startLeadsVolume || "Up to 500",
    category: row.mapsCategory,
    city: row.mapsCity,
    mapsOnlyOpen: row.mapsOnlyOpen !== undefined ? Boolean(row.mapsOnlyOpen) : true,
    mapsSkipChains: Boolean(row.mapsSkipChains),
    onlyWithWebsite: Boolean(row.mapsOnlyWithWebsite),
    minRating: row.mapsMinRating,
    mapsMinReviews: row.mapsMinReviews || "Any",
    mapsContactNeeds: Array.isArray(row.mapsContactNeeds) ? row.mapsContactNeeds : ["Phone number"],
    useCase: row.apiUseCase,
    devEmail: row.apiDevEmail,
    apiDataType: row.apiDataType || "",
    apiOutputFields: Array.isArray(row.apiOutputFields) ? row.apiOutputFields : ["Verified email"],
    apiDestination: row.apiDestination || "",
    apiInputMethod: row.apiInputMethod || "file",
    apiFileName: row.apiFileName || "",
    apiFileSize: Number(row.apiFileSize || 0),
    apiFileType: row.apiFileType || "",
    apiMatchBy: row.apiMatchBy || "Company domain",
    apiSkipDuplicates: row.apiSkipDuplicates !== undefined ? Boolean(row.apiSkipDuplicates) : true,
    apiEnv: row.apiEnv || "Test",
    apiWebhookUrl: row.apiWebhookUrl || "",
    apiKey: row.apiKey || "",
    apiConsent: Boolean(row.apiConsent),
    emailLang: row.emailLanguage,
    dailyLimit: Number(row.dailyEmailLimit || 200),
    monthlyVolume: row.monthlyVolume,
    cardName: row.cardHolderName,
    cardLast4: row.cardLast4,
    cardBrand: row.cardBrand,
    expiry: row.cardExpiry,
    gst: row.gstNumber,
    lawfulUse: Boolean(row.lawfulUseAccepted),
    currentStep: Number(row.currentStep || 1),
    status: row.status,
    launchedAt: row.launchedAt
  };
}

export async function sendOtpEmail({ email, fullName, otp }) {
  const firstName = String(fullName || "there").trim().split(/\s+/)[0] || "there";
  const subject = `${otp} is your Prospect AI verification code`;
  const body = [
    `Hi ${firstName},`,
    "",
    `Your 6-digit verification code for Prospect AI is: ${otp}`,
    "",
    "This code will expire in 10 minutes. If you didn't request this, you can safely ignore this email.",
    "",
    "— PiBi Prospect AI Team"
  ].join("\n");

  return sendEmailViaSmtp({
    to: email,
    subject,
    body
  });
}
