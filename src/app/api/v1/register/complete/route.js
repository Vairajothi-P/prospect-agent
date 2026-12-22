import crypto from "crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { adminSessions, adminUsers, companyProfiles, prospects, registeredAccounts } from "@/db/schema";
import { ROLES, SESSION_COOKIE_NAME } from "@/lib/rbac";
import {
  detectCardBrand,
  ensureRegistrationTables,
  sanitizeAccount
} from "@/lib/services/registrationService";

function parseCsvRowsFromDataUrl(dataUrl) {
  try {
    const raw = String(dataUrl || "");
    const commaIdx = raw.indexOf(",");
    const base64 = commaIdx >= 0 ? raw.slice(commaIdx + 1) : raw;
    const text = Buffer.from(base64, "base64").toString("utf8");
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return [];

    const splitLine = (line) => {
      const out = [];
      let cur = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') {
          inQuotes = !inQuotes;
        } else if (ch === "," && !inQuotes) {
          out.push(cur.trim());
          cur = "";
        } else {
          cur += ch;
        }
      }
      out.push(cur.trim());
      return out;
    };

    const headers = splitLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
    return lines.slice(1, 51).map((line) => {
      const vals = splitLine(line);
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = vals[idx] || "";
      });
      return obj;
    });
  } catch {
    return [];
  }
}

export async function POST(request) {
  try {
    await ensureRegistrationTables();
    const body = await request.json().catch(() => ({}));
    const accountId = String(body.accountId || "").trim();
    const cardName = String(body.cardName || "").trim();
    const cleanCard = String(body.cardNumber || "").replace(/\D/g, "");
    const expiry = String(body.expiry || "").trim();
    const cvv = String(body.cvv || "").replace(/\D/g, "");
    const gst = String(body.gst || "").trim();
    const lawfulUse = Boolean(body.lawfulUse);

    if (!accountId) {
      return NextResponse.json(
        { success: false, error: "Registration session missing. Please restart from Step 1." },
        { status: 400 }
      );
    }
    if (!cardName) {
      return NextResponse.json(
        { success: false, field: "cardName", error: "Name on card is required." },
        { status: 400 }
      );
    }
    if (!/^\d{13,19}$/.test(cleanCard)) {
      return NextResponse.json(
        { success: false, field: "cardNumber", error: "Enter the full card number." },
        { status: 400 }
      );
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      return NextResponse.json(
        { success: false, field: "expiry", error: "Use the format MM/YY." },
        { status: 400 }
      );
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      return NextResponse.json(
        { success: false, field: "cvv", error: "Enter the 3 or 4 digit code." },
        { status: 400 }
      );
    }
    if (!lawfulUse) {
      return NextResponse.json(
        { success: false, field: "lawfulUse", error: "Please confirm lawful data usage to continue." },
        { status: 400 }
      );
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(registeredAccounts)
      .where(eq(registeredAccounts.id, accountId))
      .limit(1);

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Registration account not found." },
        { status: 404 }
      );
    }

    const account = rows[0];
    if (!account.emailVerified) {
      return NextResponse.json(
        { success: false, error: "Please verify your email before launching." },
        { status: 403 }
      );
    }

    const now = new Date();
    const cardLast4 = cleanCard.slice(-4);
    const cardBrand = detectCardBrand(cleanCard);

    const [updated] = await db
      .update(registeredAccounts)
      .set({
        cardHolderName: cardName,
        cardLast4,
        cardBrand,
        cardExpiry: expiry,
        gstNumber: gst,
        lawfulUseAccepted: true,
        status: "active",
        currentStep: 7,
        launchedAt: now,
        updatedAt: now
      })
      .where(eq(registeredAccounts.id, account.id))
      .returning();

    // Sync newly launched business into company_profiles (best-effort)
    try {
      if (updated.businessName) {
        const industries = updated.targetIndustry
          ? updated.targetIndustry.split(",").map((s) => s.trim()).filter(Boolean)
          : updated.industry
            ? [updated.industry]
            : [];
        const locations = updated.targetLocation
          ? updated.targetLocation.split(",").map((s) => s.trim()).filter(Boolean)
          : updated.country
            ? [updated.country]
            : [];
        const customerTypes = updated.targetTitles
          ? updated.targetTitles.split(",").map((s) => s.trim()).filter(Boolean)
          : [];

        await db.insert(companyProfiles).values({
          name: updated.businessName,
          description: updated.sellDescription || `${updated.businessName} (${updated.industry})`,
          website: updated.website || "",
          targetIndustries: industries,
          targetLocations: locations,
          targetCustomerTypes: customerTypes
        });
      }
    } catch (syncErr) {
      console.warn("Company profile sync skipped:", syncErr?.message || syncErr);
    }

    // Auto-import uploaded CSV rows into prospects table (best-effort)
    let csvImportedCount = 0;
    try {
      if (
        updated.apiInputMethod === "file" &&
        updated.apiFileName &&
        updated.apiFileName.toLowerCase().endsWith(".csv") &&
        updated.apiFileData
      ) {
        const csvRows = parseCsvRowsFromDataUrl(updated.apiFileData);
        for (const r of csvRows) {
          const fullName =
            r.fullname ||
            r.name ||
            `${r.firstname || ""} ${r.lastname || ""}`.trim() ||
            r.company ||
            r.companyname ||
            "";
          if (!fullName) continue;
          const companyName = r.company || r.companyname || r.organization || fullName;
          const email = r.email || r.workemail || r.contactemail || "";
          const phone = r.phone || r.mobile || r.phonenumber || "";
          const title = r.title || r.role || r.designation || "Decision Maker";
          const city = r.city || r.location || "";
          const industry = r.industry || updated.industry || "Other";
          const website = r.website || r.domain || "";
          const hash = crypto
            .createHash("sha256")
            .update(`${updated.id}:${fullName}:${companyName}:${email}`)
            .digest("hex")
            .slice(0, 12);
          const id = `csv_${hash}`;

          const existingRow = await db
            .select({ id: prospects.id })
            .from(prospects)
            .where(eq(prospects.id, id))
            .limit(1);
          if (existingRow.length > 0) continue;

          const nameParts = fullName.split(/\s+/);
          await db.insert(prospects).values({
            id,
            firstName: nameParts[0] || "Contact",
            lastName: nameParts.slice(1).join(" ") || "Lead",
            fullName,
            title,
            seniority: "manager",
            department: "executive",
            city,
            location: city || updated.country || "India",
            country: updated.country || "India",
            linkedinUrl: r.linkedin || r.linkedinurl || "",
            bio: `Imported from ${updated.apiFileName} during registration.`,
            leadSource: "API / CSV Upload",
            intentSignal: `Uploaded via ${updated.apiFileName}`,
            status: "New",
            companyId: `cmp_${id}`,
            companyName,
            companyDomain: website.replace(/^https?:\/\/(www\.)?/i, "").split("/")[0],
            companyWebsite: website,
            companyIndustry: industry,
            companySize: "11-50",
            companyHeadcount: 20,
            companyHeadquarters: city || updated.country || "India",
            techStack: [],
            workEmail: email,
            emailStatus: email ? "verified" : "missing",
            deliverabilityScore: 88,
            phone,
            phoneType: "Business Line",
            phoneStatus: phone ? "valid" : "missing",
            isUnlocked: Boolean(email || phone),
            isSynced: true,
            syncedAt: now
          });
          csvImportedCount += 1;
        }
      }
    } catch (csvErr) {
      console.warn("CSV prospect import skipped:", csvErr?.message || csvErr);
    }

    // Activate the registered user as Super Admin in admin_users & create session cookie
    let sessionToken = null;
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    try {
      const updatedAdmins = await db
        .update(adminUsers)
        .set({
          name: updated.fullName,
          role: ROLES.SUPER_ADMIN,
          isActive: true,
          updatedAt: now
        })
        .where(eq(adminUsers.email, updated.email))
        .returning();

      let adminUser = updatedAdmins[0];
      if (!adminUser) {
        const [found] = await db
          .select()
          .from(adminUsers)
          .where(eq(adminUsers.email, updated.email))
          .limit(1);
        adminUser = found;
      }

      if (adminUser) {
        sessionToken = crypto.randomBytes(32).toString("hex");
        await db.insert(adminSessions).values({
          token: sessionToken,
          adminUserId: adminUser.id,
          role: ROLES.SUPER_ADMIN,
          team: null,
          expiresAt
        });
      }
    } catch (adminErr) {
      console.warn("Super Admin activation/session skipped:", adminErr?.message || adminErr);
    }

    const res = NextResponse.json({
      success: true,
      redirectTo: "/super-admin",
      csvImportedCount,
      message: "Account launched successfully.",
      account: sanitizeAccount(updated)
    });

    if (sessionToken) {
      res.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        expires: expiresAt
      });
    }

    return res;
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to launch account." },
      { status: 500 }
    );
  }
}
