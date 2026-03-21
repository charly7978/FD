import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ListingPayload {
  brand: string;
  model: string;
  year: number;
  price: number;
  kilometers: number;
  condition: string;
  title: string;
  description: string;
  location: string;
  source: string;
  source_url: string;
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
      const body = await req.json();
      const listings: ListingPayload[] = Array.isArray(body) ? body : [body];
      let inserted = 0;
      let skipped = 0;

      for (const listing of listings) {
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
            .insert({ brand: listing.brand, model: listing.model })
            .select("id")
            .single();
          if (!newModel) {
            skipped++;
            continue;
          }
          modelId = newModel.id;
        } else {
          modelId = vehicleModel.id;
        }

        if (listing.source_url) {
          const { data: existing } = await supabase
            .from("listings")
            .select("id")
            .eq("source_url", listing.source_url)
            .maybeSingle();

          if (existing) {
            skipped++;
            continue;
          }
        }

        const { error } = await supabase.from("listings").insert({
          vehicle_model_id: modelId,
          year: listing.year,
          price: listing.price,
          kilometers: listing.kilometers,
          condition: listing.condition || "bueno",
          title: listing.title,
          description: listing.description || "",
          location: listing.location || "",
          source: listing.source || "api",
          source_url: listing.source_url || "",
          status: "activo",
        });

        if (!error) inserted++;
        else skipped++;
      }

      return new Response(
        JSON.stringify({ success: true, inserted, skipped }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (req.method === "GET") {
      const url = new URL(req.url);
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

      return new Response(JSON.stringify({ success: true, data, count: data?.length || 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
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
