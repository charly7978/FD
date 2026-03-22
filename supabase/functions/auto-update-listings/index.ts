import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ListingPayload {
  external_id?: string;
  brand: string;
  model: string;
  trim_name?: string;
  year: number;
  price: number;
  currency?: string;
  kilometers: number;
  condition?: string;
  transmission?: string;
  fuel_type?: string;
  traction?: string;
  engine?: string;
  body_type?: string;
  doors?: number;
  title: string;
  description?: string;
  location?: string;
  province?: string;
  city?: string;
  source: string;
  source_url: string;
  seller_type?: string;
  seller_name?: string;
  images?: string[];
  published_at_source?: string;
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
  normalized: ListingPayload | null;
}

function validateAndNormalize(raw: ListingPayload): ValidationResult {
  const errors: string[] = [];

  if (!raw.brand || raw.brand.trim().length === 0) errors.push("brand required");
  if (!raw.model || raw.model.trim().length === 0) errors.push("model required");
  if (!raw.year || raw.year < 1990 || raw.year > 2030) errors.push("year must be 1990-2030");
  if (!raw.price || raw.price <= 0) errors.push("price must be positive");
  if (raw.kilometers !== undefined && raw.kilometers < 0) errors.push("km must be non-negative");
  if (!raw.title || raw.title.trim().length === 0) errors.push("title required");
  if (!raw.source || raw.source.trim().length === 0) errors.push("source required");
  if (!raw.source_url || raw.source_url.trim().length === 0) errors.push("source_url required");

  if (errors.length > 0) {
    return { valid: false, errors, normalized: null };
  }

  const brandMap: Record<string, string> = {
    vw: "Volkswagen", volkswagen: "Volkswagen", toyota: "Toyota",
    ford: "Ford", chevrolet: "Chevrolet", chevy: "Chevrolet",
    fiat: "Fiat", renault: "Renault", honda: "Honda",
    peugeot: "Peugeot", nissan: "Nissan", citroen: "Citroen",
    hyundai: "Hyundai", kia: "Kia", jeep: "Jeep",
    mercedes: "Mercedes-Benz", bmw: "BMW", audi: "Audi",
  };

  const normalizedBrand = brandMap[raw.brand.toLowerCase().trim()] || raw.brand.trim();

  const conditionMap: Record<string, string> = {
    excelente: "excelente", excellent: "excelente",
    muy_bueno: "muy_bueno", "muy bueno": "muy_bueno", "very good": "muy_bueno",
    bueno: "bueno", good: "bueno",
    regular: "regular", fair: "regular",
  };

  const transmissionMap: Record<string, string> = {
    manual: "manual", mecanica: "manual", mt: "manual",
    automatica: "automatica", automatic: "automatica", at: "automatica",
    cvt: "cvt", "semi-automatica": "semi-automatica",
  };

  const fuelMap: Record<string, string> = {
    nafta: "nafta", naphtha: "nafta", gas: "nafta", gasoline: "nafta", petrol: "nafta",
    diesel: "diesel", gasoil: "diesel",
    gnc: "gnc", cng: "gnc", "nafta/gnc": "nafta_gnc",
    hibrido: "hibrido", hybrid: "hibrido",
    electrico: "electrico", electric: "electrico",
  };

  const normalized: ListingPayload = {
    ...raw,
    brand: normalizedBrand,
    model: raw.model.trim(),
    trim_name: (raw.trim_name || "").trim(),
    condition: conditionMap[(raw.condition || "bueno").toLowerCase().trim()] || "bueno",
    transmission: transmissionMap[(raw.transmission || "unknown").toLowerCase().trim()] || "unknown",
    fuel_type: fuelMap[(raw.fuel_type || "unknown").toLowerCase().trim()] || "unknown",
    traction: (raw.traction || "unknown").toLowerCase().trim(),
    engine: (raw.engine || "").trim(),
    body_type: (raw.body_type || "").trim(),
    doors: raw.doors || 4,
    currency: (raw.currency || "ARS").toUpperCase(),
    seller_type: (raw.seller_type || "particular").toLowerCase(),
    seller_name: (raw.seller_name || "").trim(),
    province: (raw.province || "").trim(),
    city: (raw.city || "").trim(),
    location: (raw.location || "").trim(),
    title: raw.title.trim(),
    description: (raw.description || "").trim(),
    source: raw.source.trim().toLowerCase(),
    source_url: raw.source_url.trim(),
    external_id: (raw.external_id || "").trim(),
  };

  return { valid: true, errors: [], normalized };
}

function generateContentHash(l: ListingPayload): string {
  const raw = `${l.brand}|${l.model}|${l.year}|${l.title}|${l.price}|${l.kilometers}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const chr = raw.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function computeParseConfidence(l: ListingPayload): number {
  let score = 0.5;
  if (l.transmission && l.transmission !== "unknown") score += 0.1;
  if (l.fuel_type && l.fuel_type !== "unknown") score += 0.1;
  if (l.trim_name && l.trim_name.length > 0) score += 0.1;
  if (l.province && l.province.length > 0) score += 0.05;
  if (l.description && l.description.length > 100) score += 0.1;
  if (l.external_id && l.external_id.length > 0) score += 0.05;
  return Math.min(score, 1.0);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    if (req.method === "POST") {
      const url = new URL(req.url);
      const action = url.searchParams.get("action") || "ingest";

      if (action === "lifecycle") {
        return await handleLifecycle(supabase);
      }

      if (action === "snapshot") {
        return await handleMarketSnapshot(supabase);
      }

      const body = await req.json();
      const rawListings: ListingPayload[] = Array.isArray(body) ? body : [body];

      const { data: runData } = await supabase
        .from("ingestion_runs")
        .insert({
          source: rawListings[0]?.source || "api",
          status: "running",
          listings_found: rawListings.length,
        })
        .select("id")
        .single();

      const runId = runData?.id;

      let inserted = 0;
      let updated = 0;
      let deduped = 0;
      let errored = 0;
      const errorDetails: any[] = [];

      for (const raw of rawListings) {
        const validation = validateAndNormalize(raw);
        if (!validation.valid || !validation.normalized) {
          errored++;
          errorDetails.push({ title: raw.title, errors: validation.errors });
          continue;
        }

        const listing = validation.normalized;

        const { data: vehicleModel } = await supabase
          .from("vehicle_models")
          .select("id")
          .eq("brand", listing.brand)
          .eq("model", listing.model)
          .maybeSingle();

        let modelId: string;
        if (!vehicleModel) {
          const { data: newModel } = await supabase
            .from("vehicle_models")
            .insert({
              brand: listing.brand,
              model: listing.model,
              category: listing.body_type || "sedan",
              transmission: listing.transmission,
              fuel_type: listing.fuel_type,
              engine: listing.engine,
              traction: listing.traction,
              body_type: listing.body_type,
              trim_name: listing.trim_name,
            })
            .select("id")
            .single();
          if (!newModel) { errored++; continue; }
          modelId = newModel.id;
        } else {
          modelId = vehicleModel.id;
        }

        let existingListing: any = null;

        if (listing.external_id) {
          const { data } = await supabase
            .from("listings")
            .select("id, price, content_hash, status")
            .eq("source", listing.source)
            .eq("external_id", listing.external_id)
            .maybeSingle();
          existingListing = data;
        }

        if (!existingListing && listing.source_url) {
          const { data } = await supabase
            .from("listings")
            .select("id, price, content_hash, status")
            .eq("source_url", listing.source_url)
            .maybeSingle();
          existingListing = data;
        }

        const contentHash = generateContentHash(listing);

        if (!existingListing) {
          const { data: hashMatch } = await supabase
            .from("listings")
            .select("id, price, content_hash, status")
            .eq("content_hash", contentHash)
            .maybeSingle();
          if (hashMatch) {
            existingListing = hashMatch;
            deduped++;
          }
        }

        const parseConf = computeParseConfidence(listing);
        const normalizedArs = listing.currency === "USD"
          ? listing.price * (listing.price > 100000 ? 1 : 1200)
          : listing.price;

        if (existingListing) {
          const updates: Record<string, any> = {
            last_seen_at: new Date().toISOString(),
            last_checked: new Date().toISOString(),
            status: "activo",
          };

          if (existingListing.status !== "activo") {
            await supabase.from("listing_events").insert({
              listing_id: existingListing.id,
              event_type: "reactivated",
              old_value: existingListing.status,
              new_value: "activo",
            });
          }

          if (Number(existingListing.price) !== listing.price) {
            updates.price = listing.price;
            updates.original_price = listing.price;
            updates.normalized_price_ars = normalizedArs;

            await supabase.from("listing_price_history").insert({
              listing_id: existingListing.id,
              price: listing.price,
              currency: listing.currency || "ARS",
              normalized_price_ars: normalizedArs,
            });

            await supabase.from("listing_events").insert({
              listing_id: existingListing.id,
              event_type: "price_change",
              old_value: String(existingListing.price),
              new_value: String(listing.price),
            });
          }

          if (listing.description) updates.description = listing.description;
          if (listing.kilometers) updates.kilometers = listing.kilometers;

          await supabase
            .from("listings")
            .update(updates)
            .eq("id", existingListing.id);

          updated++;
        } else {
          const insertData = {
            vehicle_model_id: modelId,
            year: listing.year,
            price: listing.price,
            kilometers: listing.kilometers || 0,
            condition: listing.condition,
            title: listing.title,
            description: listing.description,
            location: listing.location,
            source: listing.source,
            source_url: listing.source_url,
            external_id: listing.external_id,
            canonical_url: listing.source_url,
            content_hash: contentHash,
            transmission: listing.transmission,
            fuel_type: listing.fuel_type,
            traction: listing.traction,
            engine: listing.engine,
            trim_name: listing.trim_name,
            body_type: listing.body_type,
            doors: listing.doors,
            seller_type: listing.seller_type,
            seller_name: listing.seller_name,
            currency: listing.currency,
            original_price: listing.price,
            normalized_price_ars: normalizedArs,
            province: listing.province,
            city: listing.city,
            parse_confidence: parseConf,
            published_at_source: listing.published_at_source || null,
            status: "activo",
            images: JSON.stringify(listing.images || []),
            ingestion_run_id: runId,
            last_seen_at: new Date().toISOString(),
          };

          const { data: newListing, error } = await supabase
            .from("listings")
            .insert(insertData)
            .select("id")
            .single();

          if (error) {
            errored++;
            errorDetails.push({ title: listing.title, error: error.message });
          } else if (newListing) {
            await supabase.from("listing_price_history").insert({
              listing_id: newListing.id,
              price: listing.price,
              currency: listing.currency || "ARS",
              normalized_price_ars: normalizedArs,
            });

            await supabase.from("listing_events").insert({
              listing_id: newListing.id,
              event_type: "created",
              new_value: "activo",
            });

            inserted++;
          }
        }
      }

      if (runId) {
        await supabase.from("ingestion_runs").update({
          status: "completed",
          finished_at: new Date().toISOString(),
          listings_new: inserted,
          listings_updated: updated,
          listings_deduped: deduped,
          listings_errors: errored,
          error_details: errorDetails,
        }).eq("id", runId);
      }

      return new Response(
        JSON.stringify({
          success: true,
          run_id: runId,
          inserted,
          updated,
          deduped,
          errored,
          errors: errorDetails.length > 0 ? errorDetails : undefined,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (req.method === "GET") {
      const url = new URL(req.url);
      const action = url.searchParams.get("action");

      if (action === "runs") {
        const { data } = await supabase
          .from("ingestion_runs")
          .select("*")
          .order("started_at", { ascending: false })
          .limit(20);
        return new Response(
          JSON.stringify({ success: true, data }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const onlyOpportunities = url.searchParams.get("opportunities") === "true";
      const limit = parseInt(url.searchParams.get("limit") || "50");

      let query = supabase
        .from("listings")
        .select("*, vehicle_models(brand, model, category)")
        .eq("status", "activo")
        .order("opportunity_score", { ascending: false })
        .limit(limit);

      if (onlyOpportunities) {
        query = query.eq("is_opportunity", true);
      }

      const { data, error } = await query;
      if (error) throw error;

      return new Response(
        JSON.stringify({ success: true, data, count: data?.length || 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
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

async function handleLifecycle(supabase: any) {
  const staleThreshold = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
  const inactiveThreshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data: staleListings } = await supabase
    .from("listings")
    .select("id, status, last_seen_at")
    .eq("status", "activo")
    .lt("last_seen_at", staleThreshold);

  let staleCount = 0;
  let inactiveCount = 0;

  for (const listing of (staleListings || [])) {
    const lastSeen = new Date(listing.last_seen_at).getTime();
    const inactiveTime = new Date(inactiveThreshold).getTime();

    if (lastSeen < inactiveTime) {
      await supabase.from("listings").update({
        status: "inactivo",
        inactive_at: new Date().toISOString(),
      }).eq("id", listing.id);

      await supabase.from("listing_events").insert({
        listing_id: listing.id,
        event_type: "status_change",
        old_value: "activo",
        new_value: "inactivo",
        metadata: { reason: "not_seen_7_days" },
      });
      inactiveCount++;
    } else {
      await supabase.from("listings").update({ status: "stale" }).eq("id", listing.id);

      await supabase.from("listing_events").insert({
        listing_id: listing.id,
        event_type: "status_change",
        old_value: "activo",
        new_value: "stale",
        metadata: { reason: "not_seen_3_days" },
      });
      staleCount++;
    }
  }

  return new Response(
    JSON.stringify({ success: true, stale: staleCount, inactive: inactiveCount }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

async function handleMarketSnapshot(supabase: any) {
  const { data: cohorts } = await supabase
    .from("listings")
    .select("vehicle_model_id, year, price")
    .eq("status", "activo")
    .order("vehicle_model_id");

  if (!cohorts || cohorts.length === 0) {
    return new Response(
      JSON.stringify({ success: true, snapshots: 0 }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const groups: Record<string, number[]> = {};
  for (const row of cohorts) {
    const key = `${row.vehicle_model_id}|${row.year}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(Number(row.price));
  }

  let snapshotCount = 0;

  for (const [key, prices] of Object.entries(groups)) {
    if (prices.length < 2) continue;

    const [modelId, yearStr] = key.split("|");
    const sorted = prices.sort((a, b) => a - b);
    const n = sorted.length;

    const q1Idx = Math.floor(n * 0.1);
    const q3Idx = Math.floor(n * 0.9);
    const filtered = sorted.slice(q1Idx, q3Idx + 1);
    const outliers = n - filtered.length;

    const percentile = (arr: number[], p: number) => {
      const idx = Math.floor(arr.length * p);
      return arr[Math.min(idx, arr.length - 1)];
    };

    const mean = filtered.reduce((s, v) => s + v, 0) / filtered.length;
    const variance = filtered.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / filtered.length;

    await supabase.from("market_snapshots").insert({
      vehicle_model_id: modelId,
      year: parseInt(yearStr),
      sample_count: n,
      median_price: percentile(sorted, 0.5),
      p10_price: percentile(sorted, 0.1),
      p25_price: percentile(sorted, 0.25),
      p50_price: percentile(sorted, 0.5),
      p75_price: percentile(sorted, 0.75),
      p90_price: percentile(sorted, 0.9),
      std_dev: Math.round(Math.sqrt(variance)),
      outliers_excluded: outliers,
      snapshot_date: new Date().toISOString().split("T")[0],
    });
    snapshotCount++;
  }

  return new Response(
    JSON.stringify({ success: true, snapshots: snapshotCount }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}
