import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { adminEmailDrafts } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const db = getDb();
    const drafts = await db
      .select()
      .from(adminEmailDrafts)
      .orderBy(desc(adminEmailDrafts.updatedAt));
    return NextResponse.json({ success: true, drafts });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load email drafts" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await ensureDatabaseSeeded();
    const body = await request.json().catch(() => ({}));
    const stage = body.stage === "sales" ? "sales" : "marketing";
    const subject = String(body.subject || "").trim() || "(No Subject)";
    const draftBody = String(body.body || "").trim();

    const db = getDb();
    const id = `dft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const [created] = await db
      .insert(adminEmailDrafts)
      .values({
        id,
        stage,
        subject,
        body: draftBody
      })
      .returning();

    return NextResponse.json({ success: true, draft: created });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create draft" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    await ensureDatabaseSeeded();
    const body = await request.json().catch(() => ({}));
    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Draft id is required" },
        { status: 400 }
      );
    }

    const stage = body.stage === "sales" ? "sales" : "marketing";
    const subject = String(body.subject || "").trim() || "(No Subject)";
    const draftBody = String(body.body || "").trim();

    const db = getDb();
    const [updated] = await db
      .update(adminEmailDrafts)
      .set({
        stage,
        subject,
        body: draftBody,
        updatedAt: new Date()
      })
      .where(eq(adminEmailDrafts.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Draft not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, draft: updated });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update draft" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    await ensureDatabaseSeeded();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Draft id is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    await db.delete(adminEmailDrafts).where(eq(adminEmailDrafts.id, id));
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to delete draft" },
      { status: 500 }
    );
  }
}
