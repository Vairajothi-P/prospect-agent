import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { registeredAccounts } from "@/db/schema";
import {
  ensureRegistrationTables,
  sanitizeAccount
} from "@/lib/services/registrationService";

const VALID_SOURCES = new Set(["db", "maps", "explorer", "api"]);

export async function PATCH(request) {
  try {
    await ensureRegistrationTables();
    const body = await request.json().catch(() => ({}));
    const accountId = String(body.accountId || "").trim();
    const step = Number(body.step || 0);
    const data = body.data || {};

    if (!accountId) {
      return NextResponse.json(
        { success: false, error: "Registration session missing. Please restart from Step 1." },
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
        { success: false, error: "Please verify your email first." },
        { status: 403 }
      );
    }

    const now = new Date();
    let patchFields = null;

    if (step === 3) {
      const biz = String(data.biz || "").trim();
      const nosite = Boolean(data.nosite);
      const site = nosite ? "" : String(data.site || "").trim();
      const industry = String(data.industry || "").trim();
      const country = String(data.country || "India").trim();
      const teamSize = String(data.teamSize || "").trim();
      const sell = String(data.sell || "").trim();

      if (!biz) {
        return NextResponse.json(
          { success: false, field: "biz", error: "Business name is required." },
          { status: 400 }
        );
      }
      if (!nosite && !site) {
        return NextResponse.json(
          { success: false, field: "site", error: "Enter your website, or tick the box below." },
          { status: 400 }
        );
      }
      if (!industry) {
        return NextResponse.json(
          { success: false, field: "industry", error: "Industry is required." },
          { status: 400 }
        );
      }
      if (!teamSize) {
        return NextResponse.json(
          { success: false, field: "teamSize", error: "Pick your team size." },
          { status: 400 }
        );
      }

      patchFields = {
        businessName: biz,
        website: site,
        noWebsite: nosite,
        industry,
        country,
        teamSize,
        sellDescription: sell,
        currentStep: Math.max(Number(account.currentStep || 3), 4),
        updatedAt: now
      };
    } else if (step === 4) {
      const rawSources = Array.isArray(data.sources) ? data.sources : [];
      const sources = Array.from(
        new Set(rawSources.map((s) => String(s || "").trim()).filter((s) => VALID_SOURCES.has(s)))
      );

      if (sources.length === 0) {
        return NextResponse.json(
          { success: false, field: "sources", error: "Choose at least one data source to continue." },
          { status: 400 }
        );
      }

      patchFields = {
        dataSources: sources,
        currentStep: Math.max(Number(account.currentStep || 4), 5),
        updatedAt: now
      };
    } else if (step === 5) {
      const sources = Array.isArray(account.dataSources) ? account.dataSources : [];
      const hasSource = (...ids) => ids.some((id) => sources.includes(id));

      const titles = String(data.titles || "").trim();
      const targetSeniorities = Array.isArray(data.targetSeniorities)
        ? data.targetSeniorities.map((s) => String(s || "").trim()).filter(Boolean)
        : [];
      const targetIndustry = String(data.targetIndustry || "").trim();
      const targetSize = String(data.targetSize || "Any size").trim();
      const targetTier = String(data.targetTier || "Any tier").trim();
      const targetLocation = String(data.targetLocation || "").trim();
      const contactNeeds = Array.isArray(data.contactNeeds)
        ? data.contactNeeds.map((s) => String(s || "").trim()).filter(Boolean)
        : ["Verified email"];
      const startLeadsVolume = String(data.startLeadsVolume || "Up to 500").trim();
      const category = String(data.category || "").trim();
      const city = String(data.city || "").trim();
      const mapsOnlyOpen = data.mapsOnlyOpen !== undefined ? Boolean(data.mapsOnlyOpen) : true;
      const mapsSkipChains = Boolean(data.mapsSkipChains);
      const onlyWithWebsite = Boolean(data.onlyWithWebsite);
      const minRating = String(data.minRating || "Any").trim();
      const mapsMinReviews = String(data.mapsMinReviews || "Any").trim();
      const mapsContactNeeds = Array.isArray(data.mapsContactNeeds)
        ? data.mapsContactNeeds.map((s) => String(s || "").trim()).filter(Boolean)
        : ["Phone number"];
      const useCase = String(data.useCase || "").trim();
      const devEmail = String(data.devEmail || "").trim();
      const apiDataType = String(data.apiDataType || "").trim();
      const apiOutputFields = Array.isArray(data.apiOutputFields)
        ? data.apiOutputFields.map((s) => String(s || "").trim()).filter(Boolean)
        : ["Verified email"];
      const apiDestination = String(data.apiDestination || "").trim();
      const apiInputMethod = data.apiInputMethod === "api_key" ? "api_key" : "file";
      const apiFileName = String(data.apiFileName || "").trim();
      const apiFileSize = Number(data.apiFileSize || 0);
      const apiFileType = String(data.apiFileType || "").trim();
      const apiFileData = String(data.apiFileData || "");
      const apiMatchBy = String(data.apiMatchBy || "Company domain").trim();
      const apiSkipDuplicates = data.apiSkipDuplicates !== undefined ? Boolean(data.apiSkipDuplicates) : true;
      const apiEnv = data.apiEnv === "Live" ? "Live" : "Test";
      const apiWebhookUrl = String(data.apiWebhookUrl || "").trim();
      const apiKey = String(data.apiKey || "").trim();
      const apiConsent = Boolean(data.apiConsent);
      const emailLang = String(data.emailLang || "English").trim();
      const dailyLimit = Math.min(1000, Math.max(50, Number(data.dailyLimit || 200)));
      const monthlyVolume = String(data.monthlyVolume || "Under 1,000").trim();

      if (hasSource("db", "explorer")) {
        if (!titles) {
          return NextResponse.json(
            { success: false, field: "titles", error: "Job titles to target are required." },
            { status: 400 }
          );
        }
        if (!targetIndustry) {
          return NextResponse.json(
            { success: false, field: "targetIndustry", error: "Target industry is required." },
            { status: 400 }
          );
        }
        if (!targetLocation) {
          return NextResponse.json(
            { success: false, field: "targetLocation", error: "Countries or cities are required." },
            { status: 400 }
          );
        }
      }

      if (hasSource("maps")) {
        if (!category) {
          return NextResponse.json(
            { success: false, field: "category", error: "Business category is required." },
            { status: 400 }
          );
        }
        if (!city) {
          return NextResponse.json(
            { success: false, field: "city", error: "City or area is required." },
            { status: 400 }
          );
        }
      }

      if (hasSource("api")) {
        if (!useCase) {
          return NextResponse.json(
            { success: false, field: "useCase", error: "Choose what you will build." },
            { status: 400 }
          );
        }
        if (!apiDataType) {
          return NextResponse.json(
            { success: false, field: "apiDataType", error: "Pick the type of data you need." },
            { status: 400 }
          );
        }
        if (apiInputMethod === "file" && !apiFileName && !account.apiFileName) {
          return NextResponse.json(
            { success: false, field: "apiFile", error: "Upload a file to continue." },
            { status: 400 }
          );
        }
        if (apiInputMethod === "file" && apiFileSize > 5 * 1024 * 1024) {
          return NextResponse.json(
            { success: false, field: "apiFile", error: "File size must be under 5 MB." },
            { status: 400 }
          );
        }
        if (
          apiInputMethod === "api_key" &&
          apiWebhookUrl &&
          !/^https:\/\/.+\..+/.test(apiWebhookUrl)
        ) {
          return NextResponse.json(
            { success: false, field: "apiWebhookUrl", error: "Enter a valid https:// URL." },
            { status: 400 }
          );
        }
        if (!apiConsent) {
          return NextResponse.json(
            { success: false, field: "apiConsent", error: "Please tick this to continue." },
            { status: 400 }
          );
        }
      }

      patchFields = {
        targetTitles: titles,
        targetSeniorities,
        targetIndustry,
        targetSize,
        targetTier,
        targetLocation,
        contactNeeds,
        startLeadsVolume,
        mapsCategory: category,
        mapsCity: city,
        mapsOnlyOpen,
        mapsSkipChains,
        mapsOnlyWithWebsite: onlyWithWebsite,
        mapsMinRating: minRating,
        mapsMinReviews,
        mapsContactNeeds,
        apiUseCase: useCase,
        apiDevEmail: devEmail,
        apiDataType,
        apiOutputFields,
        apiDestination,
        apiInputMethod,
        apiFileName: apiInputMethod === "file" ? (apiFileName || account.apiFileName || "") : "",
        apiFileSize: apiInputMethod === "file" ? (apiFileSize || account.apiFileSize || 0) : 0,
        apiFileType: apiInputMethod === "file" ? (apiFileType || account.apiFileType || "") : "",
        apiFileData: apiInputMethod === "file" ? (apiFileData || account.apiFileData || "") : "",
        apiMatchBy,
        apiSkipDuplicates,
        apiEnv,
        apiWebhookUrl,
        apiKey: apiInputMethod === "api_key" ? apiKey : "",
        apiConsent,
        emailLanguage: emailLang,
        dailyEmailLimit: dailyLimit,
        monthlyVolume,
        currentStep: Math.max(Number(account.currentStep || 5), 6),
        updatedAt: now
      };
    } else {
      return NextResponse.json(
        { success: false, error: "Invalid onboarding step." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(registeredAccounts)
      .set(patchFields)
      .where(eq(registeredAccounts.id, account.id))
      .returning();

    return NextResponse.json({
      success: true,
      account: sanitizeAccount(updated)
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to save registration step." },
      { status: 500 }
    );
  }
}
