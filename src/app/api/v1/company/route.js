import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { companyProfiles, products } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";

function formatCompanyProfile(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    description: row.description || "",
    website: row.website || "",
    targetIndustries: Array.isArray(row.targetIndustries) ? row.targetIndustries : [],
    targetLocations: Array.isArray(row.targetLocations) ? row.targetLocations : [],
    targetCustomerTypes: Array.isArray(row.targetCustomerTypes) ? row.targetCustomerTypes : []
  };
}

function formatProduct(row) {
  return {
    id: row.id,
    companyProfileId: row.companyProfileId,
    name: row.name,
    category: row.category || "B2B Solution",
    description: row.description || "",
    targetIndustries: Array.isArray(row.targetIndustries) ? row.targetIndustries : [],
    targetRoles: Array.isArray(row.targetRoles) ? row.targetRoles : [],
    isActive: Boolean(row.isActive)
  };
}

async function loadCompanyAndProducts(db) {
  const profileRows = await db
    .select()
    .from(companyProfiles)
    .orderBy(asc(companyProfiles.id))
    .limit(1);
  const profile = profileRows[0] || null;

  const productRows = profile
    ? await db
        .select()
        .from(products)
        .where(eq(products.companyProfileId, profile.id))
        .orderBy(asc(products.createdAt))
    : await db.select().from(products).orderBy(asc(products.createdAt));

  const formattedProducts = productRows.map(formatProduct);
  let activeProductIds = formattedProducts.filter((p) => p.isActive).map((p) => p.id);
  if (activeProductIds.length === 0 && formattedProducts.length > 0) {
    activeProductIds = [formattedProducts[0].id];
  }

  return {
    companyProfile: formatCompanyProfile(profile),
    products: formattedProducts,
    activeProductIds
  };
}

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const db = getDb();
    const data = await loadCompanyAndProducts(db);
    return NextResponse.json({ success: true, ...data });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load company profile" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    await ensureDatabaseSeeded();
    const db = getDb();
    const body = await request.json().catch(() => ({}));
    const incomingProfile = body.companyProfile || body;
    const incomingProducts = body.products;
    const incomingActiveIds = Array.isArray(body.activeProductIds) ? body.activeProductIds : null;

    const existingProfiles = await db
      .select()
      .from(companyProfiles)
      .orderBy(asc(companyProfiles.id))
      .limit(1);

    let profileId;
    const profilePayload = {
      name: String(incomingProfile?.name || "Smart CRM").trim() || "Smart CRM",
      description: String(incomingProfile?.description || "").trim(),
      website: String(incomingProfile?.website || "").trim(),
      targetIndustries: Array.isArray(incomingProfile?.targetIndustries)
        ? incomingProfile.targetIndustries
        : [],
      targetLocations: Array.isArray(incomingProfile?.targetLocations)
        ? incomingProfile.targetLocations
        : [],
      targetCustomerTypes: Array.isArray(incomingProfile?.targetCustomerTypes)
        ? incomingProfile.targetCustomerTypes
        : [],
      updatedAt: new Date()
    };

    if (existingProfiles.length > 0) {
      profileId = existingProfiles[0].id;
      await db
        .update(companyProfiles)
        .set(profilePayload)
        .where(eq(companyProfiles.id, profileId));
    } else {
      const [inserted] = await db
        .insert(companyProfiles)
        .values(profilePayload)
        .returning();
      profileId = inserted.id;
    }

    // Optional full products replacement (used when loading presets)
    if (Array.isArray(incomingProducts) && incomingProducts.length > 0) {
      const activeSet = new Set(incomingActiveIds || incomingProducts.map((p) => p.id));
      await db.delete(products).where(eq(products.companyProfileId, profileId));
      await db.insert(products).values(
        incomingProducts.map((p) => ({
          id: String(p.id || `prod_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`),
          companyProfileId: profileId,
          name: String(p.name || "Untitled Product").trim(),
          category: String(p.category || "B2B Solution").trim(),
          description: String(p.description || "").trim(),
          targetIndustries: Array.isArray(p.targetIndustries) && p.targetIndustries.length > 0
            ? p.targetIndustries
            : ["Software & SaaS"],
          targetRoles: Array.isArray(p.targetRoles) && p.targetRoles.length > 0
            ? p.targetRoles
            : ["VP of Revenue Operations"],
          isActive: activeSet.has(p.id)
        }))
      );
    } else if (incomingActiveIds && incomingActiveIds.length > 0) {
      const activeSet = new Set(incomingActiveIds);
      const currentProducts = await db
        .select()
        .from(products)
        .where(eq(products.companyProfileId, profileId));
      for (const p of currentProducts) {
        const shouldBeActive = activeSet.has(p.id);
        if (p.isActive !== shouldBeActive) {
          await db
            .update(products)
            .set({ isActive: shouldBeActive, updatedAt: new Date() })
            .where(eq(products.id, p.id));
        }
      }
    }

    const data = await loadCompanyAndProducts(db);
    return NextResponse.json({ success: true, ...data });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update company profile" },
      { status: 500 }
    );
  }
}
