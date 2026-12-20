import { NextResponse } from "next/server";

const CURATED_COMPANIES = [
  {
    name: "PiBi Technologies",
    domain: "pibitech.com",
    description: "AI transformation & agentic GTM orchestration platform"
  },
  {
    name: "Explee",
    domain: "explee.com",
    description: "AI SDR outbound lead generation & prospecting platform"
  },
  {
    name: "Supabase",
    domain: "supabase.com",
    description: "Open source Postgres development platform"
  },
  {
    name: "Stripe",
    domain: "stripe.com",
    description: "Financial infrastructure & global payment APIs"
  },
  {
    name: "Convin",
    domain: "convin.ai",
    description: "AI conversation intelligence for revenue teams"
  },
  {
    name: "LongShot AI",
    domain: "longshot.ai",
    description: "AI content creation & SEO research platform"
  },
  {
    name: "Beatoven.ai",
    domain: "beatoven.ai",
    description: "AI music generation for creators & studios"
  },
  {
    name: "Listnr",
    domain: "listnr.ai",
    description: "AI voiceover & text-to-speech synthesis"
  }
];

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = String(searchParams.get("q") || "").trim();

    if (q.length < 1) {
      return NextResponse.json({ success: true, suggestions: [] });
    }

    const qLower = q.toLowerCase();
    const localMatches = CURATED_COMPANIES.filter(
      (c) =>
        c.name.toLowerCase().includes(qLower) ||
        c.domain.toLowerCase().includes(qLower)
    );

    let remoteMatches = [];
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(
        `https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(q)}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const raw = await res.json();
        if (Array.isArray(raw)) {
          remoteMatches = raw
            .filter((item) => item && item.domain)
            .map((item) => ({
              name: String(item.name || item.domain),
              domain: String(item.domain).toLowerCase(),
              description: `${item.name || item.domain} official company website`
            }));
        }
      }
    } catch {
      // ignore remote timeout; local matches still work
    }

    const seen = new Set();
    const merged = [];
    for (const item of [...localMatches, ...remoteMatches]) {
      const dom = item.domain.toLowerCase();
      if (seen.has(dom)) continue;
      seen.add(dom);
      merged.push({
        name: item.name,
        domain: dom,
        description: item.description,
        logo: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(dom)}&sz=64`
      });
      if (merged.length >= 8) break;
    }

    return NextResponse.json({ success: true, suggestions: merged });
  } catch (err) {
    return NextResponse.json(
      { success: false, suggestions: [], error: err.message || "Failed to fetch suggestions" },
      { status: 500 }
    );
  }
}
