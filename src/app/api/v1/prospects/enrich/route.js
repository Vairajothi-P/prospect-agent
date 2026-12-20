import { NextResponse } from "next/server";
import { EnrichmentService } from "@/lib/services/enrichmentService";
import { ApiKeyService } from "@/lib/services/apiKeyService";
import { ROLES, getSessionUser } from "@/lib/rbac";
import { logAuditEvent } from "@/lib/audit";

export async function POST(request) {
  const auth = ApiKeyService.validateRequest(request);
  if (!auth.isValid) {
    return NextResponse.json({ success: false, error: auth.error }, { status: auth.status });
  }

  try {
    const currentUser = await getSessionUser();
    if (currentUser && currentUser.role !== ROLES.ADMIN) {
      return NextResponse.json(
        { success: false, error: "Only Admin can unlock or enrich prospects." },
        { status: 403 }
      );
    }
    const body = await request.json().catch(() => ({}));
    const { prospect_id, prospect_ids, requested_fields } = body;

    // Batch enrichment
    if (Array.isArray(prospect_ids) && prospect_ids.length > 0) {
      const batchResult = await EnrichmentService.batchEnrich(prospect_ids);
      if (currentUser) {
        const isMassUnlock = prospect_ids.length >= 5;
        await logAuditEvent({
          user: currentUser,
          action: isMassUnlock ? "mass_unlock" : "unlock_prospect",
          entity: "prospect",
          entityId: prospect_ids.join(","),
          newValue: { count: prospect_ids.length },
          request,
          isSuspicious: isMassUnlock
        });
      }
      return NextResponse.json(batchResult);
    }

    // Single prospect enrichment
    if (!prospect_id) {
      return NextResponse.json(
        { success: false, error: "Missing required parameter 'prospect_id' (or 'prospect_ids' array)." },
        { status: 400 }
      );
    }

    const result = await EnrichmentService.enrichProspect(prospect_id, requested_fields);
    if (!result.success) {
      return NextResponse.json(result, { status: 404 });
    }

    if (currentUser) {
      await logAuditEvent({
        user: currentUser,
        action: "unlock_prospect",
        entity: "prospect",
        entityId: String(prospect_id),
        request
      });
    }

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

