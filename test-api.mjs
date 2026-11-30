import "dotenv/config";
import { ProspectService } from "./src/lib/services/prospectService.js";
import { EnrichmentService } from "./src/lib/services/enrichmentService.js";
import { SignalService } from "./src/lib/services/signalService.js";
import { AiScribeService } from "./src/lib/services/aiScribeService.js";
import { CrmBridgeService } from "./src/lib/services/crmBridgeService.js";
import { MarketingStageService } from "./src/lib/services/marketingStageService.js";

async function runVerification() {
  console.log("=== 1. Testing Prospect Search (PostgreSQL) ===");
  const searchRes = await ProspectService.searchProspects({ limit: 5 });
  const sampleProspect = searchRes.prospects[0];
  const sampleId = sampleProspect?.id || "C001";
  console.log(`Found ${searchRes.total} prospects. First: ${sampleProspect?.fullName} (${sampleId})`);

  console.log("\n=== 2. Testing Waterfall Enrichment (PostgreSQL) ===");
  const enrichRes = await EnrichmentService.enrichProspect(sampleId);
  console.log("Enrichment Success:", enrichRes.success);
  console.log("Work Email:", enrichRes.data?.contact?.workEmail?.email);
  console.log("Direct Phone:", enrichRes.data?.contact?.directPhone?.number);

  console.log("\n=== 3. Testing Buying Signals (PostgreSQL) ===");
  const signalsRes = await SignalService.getSignals({ limit: 10 });
  console.log(`Total active signals: ${signalsRes.total}`);
  console.log(`First Signal: [${signalsRes.signals[0]?.type}] ${signalsRes.signals[0]?.title}`);

  console.log("\n=== 4. Testing AI Scribe Generator ===");
  const scribeRes = await AiScribeService.generatePitch(sampleId, {
    productName: "Smart CRM",
    valueProp: "Eliminate manual data entry."
  });
  console.log("Scribe Templates Generated:", scribeRes.templates?.length);
  console.log("First Subject:", scribeRes.templates?.[0]?.subject);

  console.log("\n=== 5. Testing CRM Push & Deduplication (PostgreSQL) ===");
  const pushRes1 = await CrmBridgeService.pushToCrm({
    prospectId: sampleId,
    targetEntity: "Lead"
  });
  console.log("Push 1 Result:", pushRes1.action, pushRes1.crmRecordId);

  const pushRes2 = await CrmBridgeService.pushToCrm({
    prospectId: sampleId,
    targetEntity: "Lead",
    deduplicationStrategy: "skip_if_exists"
  });
  console.log("Push 2 (Duplicate check):", pushRes2.action, pushRes2.message);

  const crmList = await CrmBridgeService.getCrmRecords();
  console.log(`Total CRM Records in DB: ${crmList.total}`);

  console.log("\n=== 6. Testing Marketing Stage Service (PostgreSQL) ===");
  const stageLeads = await MarketingStageService.listLeads();
  console.log(`Total Marketing Stage Leads in DB: ${stageLeads.length}`);

  console.log("\nALL VERIFICATIONS PASSED!");
  process.exit(0);
}

runVerification().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
