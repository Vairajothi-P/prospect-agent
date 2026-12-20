import { NextResponse } from "next/server";

function normalizeDomain(rawUrl) {
  return String(rawUrl || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .split("/")[0]
    .split("?")[0]
    .toLowerCase();
}

function titleCaseCompany(domain) {
  const base = domain.split(".")[0] || "Company";
  return base
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function resolveUrl(href, domain) {
  if (!href) return "";
  const clean = href.trim();
  if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
  if (clean.startsWith("//")) return `https:${clean}`;
  if (clean.startsWith("/")) return `https://${domain}${clean}`;
  return `https://${domain}/${clean}`;
}

function hashDomain(domain) {
  let h = 0;
  for (let i = 0; i < domain.length; i += 1) {
    h = (h * 31 + domain.charCodeAt(i)) >>> 0;
  }
  return h;
}

const INDUSTRY_PROFILES = [
  {
    key: "sales_ai",
    match: /(lead|prospect|sdr|outreach|email|crm|sales|pipeline|cold|b2b|apollo|explee)/i,
    keywords: [
      "ai sdr",
      "lead generation",
      "outbound automation",
      "b2b prospecting",
      "email outreach",
      "buyer intent",
      "pipeline growth",
      "sales intelligence"
    ],
    competitors: [
      "apollo.io",
      "clay.com",
      "instantly.ai",
      "smartlead.ai",
      "artisan.co",
      "11x.ai",
      "lemlist.com",
      "amplemarket.com",
      "outreach.io",
      "salesloft.com",
      "zoominfo.com",
      "lusha.com",
      "reply.io",
      "woodpecker.co",
      "la-growth-machine.com"
    ],
    searches: (name) => [
      `${name} alternatives`,
      "AI SDR outbound lead generation",
      "automated B2B email prospecting"
    ],
    campaigns: [
      {
        name: "B2B SaaS Founders",
        count: "3.4K",
        marketSharePct: 28,
        description: "Scale outbound pipeline without hiring a large manual SDR team",
        pain: "High CAC and slow manual prospecting cycles",
        criteria: ["10-100 employees", "Selling B2B SaaS", "Active hiring in GTM"],
        sampleCompanies: ["Linear", "Raycast", "PostHog"]
      },
      {
        name: "RevOps & Sales Leaders",
        count: "2.1K",
        marketSharePct: 22,
        description: "Consolidate enrichment, intent signals, and multi-channel sequencing",
        pain: "Fragmented sales stack and low reply rates",
        criteria: ["VP Sales / Head of Growth", "Using HubSpot or Salesforce", "Outbound motion"],
        sampleCompanies: ["Vanta", "Gong", "Clari"]
      },
      {
        name: "B2B Growth Agencies",
        count: "1.6K",
        marketSharePct: 18,
        description: "Launch high-converting client lead campaigns in minutes",
        pain: "Managing deliverability and research across client accounts",
        criteria: ["Lead-gen agency", "Multi-client outreach", "Needs verified data"],
        sampleCompanies: ["Belkins", "CIENCE", "Martal Group"]
      }
    ]
  },
  {
    key: "devtools",
    match: /(database|postgres|supabase|api|sdk|cloud|deploy|serverless|auth|developer|code|git)/i,
    keywords: [
      "developer platform",
      "managed postgres",
      "cloud backend",
      "serverless api",
      "authentication",
      "realtime sync",
      "edge functions",
      "open source"
    ],
    competitors: [
      "firebase.google.com",
      "neon.tech",
      "planetscale.com",
      "appwrite.io",
      "convex.dev",
      "turso.tech",
      "nhost.io",
      "vercel.com",
      "render.com",
      "railway.app",
      "upstash.com",
      "xata.io",
      "hasura.io",
      "clerk.com",
      "auth0.com"
    ],
    searches: (name) => [
      `${name} vs Firebase`,
      "managed Postgres backend for apps",
      "serverless developer database"
    ],
    campaigns: [
      {
        name: "AI & SaaS Startups",
        count: "4.8K",
        marketSharePct: 34,
        description: "Ship production apps fast with managed auth, database, and storage",
        pain: "Slow DevOps setup delaying product launch",
        criteria: ["Seed to Series A", "Full-stack TypeScript/React", "Fast iteration"],
        sampleCompanies: ["Vercel", "Resend", "Cal.com"]
      },
      {
        name: "Engineering Teams",
        count: "2.6K",
        marketSharePct: 24,
        description: "Replace brittle self-hosted infrastructure with scalable cloud primitives",
        pain: "High maintenance overhead on database scaling",
        criteria: ["CTO / VP Engineering", "50-500 employees", "High API traffic"],
        sampleCompanies: ["Retool", "Loom", "Figma"]
      },
      {
        name: "Digital Product Studios",
        count: "1.9K",
        marketSharePct: 16,
        description: "Standardize client app backends with predictable pricing and security",
        pain: "Rebuilding auth and CRUD APIs for every client",
        criteria: ["Software consultancy", "Multi-app delivery", "SOC2 requirements"],
        sampleCompanies: ["Thoughtbot", "Ueno", "Metalab"]
      }
    ]
  },
  {
    key: "fintech",
    match: /(payment|billing|fintech|invoice|stripe|checkout|bank|payroll|treasury|tax)/i,
    keywords: [
      "payment infrastructure",
      "global checkout",
      "subscription billing",
      "fraud prevention",
      "merchant api",
      "embedded finance",
      "revenue recognition",
      "payout automation"
    ],
    competitors: [
      "adyen.com",
      "paddle.com",
      "razorpay.com",
      "braintreepayments.com",
      "checkout.com",
      "square.com",
      "chargebee.com",
      "recurly.com",
      "lemonsqueezy.com",
      "wise.com",
      "airwallex.com",
      "mollie.com",
      "paystack.com",
      "klarna.com",
      "plaid.com"
    ],
    searches: (name) => [
      `${name} pricing & fees`,
      "global SaaS subscription billing API",
      "online payment gateway for platforms"
    ],
    campaigns: [
      {
        name: "Global SaaS Companies",
        count: "3.9K",
        marketSharePct: 32,
        description: "Automate recurring billing, tax compliance, and multi-currency checkout",
        pain: "Failed renewals and complex international tax rules",
        criteria: ["Recurring revenue model", "Global customer base", "CFO / Finance Ops"],
        sampleCompanies: ["Notion", "Atlassian", "Slack"]
      },
      {
        name: "E-Commerce Marketplaces",
        count: "2.7K",
        marketSharePct: 25,
        description: "Split payouts cleanly across vendors with built-in KYC and fraud checks",
        pain: "Manual vendor reconciliation and chargeback losses",
        criteria: ["Multi-vendor platform", "High GMV", "Marketplace ops"],
        sampleCompanies: ["Shopify", "Instacart", "DoorDash"]
      },
      {
        name: "High-Growth Fintechs",
        count: "1.4K",
        marketSharePct: 15,
        description: "Embed compliant financial accounts and instant payouts via API",
        pain: "Long banking partner onboarding timelines",
        criteria: ["Series A-C", "Embedded payments", "Product/Platform lead"],
        sampleCompanies: ["Ramp", "Brex", "Mercury"]
      }
    ]
  }
];

const DEFAULT_PROFILE = {
  key: "ai_transformation",
  keywords: [
    "ai transformation",
    "agentic orchestration",
    "workflow automation",
    "digital innovation",
    "predictive analytics",
    "enterprise ai",
    "b2b automation",
    "data strategy"
  ],
  competitors: [
    "heedaisolutions.com",
    "datadice.io",
    "spaik.io",
    "metamize.me",
    "sensified.ai",
    "prozessx.com",
    "digirise.ai",
    "kensaai.org",
    "lynakor.ai",
    "transform2scale.com",
    "relevanceai.com",
    "lindy.ai",
    "zapier.com",
    "make.com",
    "n8n.io"
  ],
  searches: (name) => [
    `${name} AI solutions`,
    "agentic AI orchestration platform",
    "enterprise workflow automation"
  ],
  campaigns: [
    {
      name: "Growth-stage startups",
      count: "2.0K",
      marketSharePct: 12,
      description: "Build scalable workflows, support rapid hiring, and keep growth ops aligned",
      pain: "Growth outpaces internal systems",
      criteria: ["Rapid team expansion", "Cross-team workflow gaps", "Founder wants leverage"],
      sampleCompanies: ["Buildforce", "Homeward", "ZenBusiness"]
    },
    {
      name: "SMB founders",
      count: "2.2K",
      marketSharePct: 30,
      description: "Launch AI automation, fix manual bottlenecks, and scale growth",
      pain: "Growth stalls on repetitive manual work",
      criteria: ["Owner-led business", "Rapid growth goals", "Few internal specialists"],
      sampleCompanies: ["Apex Partners", "OrthoSync", "Mole Street"]
    },
    {
      name: "Mid-market CEOs",
      count: "1.2K",
      marketSharePct: 15,
      description: "Implement AI strategy, align teams, and accelerate enterprise growth",
      pain: "Need transformation without building a large internal AI team",
      criteria: ["Executive-led change", "Multiple departments involved", "Seeking strategic lift"],
      sampleCompanies: ["Sage Loans", "Aletheia Digital", "Curbio"]
    }
  ]
};

async function fetchWebsiteContext(domain) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`https://${domain}`, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml"
      }
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const html = (await res.text()).slice(0, 120000);

    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const descMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i) ||
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
    const ogSiteMatch = html.match(
      /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i
    );
    const kwMatch = html.match(
      /<meta[^>]+name=["']keywords["'][^>]+content=["']([^"']+)["']/i
    );

    // Extract icon / logo URL from live HTML
    const appleIcon = html.match(
      /<link[^>]+rel=["'][^"']*apple-touch-icon[^"']*["'][^>]+href=["']([^"']+)["']/i
    );
    const iconLink =
      html.match(/<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]+href=["']([^"']+)["']/i) ||
      html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["'][^"']*icon[^"']*["']/i);
    const rawIcon = appleIcon?.[1] || iconLink?.[1] || "";
    const logoUrl = rawIcon ? resolveUrl(rawIcon, domain) : "";

    // Extract H1 & H2 headings for live product bullets
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    const h2Matches = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)]
      .map((m) => m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())
      .filter((t) => t.length >= 12 && t.length <= 120)
      .slice(0, 4);

    // Extract founding year from copyright if present
    const copyYearMatch = html.match(/(?:©|&copy;|copyright)\s*(20\d{2}|19\d{2})/i);

    // Extract JSON-LD metadata if present
    let jsonLd = {};
    const ldMatches = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    for (const m of ldMatches) {
      try {
        const parsed = JSON.parse(m[1]);
        const obj = Array.isArray(parsed) ? parsed[0] : parsed;
        if (obj && typeof obj === "object") {
          jsonLd = { ...jsonLd, ...obj };
        }
      } catch {
        // ignore invalid JSON-LD
      }
    }

    const textSnippet = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 2500);

    return {
      title: titleMatch ? titleMatch[1].trim() : "",
      siteName: ogSiteMatch ? ogSiteMatch[1].trim() : "",
      description: descMatch ? descMatch[1].trim() : "",
      keywordsMeta: kwMatch ? kwMatch[1].trim() : "",
      logoUrl,
      h1: h1Match ? h1Match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "",
      h2s: h2Matches,
      foundedYear: jsonLd.foundingDate
        ? String(jsonLd.foundingDate).slice(0, 4)
        : copyYearMatch?.[1] || "",
      locationHint:
        jsonLd.address?.addressLocality ||
        jsonLd.address?.addressCountry ||
        "",
      employeesHint: jsonLd.numberOfEmployees?.value
        ? String(jsonLd.numberOfEmployees.value)
        : "",
      textSnippet
    };
  } catch {
    return null;
  }
}

function buildDynamicAnalysis(domain, meta) {
  const h = hashDomain(domain);
  const companyName =
    meta?.siteName ||
    (meta?.title
      ? meta.title.split(/[|\-–—:]/)[0].trim().slice(0, 42)
      : "") ||
    titleCaseCompany(domain);

  const summary =
    meta?.description && meta.description.length > 20
      ? meta.description.slice(0, 170)
      : meta?.h1 && meta.h1.length > 15
        ? `${companyName}: ${meta.h1.slice(0, 140)}`
        : `${companyName} delivers modern B2B automation, intelligence, and workflow solutions for growing teams.`;

  const combinedText = `${domain} ${meta?.title || ""} ${meta?.description || ""} ${meta?.h1 || ""} ${meta?.textSnippet || ""}`;
  const matchedProfile =
    INDUSTRY_PROFILES.find((p) => p.match.test(combinedText)) || DEFAULT_PROFILE;

  const metaKeywords = meta?.keywordsMeta
    ? meta.keywordsMeta
        .split(",")
        .map((k) => k.trim().toLowerCase())
        .filter((k) => k.length >= 3 && k.length <= 32)
        .slice(0, 8)
    : [];

  const empOptions = ["19", "32", "48", "85", "140", "220"];
  const locOptions = ["United States", "San Francisco, US", "London, UK", "Remote • Global", "Austin, US"];
  const trafficVal = `${8 + (h % 45)}K/mo ▲ ${6 + (h % 14)}%`;
  const series = Array.from({ length: 9 }, (_, i) => 16 + ((h + i * 19) % 78));

  const bullets =
    meta?.h2s && meta.h2s.length >= 3
      ? meta.h2s.slice(0, 3)
      : [
          meta?.h1 && meta.h1.length > 12
            ? meta.h1.slice(0, 95)
            : `Core ${companyName} automation & intelligence platform`,
          summary.slice(0, 95),
          `Built for teams looking to scale outcomes with ${companyName}`
        ];

  return {
    domain,
    companyName,
    logoUrl: meta?.logoUrl || "",
    faviconUrl: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`,
    summary,
    employees: meta?.employeesHint || empOptions[h % empOptions.length],
    location: meta?.locationHint || locOptions[h % locOptions.length],
    founded: meta?.foundedYear || String(2018 + (h % 6)),
    traffic: trafficVal,
    monthlyTrafficSeries: series,
    keywords: metaKeywords.length >= 4 ? metaKeywords : matchedProfile.keywords,
    product: {
      headline:
        meta?.h1 && meta.h1.length > 10 && meta.h1.length < 90
          ? meta.h1
          : `${companyName} — ${matchedProfile.keywords[0]} & ${matchedProfile.keywords[1]}`,
      bullets
    },
    buyerSearches: matchedProfile.searches(companyName),
    competitors: matchedProfile.competitors.filter((c) => c !== domain),
    campaigns: matchedProfile.campaigns
  };
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const domain = normalizeDomain(body.url || "");

    if (!domain || !domain.includes(".")) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid website URL (e.g., pibitech.com)." },
        { status: 400 }
      );
    }

    const meta = await fetchWebsiteContext(domain);
    const analysis = buildDynamicAnalysis(domain, meta);
    let llmUsed = false;

    const ollamaUrl = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
    const ollamaModel = process.env.OLLAMA_CHAT_MODEL || "llama3.1:latest";

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      const prompt = `You are a B2B GTM market intelligence analyst.
Analyze the company website "${domain}".
Website Title: "${meta?.title || analysis.companyName}"
Meta Description: "${meta?.description || analysis.summary}"
Headline: "${meta?.h1 || ""}"
Website Text Excerpt: "${meta?.textSnippet || ""}"

Return ONLY valid JSON matching this exact schema:
{
  "companyName": "short company name",
  "summary": "1-2 sentence description under 160 chars",
  "employees": "estimated headcount number string like 19 or 120",
  "location": "City or Country",
  "founded": "4-digit year like 2021",
  "traffic": "monthly traffic string like 14K/mo ▲ 10%",
  "keywords": ["8 short lowercase industry keywords"],
  "productHeadline": "concise value proposition headline",
  "bullets": ["3 concise product value bullets"],
  "buyerSearches": ["3 short search phrases buyers type into Google"],
  "competitors": ["12 realistic competitor website domains like example.com"],
  "campaigns": [
    {
      "name": "Target Segment 1",
      "count": "2.0K",
      "marketSharePct": 12,
      "description": "short segment value pitch",
      "pain": "core buyer pain point",
      "criteria": ["3 short qualification criteria"],
      "sampleCompanies": ["3 example company names"]
    },
    { "name": "Target Segment 2", "count": "2.2K", "marketSharePct": 30, "description": "...", "pain": "...", "criteria": ["...","...","..."], "sampleCompanies": ["...","...","..."] },
    { "name": "Target Segment 3", "count": "1.2K", "marketSharePct": 15, "description": "...", "pain": "...", "criteria": ["...","...","..."], "sampleCompanies": ["...","...","..."] }
  ]
}`;

      const aiRes = await fetch(`${ollamaUrl.replace(/\/+$/, "")}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          model: ollamaModel,
          prompt,
          stream: false,
          format: "json"
        })
      });
      clearTimeout(timer);

      if (aiRes.ok) {
        const aiData = await aiRes.json();
        const parsed = JSON.parse(aiData.response || "{}");
        if (parsed.companyName) analysis.companyName = String(parsed.companyName).slice(0, 50);
        if (parsed.summary) analysis.summary = String(parsed.summary).slice(0, 175);
        if (parsed.employees) analysis.employees = String(parsed.employees).slice(0, 20);
        if (parsed.location) analysis.location = String(parsed.location).slice(0, 35);
        if (parsed.founded) analysis.founded = String(parsed.founded).slice(0, 10);
        if (parsed.traffic) analysis.traffic = String(parsed.traffic).slice(0, 24);
        if (Array.isArray(parsed.keywords) && parsed.keywords.length >= 4) {
          analysis.keywords = parsed.keywords.slice(0, 8).map(String);
        }
        if (parsed.productHeadline) analysis.product.headline = String(parsed.productHeadline);
        if (Array.isArray(parsed.bullets) && parsed.bullets.length >= 3) {
          analysis.product.bullets = parsed.bullets.slice(0, 3).map(String);
        }
        if (Array.isArray(parsed.buyerSearches) && parsed.buyerSearches.length >= 3) {
          analysis.buyerSearches = parsed.buyerSearches.slice(0, 3).map(String);
        }
        if (Array.isArray(parsed.competitors) && parsed.competitors.length >= 6) {
          analysis.competitors = parsed.competitors.slice(0, 15).map(String);
        }
        if (Array.isArray(parsed.campaigns) && parsed.campaigns.length >= 3) {
          analysis.campaigns = parsed.campaigns.slice(0, 3).map((c, idx) => ({
            name: String(c?.name || analysis.campaigns[idx].name),
            count: String(c?.count || analysis.campaigns[idx].count),
            marketSharePct: Number(c?.marketSharePct) || analysis.campaigns[idx].marketSharePct,
            description: String(c?.description || analysis.campaigns[idx].description),
            pain: String(c?.pain || analysis.campaigns[idx].pain),
            criteria:
              Array.isArray(c?.criteria) && c.criteria.length >= 3
                ? c.criteria.slice(0, 3).map(String)
                : analysis.campaigns[idx].criteria,
            sampleCompanies:
              Array.isArray(c?.sampleCompanies) && c.sampleCompanies.length >= 2
                ? c.sampleCompanies.slice(0, 3).map(String)
                : analysis.campaigns[idx].sampleCompanies
          }));
        }
        llmUsed = true;
      }
    } catch {
      // Dynamic live HTML + industry profile already populated
    }

    return NextResponse.json({
      success: true,
      llmUsed,
      liveScraped: Boolean(meta),
      model: ollamaModel,
      data: analysis
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to analyze website." },
      { status: 500 }
    );
  }
}
