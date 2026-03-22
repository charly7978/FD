import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";
import { DOMParser } from "npm:linkedom@0.16.11";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ScrapedListing {
  title: string;
  price: number;
  year: number;
  km: number;
  url: string;
  image: string;
  source: string;
  location: string;
}

interface ScanSchedule {
  id: string;
  name: string;
  search_criteria: {
    brands: string[];
    categories: string[];
    year_min: number;
    year_max: number;
    max_price_ars: number;
    min_discount_pct: number;
  };
  is_active: boolean;
  frequency: string;
  last_scan_at: string | null;
  next_scan_at: string | null;
}

const PLATFORMS = [
  {
    name: "mercadolibre",
    label: "MercadoLibre",
    buildUrl: (brand: string, model: string, yearMin: number, yearMax: number) =>
      `https://autos.mercadolibre.com.ar/${brand.toLowerCase()}-${model.toLowerCase().replace(/\s+/g, "-")}/_YearRange_${yearMin}-${yearMax}_NoIndex_True`,
  },
  {
    name: "deautos",
    label: "DeAutos",
    buildUrl: (brand: string, model: string, yearMin: number, yearMax: number) =>
      `https://www.deautos.com/${brand.toLowerCase()}/${model.toLowerCase().replace(/\s+/g, "-")}/desde-${yearMin}/hasta-${yearMax}`,
  },
  {
    name: "kavak",
    label: "Kavak",
    buildUrl: (brand: string, model: string, _yearMin: number, _yearMax: number) =>
      `https://www.kavak.com/ar/${brand.toLowerCase()}-${model.toLowerCase().replace(/\s+/g, "-")}`,
  },
  {
    name: "autocosmos",
    label: "AutoCosmos",
    buildUrl: (brand: string, model: string, yearMin: number, yearMax: number) =>
      `https://www.autocosmos.com.ar/auto/usado/${brand.toLowerCase()}-${model.toLowerCase().replace(/\s+/g, "-")}?anio_desde=${yearMin}&anio_hasta=${yearMax}`,
  },
];

const SEARCH_TARGETS = [
  { brand: "Toyota", model: "Hilux", category: "pickup" },
  { brand: "Toyota", model: "Corolla", category: "sedan" },
  { brand: "Toyota", model: "Etios", category: "sedan" },
  { brand: "Ford", model: "Ranger", category: "pickup" },
  { brand: "Volkswagen", model: "Amarok", category: "pickup" },
  { brand: "Volkswagen", model: "Gol", category: "hatchback" },
  { brand: "Volkswagen", model: "Polo", category: "hatchback" },
  { brand: "Fiat", model: "Cronos", category: "sedan" },
  { brand: "Fiat", model: "Toro", category: "pickup" },
  { brand: "Chevrolet", model: "Onix", category: "hatchback" },
  { brand: "Chevrolet", model: "Cruze", category: "sedan" },
  { brand: "Renault", model: "Duster", category: "suv" },
  { brand: "Renault", model: "Sandero", category: "hatchback" },
  { brand: "Honda", model: "Civic", category: "sedan" },
  { brand: "Honda", model: "HR-V", category: "suv" },
  { brand: "Peugeot", model: "208", category: "hatchback" },
  { brand: "Peugeot", model: "2008", category: "suv" },
  { brand: "Nissan", model: "Frontier", category: "pickup" },
];

function parsePrice(text: string): number {
  const cleaned = text.replace(/[^\d.,]/g, "").replace(/\./g, "").replace(",", ".");
  return parseFloat(cleaned) || 0;
}

function parseYear(text: string): number {
  const match = text.match(/20\d{2}/);
  return match ? parseInt(match[0]) : 0;
}

function parseKm(text: string): number {
  const cleaned = text.replace(/[^\d]/g, "");
  return parseInt(cleaned) || 0;
}

async function fetchWithTimeout(url: string, timeoutMs = 8000): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "es-AR,es;q=0.9",
      },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function parseMercadoLibreHTML(html: string, brand: string, model: string): ScrapedListing[] {
  const results: ScrapedListing[] = [];
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const items = doc.querySelectorAll(".ui-search-layout__item");

    for (const item of Array.from(items).slice(0, 10)) {
      const titleEl = item.querySelector(".ui-search-item__title");
      const priceEl = item.querySelector(".andes-money-amount__fraction");
      const linkEl = item.querySelector("a.ui-search-link");
      const imgEl = item.querySelector("img.ui-search-result-image__element");
      const attrsEls = item.querySelectorAll(".ui-search-card-attributes__attribute");

      const title = titleEl?.textContent?.trim() || "";
      const priceText = priceEl?.textContent?.trim() || "0";
      const url = linkEl?.getAttribute("href") || "";
      const image = imgEl?.getAttribute("data-src") || imgEl?.getAttribute("src") || "";

      let year = 0;
      let km = 0;
      for (const attr of Array.from(attrsEls)) {
        const text = attr.textContent?.trim() || "";
        if (/^\d{4}$/.test(text)) year = parseInt(text);
        else if (/km/i.test(text)) km = parseKm(text);
      }

      const price = parsePrice(priceText);

      if (title && price > 500000) {
        results.push({
          title: title || `${brand} ${model}`,
          price,
          year: year || 0,
          km,
          url,
          image,
          source: "mercadolibre",
          location: "Argentina",
        });
      }
    }
  } catch {
    // parse error
  }
  return results;
}

function parseDeAutosHTML(html: string, brand: string, model: string): ScrapedListing[] {
  const results: ScrapedListing[] = [];
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const cards = doc.querySelectorAll("[data-qa='ad-card'], .listing-item, .card-item");

    for (const card of Array.from(cards).slice(0, 10)) {
      const titleEl = card.querySelector("h2, .card-title, [data-qa='ad-title']");
      const priceEl = card.querySelector(".price, [data-qa='ad-price']");
      const linkEl = card.querySelector("a");
      const imgEl = card.querySelector("img");

      const title = titleEl?.textContent?.trim() || `${brand} ${model}`;
      const priceText = priceEl?.textContent?.trim() || "0";
      const href = linkEl?.getAttribute("href") || "";
      const url = href.startsWith("http") ? href : `https://www.deautos.com${href}`;
      const image = imgEl?.getAttribute("data-src") || imgEl?.getAttribute("src") || "";
      const price = parsePrice(priceText);
      const year = parseYear(title);

      if (price > 500000) {
        results.push({
          title,
          price,
          year,
          km: 0,
          url,
          image,
          source: "deautos",
          location: "Argentina",
        });
      }
    }
  } catch {
    // parse error
  }
  return results;
}

function parseKavakHTML(html: string, brand: string, model: string): ScrapedListing[] {
  const results: ScrapedListing[] = [];
  try {
    const jsonMatches = html.match(/"results"\s*:\s*\[[\s\S]*?\]/);
    if (jsonMatches) {
      try {
        const arrText = jsonMatches[0].replace(/^"results"\s*:\s*/, "");
        const items = JSON.parse(arrText);
        for (const item of items.slice(0, 10)) {
          if (item.price && item.year) {
            results.push({
              title: item.name || item.title || `${brand} ${model} ${item.year}`,
              price: item.price || 0,
              year: item.year || 0,
              km: item.km || item.mileage || 0,
              url: item.url ? `https://www.kavak.com${item.url}` : `https://www.kavak.com/ar`,
              image: item.image || item.mainImage || "",
              source: "kavak",
              location: item.city || "Argentina",
            });
          }
        }
      } catch {
        // json parse error
      }
    }

    if (results.length === 0) {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const cards = doc.querySelectorAll("[class*='card'], [class*='Card'], [data-testid*='car']");
      for (const card of Array.from(cards).slice(0, 10)) {
        const titleEl = card.querySelector("h2, h3, [class*='title'], [class*='name']");
        const priceEl = card.querySelector("[class*='price'], [class*='Price']");
        const linkEl = card.querySelector("a");
        const imgEl = card.querySelector("img");

        const title = titleEl?.textContent?.trim() || "";
        const price = parsePrice(priceEl?.textContent?.trim() || "0");
        const href = linkEl?.getAttribute("href") || "";
        const url = href.startsWith("http") ? href : `https://www.kavak.com${href}`;
        const image = imgEl?.getAttribute("src") || imgEl?.getAttribute("data-src") || "";

        if (title && price > 500000) {
          results.push({
            title,
            price,
            year: parseYear(title),
            km: 0,
            url,
            image,
            source: "kavak",
            location: "Argentina",
          });
        }
      }
    }
  } catch {
    // parse error
  }
  return results;
}

function parseAutoCosmosHTML(html: string, brand: string, model: string): ScrapedListing[] {
  const results: ScrapedListing[] = [];
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const cards = doc.querySelectorAll(".result-item, .listing-item, article");

    for (const card of Array.from(cards).slice(0, 10)) {
      const titleEl = card.querySelector("h2, h3, .title");
      const priceEl = card.querySelector(".price, .amount");
      const linkEl = card.querySelector("a");
      const imgEl = card.querySelector("img");

      const title = titleEl?.textContent?.trim() || `${brand} ${model}`;
      const price = parsePrice(priceEl?.textContent?.trim() || "0");
      const href = linkEl?.getAttribute("href") || "";
      const url = href.startsWith("http") ? href : `https://www.autocosmos.com.ar${href}`;
      const image = imgEl?.getAttribute("src") || imgEl?.getAttribute("data-src") || "";
      const year = parseYear(title);

      if (price > 500000) {
        results.push({
          title,
          price,
          year,
          km: 0,
          url,
          image,
          source: "autocosmos",
          location: "Argentina",
        });
      }
    }
  } catch {
    // parse error
  }
  return results;
}

async function scrapeAllPlatforms(
  brand: string,
  model: string,
  yearMin: number,
  yearMax: number
): Promise<ScrapedListing[]> {
  const allResults: ScrapedListing[] = [];

  const fetches = PLATFORMS.map(async (platform) => {
    const url = platform.buildUrl(brand, model, yearMin, yearMax);
    const html = await fetchWithTimeout(url);
    if (!html) return [];

    switch (platform.name) {
      case "mercadolibre":
        return parseMercadoLibreHTML(html, brand, model);
      case "deautos":
        return parseDeAutosHTML(html, brand, model);
      case "kavak":
        return parseKavakHTML(html, brand, model);
      case "autocosmos":
        return parseAutoCosmosHTML(html, brand, model);
      default:
        return [];
    }
  });

  const results = await Promise.allSettled(fetches);
  for (const result of results) {
    if (result.status === "fulfilled") {
      allResults.push(...result.value);
    }
  }

  return allResults;
}

function getNextScanTime(frequency: string): string {
  const now = new Date();
  switch (frequency) {
    case "daily_3x":
      now.setHours(now.getHours() + 8);
      break;
    case "daily_1x":
      now.setHours(now.getHours() + 24);
      break;
    case "hourly":
      now.setHours(now.getHours() + 1);
      break;
    default:
      now.setHours(now.getHours() + 8);
  }
  return now.toISOString();
}

async function runScan(supabase: any, schedule: ScanSchedule) {
  const { data: run } = await supabase
    .from("scan_runs")
    .insert({
      scan_schedule_id: schedule.id,
      status: "running",
      started_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  const runId = run?.id;

  try {
    const criteria = schedule.search_criteria;
    const yearMin = criteria.year_min || 2017;
    const yearMax = criteria.year_max || 2024;

    const targets =
      criteria.brands && criteria.brands.length > 0
        ? SEARCH_TARGETS.filter((t) => criteria.brands.includes(t.brand))
        : SEARCH_TARGETS;

    const filteredTargets =
      criteria.categories && criteria.categories.length > 0
        ? targets.filter((t) => criteria.categories.includes(t.category))
        : targets;

    let allScraped: ScrapedListing[] = [];
    const platformCounts: Record<string, number> = {};

    for (const target of filteredTargets.slice(0, 6)) {
      const scraped = await scrapeAllPlatforms(target.brand, target.model, yearMin, yearMax);
      for (const item of scraped) {
        platformCounts[item.source] = (platformCounts[item.source] || 0) + 1;
      }
      allScraped.push(...scraped);
    }

    if (criteria.max_price_ars) {
      allScraped = allScraped.filter((l) => l.price <= criteria.max_price_ars);
    }

    const { data: marketPrices } = await supabase
      .from("market_prices")
      .select("*, vehicle_models(brand, model)")
      .order("last_updated", { ascending: false });

    const priceMap = new Map<string, number>();
    for (const mp of marketPrices || []) {
      const key = `${mp.vehicle_models?.brand}-${mp.vehicle_models?.model}-${mp.year}`.toLowerCase();
      if (!priceMap.has(key)) priceMap.set(key, mp.avg_price);
    }

    let newAlerts = 0;
    const opportunities: ScrapedListing[] = [];

    for (const listing of allScraped) {
      const titleLower = listing.title.toLowerCase();
      let matchedBrand = "";
      let matchedModel = "";

      for (const target of SEARCH_TARGETS) {
        if (
          titleLower.includes(target.brand.toLowerCase()) &&
          titleLower.includes(target.model.toLowerCase())
        ) {
          matchedBrand = target.brand;
          matchedModel = target.model;
          break;
        }
      }

      if (!matchedBrand) continue;

      const year = listing.year || parseYear(listing.title);
      if (!year) continue;

      const key = `${matchedBrand}-${matchedModel}-${year}`.toLowerCase();
      const marketPrice = priceMap.get(key);

      if (!marketPrice) continue;

      const discount = ((marketPrice - listing.price) / marketPrice) * 100;
      const minDiscount = criteria.min_discount_pct || 8;

      if (discount >= minDiscount) {
        opportunities.push(listing);

        const { data: existing } = await supabase
          .from("alerts")
          .select("id")
          .eq("title", `${matchedBrand} ${matchedModel} ${year} - ${listing.source}`)
          .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
          .maybeSingle();

        if (!existing) {
          await supabase.from("alerts").insert({
            scan_run_id: runId,
            alert_type: discount >= 15 ? "high_score" : "new_opportunity",
            title: `${matchedBrand} ${matchedModel} ${year} - ${Math.round(discount)}% en ${listing.source}`,
            message: `Encontrado en ${listing.source}: ${listing.title} a $${listing.price.toLocaleString("es-AR")}. Mercado: $${marketPrice.toLocaleString("es-AR")} (-${Math.round(discount)}%). URL: ${listing.url}`,
            is_read: false,
          });
          newAlerts++;
        }
      }
    }

    let dbAlerts = 0;
    const dbCriteria = { ...criteria };
    let query = supabase
      .from("listings")
      .select("*, vehicle_models!inner(brand, model, category)")
      .eq("status", "activo")
      .eq("is_opportunity", true);

    if (dbCriteria.brands?.length > 0) query = query.in("vehicle_models.brand", dbCriteria.brands);
    if (dbCriteria.categories?.length > 0) query = query.in("vehicle_models.category", dbCriteria.categories);
    if (dbCriteria.year_min) query = query.gte("year", dbCriteria.year_min);
    if (dbCriteria.year_max) query = query.lte("year", dbCriteria.year_max);
    if (dbCriteria.max_price_ars) query = query.lte("price", dbCriteria.max_price_ars);
    if (dbCriteria.min_discount_pct) query = query.gte("discount_percentage", dbCriteria.min_discount_pct);
    query = query.order("opportunity_score", { ascending: false });

    const { data: dbListings } = await query;

    for (const listing of dbListings || []) {
      const { data: existingAlert } = await supabase
        .from("alerts")
        .select("id")
        .eq("listing_id", listing.id)
        .eq("alert_type", "new_opportunity")
        .maybeSingle();

      if (!existingAlert) {
        await supabase.from("alerts").insert({
          listing_id: listing.id,
          scan_run_id: runId,
          alert_type: "new_opportunity",
          title: `${listing.vehicle_models?.brand} ${listing.vehicle_models?.model} ${listing.year} - ${Math.round(listing.discount_percentage)}%`,
          message: `${listing.title} a $${Number(listing.price).toLocaleString("es-AR")} (${Math.round(listing.discount_percentage)}% debajo del mercado). Score: ${Math.round(listing.opportunity_score)}/100.`,
          is_read: false,
        });
        dbAlerts++;
      }
    }

    await supabase
      .from("scan_runs")
      .update({
        status: "completed",
        listings_found: allScraped.length + (dbListings?.length || 0),
        opportunities_found: newAlerts + dbAlerts,
        completed_at: new Date().toISOString(),
      })
      .eq("id", runId);

    await supabase
      .from("scan_schedules")
      .update({
        last_scan_at: new Date().toISOString(),
        next_scan_at: getNextScanTime(schedule.frequency),
      })
      .eq("id", schedule.id);

    return {
      schedule: schedule.name,
      scraped_total: allScraped.length,
      platforms: platformCounts,
      opportunities: opportunities.length,
      new_alerts: newAlerts,
      db_alerts: dbAlerts,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    if (runId) {
      await supabase
        .from("scan_runs")
        .update({
          status: "failed",
          error_message: message,
          completed_at: new Date().toISOString(),
        })
        .eq("id", runId);
    }
    return { schedule: schedule.name, error: message };
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    const action = url.searchParams.get("action") || "scan";

    if (action === "scan" && (req.method === "POST" || req.method === "GET")) {
      const { data: schedules } = await supabase
        .from("scan_schedules")
        .select("*")
        .eq("is_active", true)
        .lte("next_scan_at", new Date().toISOString());

      if (!schedules || schedules.length === 0) {
        const { data: allSchedules } = await supabase
          .from("scan_schedules")
          .select("*")
          .eq("is_active", true);

        return new Response(
          JSON.stringify({
            success: true,
            message: "No scans due yet",
            next_scans: allSchedules?.map((s: ScanSchedule) => ({
              name: s.name,
              next_scan_at: s.next_scan_at,
            })),
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const results = [];
      for (const schedule of schedules) {
        const result = await runScan(supabase, schedule);
        results.push(result);
      }

      return new Response(
        JSON.stringify({ success: true, scans_completed: results.length, results }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "force" && req.method === "POST") {
      const { data: schedules } = await supabase
        .from("scan_schedules")
        .select("*")
        .eq("is_active", true);

      const results = [];
      for (const schedule of schedules || []) {
        const result = await runScan(supabase, schedule);
        results.push(result);
      }

      return new Response(
        JSON.stringify({ success: true, scans_completed: results.length, results }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "status" && req.method === "GET") {
      const { data: schedules } = await supabase
        .from("scan_schedules")
        .select("*")
        .eq("is_active", true)
        .order("created_at");

      const { data: recentRuns } = await supabase
        .from("scan_runs")
        .select("*")
        .order("started_at", { ascending: false })
        .limit(10);

      const { count: unreadAlerts } = await supabase
        .from("alerts")
        .select("*", { count: "exact", head: true })
        .eq("is_read", false);

      return new Response(
        JSON.stringify({
          success: true,
          platforms: PLATFORMS.map((p) => p.label),
          monitored_vehicles: SEARCH_TARGETS.length,
          schedules,
          recent_runs: recentRuns,
          unread_alerts: unreadAlerts || 0,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "alerts" && req.method === "GET") {
      const limit = parseInt(url.searchParams.get("limit") || "20");
      const unreadOnly = url.searchParams.get("unread") === "true";

      let alertQuery = supabase
        .from("alerts")
        .select(
          "*, listings(id, title, price, year, opportunity_score, source_url, images, vehicle_models(brand, model))"
        )
        .order("created_at", { ascending: false })
        .limit(limit);

      if (unreadOnly) alertQuery = alertQuery.eq("is_read", false);

      const { data: alerts } = await alertQuery;

      const { count: unreadCount } = await supabase
        .from("alerts")
        .select("*", { count: "exact", head: true })
        .eq("is_read", false);

      return new Response(
        JSON.stringify({
          success: true,
          alerts: alerts || [],
          unread_count: unreadCount || 0,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "mark-read" && req.method === "POST") {
      const body = await req.json();
      const alertIds = body.alert_ids;

      if (alertIds && Array.isArray(alertIds)) {
        await supabase.from("alerts").update({ is_read: true }).in("id", alertIds);
      } else {
        await supabase.from("alerts").update({ is_read: true }).eq("is_read", false);
      }

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        error: "Unknown action",
        available: ["scan", "force", "status", "alerts", "mark-read"],
      }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
