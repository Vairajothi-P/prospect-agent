import crypto from "crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { prospects } from "@/db/schema";

function extractDomain(url) {
  try {
    if (!url) return "";
    const withProto = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    return new URL(withProto).hostname.replace(/^www\./i, "");
  } catch {
    return "";
  }
}

function stableId(name, city) {
  const hash = crypto
    .createHash("sha256")
    .update(`${String(name).toLowerCase()}:${String(city).toLowerCase()}`)
    .digest("hex")
    .slice(0, 12);
  return `gmap_${hash}`;
}

async function fetchFromGooglePlaces({ category, city, apiKey }) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.websiteUri,places.rating,places.userRatingCount,places.googleMapsUri"
    },
    body: JSON.stringify({
      textQuery: `${category} in ${city}`,
      maxResultCount: 15
    })
  });
  if (!res.ok) return null;
  const data = await res.json();
  const places = Array.isArray(data.places) ? data.places : [];
  return places.map((p) => {
    const name = p.displayName?.text || "Local Business";
    const address = p.formattedAddress || city;
    return {
      id: stableId(name, city),
      name,
      category,
      address,
      city,
      phone: p.nationalPhoneNumber || "",
      website: p.websiteUri || "",
      rating: typeof p.rating === "number" ? p.rating : null,
      reviewCount: typeof p.userRatingCount === "number" ? p.userRatingCount : 0,
      mapsUrl:
        p.googleMapsUri ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}`,
      source: "google_places"
    };
  });
}

async function fetchFromNominatim({ category, city }) {
  const q = `${category} in ${city}`;
  const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&extratags=1&limit=20&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "PiBiProspectAI/1.0 (contact@pibitech.com)",
      Accept: "application/json"
    }
  });
  if (!res.ok) return [];
  const rows = await res.json();
  if (!Array.isArray(rows)) return [];

  const seen = new Set();
  const results = [];
  for (const row of rows) {
    const name = String(row.name || "").trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const ext = row.extratags || {};
    const phone = String(ext.phone || ext["contact:phone"] || "").trim();
    const website = String(ext.website || ext["contact:website"] || "").trim();
    const address = String(row.display_name || city)
      .split(",")
      .slice(0, 4)
      .map((s) => s.trim())
      .join(", ");

    results.push({
      id: stableId(name, city),
      name,
      category,
      address,
      city,
      phone,
      website,
      rating: null,
      reviewCount: 0,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${city}`)}`,
      source: "live_directory"
    });
  }
  return results;
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const category = String(body.category || "").trim();
    const city = String(body.city || "").trim();
    const onlyWithWebsite = Boolean(body.onlyWithWebsite);
    const minRatingRaw = String(body.minRating || "Any").replace(/[^0-9.]/g, "");
    const minRating = minRatingRaw ? Number(minRatingRaw) : 0;
    const importToProspects = Boolean(body.importToProspects);

    // Import mode: persist selected leads into Supabase prospects table
    if (importToProspects) {
      const incoming = Array.isArray(body.leads) ? body.leads : [];
      if (incoming.length === 0) {
        return NextResponse.json(
          { success: false, error: "No leads provided to import." },
          { status: 400 }
        );
      }

      const db = getDb();
      let importedCount = 0;

      for (const lead of incoming.slice(0, 25)) {
        const name = String(lead.name || "").trim();
        if (!name) continue;
        const id = lead.id || stableId(name, lead.city || city || "Local");
        const existing = await db
          .select({ id: prospects.id })
          .from(prospects)
          .where(eq(prospects.id, id))
          .limit(1);

        if (existing.length > 0) {
          // Ensure previously imported Google Maps leads appear in Lead Management (Unassigned)
          await db
            .update(prospects)
            .set({ isSynced: true, syncedAt: new Date(), updatedAt: new Date() })
            .where(eq(prospects.id, id));
          continue;
        }

        const website = String(lead.website || "").trim();
        const domain = extractDomain(website);
        const leadCity = String(lead.city || city || "").trim();
        const leadCat = String(lead.category || category || "Local Business").trim();

        await db.insert(prospects).values({
          id,
          firstName: name.split(" ")[0] || "Business",
          lastName: "Owner",
          fullName: name,
          title: "Business Owner / Manager",
          seniority: "owner",
          department: "executive",
          city: leadCity,
          location: String(lead.address || leadCity || ""),
          country: "India",
          linkedinUrl: "",
          bio: `Discovered via Google Maps dataset for ${leadCat} in ${leadCity}.`,
          leadSource:
            lead.source === "google_places"
              ? "Google Maps Dataset"
              : "Google Maps (Live Directory)",
          intentSignal: lead.rating
            ? `Rated ${lead.rating}★ (${lead.reviewCount || 0} reviews) on Google Maps`
            : `Local ${leadCat} matched in ${leadCity}`,
          status: "New",
          companyId: `cmp_${id}`,
          companyName: name,
          companyDomain: domain,
          companyWebsite: website || String(lead.mapsUrl || ""),
          companyIndustry: leadCat,
          companySize: "1-10",
          companyHeadcount: 5,
          companyHeadquarters: String(lead.address || leadCity || ""),
          techStack: [],
          workEmail: domain ? `contact@${domain}` : "",
          emailStatus: domain ? "unverified" : "missing",
          deliverabilityScore: lead.rating ? Math.min(98, Math.round(lead.rating * 19)) : 78,
          phone: String(lead.phone || ""),
          phoneType: "Business Line",
          phoneStatus: lead.phone ? "valid" : "missing",
          isUnlocked: Boolean(lead.phone || website),
          isSynced: true,
          syncedAt: new Date()
        });
        importedCount += 1;
      }

      return NextResponse.json({
        success: true,
        importedCount,
        message:
          importedCount > 0
            ? `Imported ${importedCount} new lead${importedCount === 1 ? "" : "s"} into Prospects.`
            : "All matched leads are already in Prospects."
      });
    }

    // Search mode
    if (!category || !city) {
      return NextResponse.json(
        { success: false, error: "Enter both Business category and City or area first." },
        { status: 400 }
      );
    }

    const googleKey = String(process.env.GOOGLE_MAPS_API_KEY || "").trim();
    let source = "live_directory";
    let leads = [];

    if (googleKey) {
      const placesLeads = await fetchFromGooglePlaces({ category, city, apiKey: googleKey });
      if (placesLeads && placesLeads.length > 0) {
        leads = placesLeads;
        source = "google_places";
      }
    }

    if (leads.length === 0) {
      leads = await fetchFromNominatim({ category, city });
      source = "live_directory";
    }

    if (onlyWithWebsite) {
      leads = leads.filter((l) => Boolean(l.website));
    }
    if (minRating > 0 && source === "google_places") {
      leads = leads.filter((l) => (l.rating || 0) >= minRating);
    }

    return NextResponse.json({
      success: true,
      source,
      hasGoogleKey: Boolean(googleKey),
      count: leads.length,
      leads
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to fetch Google Maps leads." },
      { status: 500 }
    );
  }
}
