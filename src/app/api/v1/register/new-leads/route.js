import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/db/index";
import { prospects, registeredAccounts } from "@/db/schema";
import { ensureRegistrationTables } from "@/lib/services/registrationService";

function classifySourceKey(leadSource) {
  const s = String(leadSource || "").toLowerCase();
  if (/google|maps/.test(s)) return "maps";
  if (/csv|api|upload/.test(s)) return "api";
  if (/explorer/.test(s)) return "explorer";
  return "db";
}

function extractRating(intentSignal) {
  const match = String(intentSignal || "").match(/Rated\s+(\d+(?:\.\d+)?)\s*★/i);
  return match ? Number(match[1]) : null;
}

export async function GET() {
  try {
    await ensureRegistrationTables();
    const db = getDb();

    const [latestAccounts, prospectRows] = await Promise.all([
      db
        .select()
        .from(registeredAccounts)
        .orderBy(desc(registeredAccounts.updatedAt))
        .limit(1),
      db
        .select()
        .from(prospects)
        .orderBy(desc(prospects.createdAt))
        .limit(200)
    ]);

    const latestAccount = latestAccounts[0] || null;
    const selectedSources =
      latestAccount && Array.isArray(latestAccount.dataSources)
        ? latestAccount.dataSources
        : ["db", "maps", "explorer", "api"];

    const enrichedLeads = prospectRows.map((p) => {
      const sourceKey = classifySourceKey(p.leadSource);
      const rating = extractRating(p.intentSignal);
      return {
        id: p.id,
        fullName: p.fullName,
        title: p.title || "Decision Maker",
        companyName: p.companyName,
        industry: p.companyIndustry || "Other",
        email: p.workEmail || "",
        phone: p.phone || "",
        location: p.location || p.city || "",
        leadSource: p.leadSource || "B2B Database",
        sourceKey,
        rating,
        icpScore: Number(p.deliverabilityScore || 88),
        intentSignal: p.intentSignal || "",
        website: p.companyWebsite || "",
        createdAt: p.createdAt
      };
    });

    const sourceCounts = {
      all: enrichedLeads.length,
      maps: enrichedLeads.filter((l) => l.sourceKey === "maps").length,
      api: enrichedLeads.filter((l) => l.sourceKey === "api").length,
      db: enrichedLeads.filter((l) => l.sourceKey === "db").length,
      explorer: enrichedLeads.filter((l) => l.sourceKey === "explorer").length
    };

    return NextResponse.json({
      success: true,
      selectedSources,
      registration: latestAccount
        ? {
            businessName: latestAccount.businessName || "",
            email: latestAccount.email || "",
            industry: latestAccount.industry || "",
            mapsCategory: latestAccount.mapsCategory || "",
            mapsCity: latestAccount.mapsCity || "",
            apiFileName: latestAccount.apiFileName || "",
            targetIndustry: latestAccount.targetIndustry || "",
            targetLocation: latestAccount.targetLocation || ""
          }
        : null,
      sourceCounts,
      leads: enrichedLeads
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load new leads." },
      { status: 500 }
    );
  }
}
