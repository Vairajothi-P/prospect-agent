import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { companyProfiles, products } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";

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

async function getPrimaryProfileId(db) {
  const rows = await db
    .select({ id: companyProfiles.id })
    .from(companyProfiles)
    .orderBy(asc(companyProfiles.id))
    .limit(1);
  return rows[0]?.id ?? null;
}

async function loadProductsState(db, profileId) {
  const rows = profileId
    ? await db
        .select()
        .from(products)
        .where(eq(products.companyProfileId, profileId))
        .orderBy(asc(products.createdAt))
    : await db.select().from(products).orderBy(asc(products.createdAt));

  const list = rows.map(formatProduct);
  let activeProductIds = list.filter((p) => p.isActive).map((p) => p.id);
  if (activeProductIds.length === 0 && list.length > 0) {
    activeProductIds = [list[0].id];
  }
  return { products: list, activeProductIds };
}

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const db = getDb();
    const profileId = await getPrimaryProfileId(db);
    const state = await loadProductsState(db, profileId);
    return NextResponse.json({ success: true, ...state });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load products" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await ensureDatabaseSeeded();
    const db = getDb();
    const body = await request.json().catch(() => ({}));
    const name = String(body.name || "").trim();

    if (!name) {
      return NextResponse.json(
        { success: false, error: "Product name is required." },
        { status: 400 }
      );
    }

    const profileId = await getPrimaryProfileId(db);
    const id = String(body.id || `prod_${Date.now()}`);

    const [created] = await db
      .insert(products)
      .values({
        id,
        companyProfileId: profileId,
        name,
        category: String(body.category || "B2B Solution").trim() || "B2B Solution",
        description: String(body.description || "").trim(),
        targetIndustries:
          Array.isArray(body.targetIndustries) && body.targetIndustries.length > 0
            ? body.targetIndustries
            : ["Software & SaaS"],
        targetRoles:
          Array.isArray(body.targetRoles) && body.targetRoles.length > 0
            ? body.targetRoles
            : ["VP of Revenue Operations"],
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true
      })
      .returning();

    const state = await loadProductsState(db, profileId);
    return NextResponse.json({ success: true, product: formatProduct(created), ...state });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create product" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    await ensureDatabaseSeeded();
    const db = getDb();
    const body = await request.json().catch(() => ({}));
    const profileId = await getPrimaryProfileId(db);

    // Bulk activeProductIds toggle
    if (Array.isArray(body.activeProductIds)) {
      const activeSet = new Set(body.activeProductIds);
      const currentRows = await db
        .select()
        .from(products)
        .orderBy(asc(products.createdAt));

      if (currentRows.length > 0) {
        const hasMatch = currentRows.some((r) => activeSet.has(r.id));
        const effectiveSet = hasMatch ? activeSet : new Set([currentRows[0].id]);
        for (const r of currentRows) {
          const nextActive = effectiveSet.has(r.id);
          if (r.isActive !== nextActive) {
            await db
              .update(products)
              .set({ isActive: nextActive, updatedAt: new Date() })
              .where(eq(products.id, r.id));
          }
        }
      }

      const state = await loadProductsState(db, profileId);
      return NextResponse.json({ success: true, ...state });
    }

    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Product id is required." },
        { status: 400 }
      );
    }

    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json(
        { success: false, error: "Product name is required." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(products)
      .set({
        name,
        category: String(body.category || "B2B Solution").trim() || "B2B Solution",
        description: String(body.description || "").trim(),
        targetIndustries:
          Array.isArray(body.targetIndustries) && body.targetIndustries.length > 0
            ? body.targetIndustries
            : ["Software & SaaS"],
        targetRoles:
          Array.isArray(body.targetRoles) && body.targetRoles.length > 0
            ? body.targetRoles
            : ["VP of Revenue Operations"],
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        updatedAt: new Date()
      })
      .where(eq(products.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Product not found." },
        { status: 404 }
      );
    }

    const state = await loadProductsState(db, profileId);
    return NextResponse.json({ success: true, product: formatProduct(updated), ...state });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    await ensureDatabaseSeeded();
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const body = await request.json().catch(() => ({}));
    const id = String(searchParams.get("id") || body.id || "").trim();

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Product id is required." },
        { status: 400 }
      );
    }

    const profileId = await getPrimaryProfileId(db);
    const current = await loadProductsState(db, profileId);
    if (current.products.length <= 1) {
      return NextResponse.json(
        { success: false, error: "A company must have at least one product or service listed." },
        { status: 400 }
      );
    }

    await db.delete(products).where(eq(products.id, id));

    const nextState = await loadProductsState(db, profileId);
    if (
      nextState.products.length > 0 &&
      nextState.products.every((p) => !p.isActive)
    ) {
      await db
        .update(products)
        .set({ isActive: true, updatedAt: new Date() })
        .where(eq(products.id, nextState.products[0].id));
      nextState.products[0].isActive = true;
      nextState.activeProductIds = [nextState.products[0].id];
    }

    return NextResponse.json({ success: true, ...nextState });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to delete product" },
      { status: 500 }
    );
  }
}
