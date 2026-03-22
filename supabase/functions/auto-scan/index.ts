import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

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

function getNextScanTime(frequency: string): string {
  const now = new Date();
  switch (frequency) {
    case "daily_3x": {
      now.setHours(now.getHours() + 8);
      break;
    }
    case "daily_1x": {
      now.setHours(now.getHours() + 24);
      break;
    }
    case "hourly": {
      now.setHours(now.getHours() + 1);
      break;
    }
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

    let query = supabase
      .from("listings")
      .select("*, vehicle_models!inner(brand, model, category)")
      .eq("status", "activo");

    if (criteria.brands && criteria.brands.length > 0) {
      query = query.in("vehicle_models.brand", criteria.brands);
    }

    if (criteria.categories && criteria.categories.length > 0) {
      query = query.in("vehicle_models.category", criteria.categories);
    }

    if (criteria.year_min) {
      query = query.gte("year", criteria.year_min);
    }

    if (criteria.year_max) {
      query = query.lte("year", criteria.year_max);
    }

    if (criteria.max_price_ars) {
      query = query.lte("price", criteria.max_price_ars);
    }

    if (criteria.min_discount_pct) {
      query = query.gte("discount_percentage", criteria.min_discount_pct);
    }

    query = query.eq("is_opportunity", true).order("opportunity_score", { ascending: false });

    const { data: listings, error } = await query;

    if (error) throw error;

    const foundListings = listings || [];
    let newAlerts = 0;

    for (const listing of foundListings) {
      const { data: existingAlert } = await supabase
        .from("alerts")
        .select("id")
        .eq("listing_id", listing.id)
        .eq("alert_type", "new_opportunity")
        .maybeSingle();

      if (!existingAlert) {
        const brand = listing.vehicle_models?.brand || "";
        const model = listing.vehicle_models?.model || "";

        await supabase.from("alerts").insert({
          listing_id: listing.id,
          scan_run_id: runId,
          alert_type: "new_opportunity",
          title: `${brand} ${model} ${listing.year} - ${Math.round(listing.discount_percentage)}% descuento`,
          message: `Se encontro un ${listing.title} a $${listing.price.toLocaleString("es-AR")} (${Math.round(listing.discount_percentage)}% por debajo del mercado). Score: ${Math.round(listing.opportunity_score)}/100.`,
          is_read: false,
        });
        newAlerts++;
      }
    }

    const { data: priceDrops } = await supabase
      .from("listing_price_history")
      .select("listing_id, price, created_at")
      .gte("created_at", new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString())
      .order("created_at", { ascending: false });

    if (priceDrops && priceDrops.length > 0) {
      const seenListings = new Set<string>();
      for (const drop of priceDrops) {
        if (seenListings.has(drop.listing_id)) continue;
        seenListings.add(drop.listing_id);

        const { data: listing } = await supabase
          .from("listings")
          .select("*, vehicle_models(brand, model)")
          .eq("id", drop.listing_id)
          .maybeSingle();

        if (listing && listing.is_opportunity) {
          const { data: existingPriceDrop } = await supabase
            .from("alerts")
            .select("id")
            .eq("listing_id", drop.listing_id)
            .eq("alert_type", "price_drop")
            .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
            .maybeSingle();

          if (!existingPriceDrop) {
            await supabase.from("alerts").insert({
              listing_id: drop.listing_id,
              scan_run_id: runId,
              alert_type: "price_drop",
              title: `Baja de precio: ${listing.vehicle_models?.brand} ${listing.vehicle_models?.model} ${listing.year}`,
              message: `El precio bajo a $${listing.price.toLocaleString("es-AR")}. Ahora esta ${Math.round(listing.discount_percentage)}% por debajo del mercado.`,
              is_read: false,
            });
            newAlerts++;
          }
        }
      }
    }

    await supabase
      .from("scan_runs")
      .update({
        status: "completed",
        listings_found: foundListings.length,
        opportunities_found: newAlerts,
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

    return { schedule: schedule.name, listings: foundListings.length, newAlerts };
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
      for (const schedule of (schedules || [])) {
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

      let query = supabase
        .from("alerts")
        .select("*, listings(id, title, price, year, opportunity_score, source_url, images, vehicle_models(brand, model))")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (unreadOnly) {
        query = query.eq("is_read", false);
      }

      const { data: alerts } = await query;

      const { count: unreadCount } = await supabase
        .from("alerts")
        .select("*", { count: "exact", head: true })
        .eq("is_read", false);

      return new Response(
        JSON.stringify({ success: true, alerts: alerts || [], unread_count: unreadCount || 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "mark-read" && req.method === "POST") {
      const body = await req.json();
      const alertIds = body.alert_ids;

      if (alertIds && Array.isArray(alertIds)) {
        await supabase
          .from("alerts")
          .update({ is_read: true })
          .in("id", alertIds);
      } else {
        await supabase
          .from("alerts")
          .update({ is_read: true })
          .eq("is_read", false);
      }

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Unknown action. Use: scan, force, status, alerts, mark-read" }),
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
