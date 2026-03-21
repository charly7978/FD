import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ChatRequest {
  message: string;
  context?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { message, context }: ChatRequest = await req.json();
    const msgLower = message.toLowerCase();

    const { data: allListings } = await supabase
      .from("listings")
      .select("*, vehicle_models(brand, model, category)")
      .eq("status", "activo")
      .order("opportunity_score", { ascending: false });

    const { data: marketPrices } = await supabase
      .from("market_prices")
      .select("*, vehicle_models(brand, model)")
      .order("vehicle_model_id");

    const listings = allListings || [];
    const prices = marketPrices || [];
    const opportunities = listings.filter((l: any) => l.is_opportunity);

    const brands = [...new Set(listings.map((l: any) => l.vehicle_models?.brand).filter(Boolean))];
    const totalListings = listings.length;
    const totalOpportunities = opportunities.length;
    const avgDiscount = opportunities.length > 0
      ? Math.round(opportunities.reduce((s: number, l: any) => s + Number(l.discount_percentage), 0) / opportunities.length)
      : 0;

    let response = "";
    let suggestions: string[] = [];
    let relatedListings: any[] = [];

    const mentionsBrand = (brand: string) => msgLower.includes(brand.toLowerCase());
    const matchedBrand = brands.find((b: any) => mentionsBrand(b));

    if (msgLower.includes("oportunidad") || msgLower.includes("mejor") || msgLower.includes("ganga") || msgLower.includes("barato") || msgLower.includes("oferta")) {
      const top = opportunities.slice(0, 5);
      relatedListings = top;

      if (top.length === 0) {
        response = "En este momento no hay oportunidades destacadas en el mercado. El sistema monitorea publicaciones las 24 horas y te notificara apenas detecte una.";
      } else {
        response = `Hay ${totalOpportunities} oportunidades activas con un descuento promedio del ${avgDiscount}%. `;
        response += "Las mejores oportunidades ahora mismo son:\n\n";
        top.forEach((l: any, i: number) => {
          response += `${i + 1}. **${l.vehicle_models?.brand} ${l.vehicle_models?.model} ${l.year}** - $${Number(l.price).toLocaleString("es-AR")} (${Math.round(Number(l.discount_percentage))}% por debajo del mercado, score ${Math.round(Number(l.opportunity_score))}/100)\n`;
        });
        response += "\nEstas publicaciones tienen precios significativamente menores al promedio de mercado. Te recomiendo actuar rapido porque las oportunidades se van rapido.";
      }

      suggestions = ["Contame mas de la primera", "Que pickups hay baratas?", "Busco algo con menos de 50.000 km"];

    } else if (matchedBrand) {
      const brandListings = listings.filter((l: any) => l.vehicle_models?.brand?.toLowerCase() === matchedBrand.toLowerCase());
      const brandOpps = brandListings.filter((l: any) => l.is_opportunity);
      relatedListings = brandListings.slice(0, 5);

      const brandPrices = prices.filter((p: any) => p.vehicle_models?.brand?.toLowerCase() === matchedBrand.toLowerCase());
      const models = [...new Set(brandListings.map((l: any) => l.vehicle_models?.model))];

      response = `Tengo ${brandListings.length} publicaciones de **${matchedBrand}** activas`;
      if (brandOpps.length > 0) {
        response += `, de las cuales ${brandOpps.length} son oportunidades detectadas por el sistema.\n\n`;
      } else {
        response += ". Ninguna clasifica como oportunidad por ahora, pero los precios estan dentro del rango de mercado.\n\n";
      }

      response += `Modelos disponibles: ${models.join(", ")}\n\n`;

      brandListings.slice(0, 4).forEach((l: any) => {
        const tag = l.is_opportunity ? " [OPORTUNIDAD]" : "";
        response += `- **${l.vehicle_models?.model} ${l.year}** - $${Number(l.price).toLocaleString("es-AR")} - ${Number(l.kilometers).toLocaleString("es-AR")} km${tag}\n`;
      });

      if (brandPrices.length > 0) {
        response += `\nRango de precios de referencia en el mercado para ${matchedBrand}: $${Number(brandPrices.reduce((m: number, p: any) => Math.min(m, Number(p.min_price)), Infinity)).toLocaleString("es-AR")} a $${Number(brandPrices.reduce((m: number, p: any) => Math.max(m, Number(p.max_price)), 0)).toLocaleString("es-AR")}`;
      }

      suggestions = [`Cual ${matchedBrand} me conviene?`, `Hay oportunidades en ${matchedBrand}?`, "Busco una pickup"];

    } else if (msgLower.includes("pickup") || msgLower.includes("camioneta")) {
      const pickups = listings.filter((l: any) => l.vehicle_models?.category === "pickup");
      const pickupOpps = pickups.filter((l: any) => l.is_opportunity);
      relatedListings = pickups.slice(0, 5);

      response = `Hay ${pickups.length} pickups/camionetas disponibles`;
      if (pickupOpps.length > 0) {
        response += `, con ${pickupOpps.length} oportunidades.\n\n`;
      } else {
        response += ".\n\n";
      }

      pickups.forEach((l: any) => {
        const tag = l.is_opportunity ? " [OPORTUNIDAD -" + Math.round(Number(l.discount_percentage)) + "%]" : "";
        response += `- **${l.vehicle_models?.brand} ${l.vehicle_models?.model} ${l.year}** - $${Number(l.price).toLocaleString("es-AR")} - ${Number(l.kilometers).toLocaleString("es-AR")} km - ${l.location.split(" - ")[0]}${tag}\n`;
      });

      response += "\nLas pickups mas buscadas en Argentina son la Toyota Hilux, Ford Ranger, VW Amarok y Nissan Frontier. Si necesitas una para trabajo, priorizaria diesel y 4x4.";

      suggestions = ["Cual pickup tiene mejor descuento?", "Hilux o Ranger?", "Busco algo mas chico"];

    } else if (msgLower.includes("suv") || msgLower.includes("familiar")) {
      const suvs = listings.filter((l: any) => l.vehicle_models?.category === "suv");
      relatedListings = suvs.slice(0, 5);

      response = `Hay ${suvs.length} SUVs disponibles.\n\n`;
      suvs.forEach((l: any) => {
        const tag = l.is_opportunity ? " [OPORTUNIDAD]" : "";
        response += `- **${l.vehicle_models?.brand} ${l.vehicle_models?.model} ${l.year}** - $${Number(l.price).toLocaleString("es-AR")} - ${Number(l.kilometers).toLocaleString("es-AR")} km${tag}\n`;
      });

      response += "\nPara uso familiar las SUV mas recomendadas en Argentina son la Honda HR-V, Renault Duster y Peugeot 2008 por su relacion precio-equipamiento.";

      suggestions = ["Cual tiene mejor precio?", "Busco algo con pocos km", "Mostrame oportunidades"];

    } else if (msgLower.includes("precio") || msgLower.includes("cuanto") || msgLower.includes("vale") || msgLower.includes("cuesta") || msgLower.includes("cotiza")) {
      response = "Te paso un resumen de precios promedio del mercado argentino actual:\n\n";

      const modelPrices: Record<string, { brand: string; model: string; prices: any[] }> = {};
      prices.forEach((p: any) => {
        const key = `${p.vehicle_models?.brand} ${p.vehicle_models?.model}`;
        if (!modelPrices[key]) {
          modelPrices[key] = { brand: p.vehicle_models?.brand, model: p.vehicle_models?.model, prices: [] };
        }
        modelPrices[key].prices.push(p);
      });

      Object.entries(modelPrices).slice(0, 10).forEach(([name, data]) => {
        const latest = data.prices.sort((a: any, b: any) => b.year - a.year)[0];
        response += `- **${name} ${latest.year}**: $${Number(latest.avg_price).toLocaleString("es-AR")} (rango: $${Number(latest.min_price).toLocaleString("es-AR")} - $${Number(latest.max_price).toLocaleString("es-AR")})\n`;
      });

      response += "\nEstos precios se basan en analisis de publicaciones reales del mercado. Preguntame por un modelo especifico para mas detalle.";

      suggestions = ["Cuanto sale una Hilux 2020?", "Que puedo comprar con 15 millones?", "Que se deprecia menos?"];

    } else if (msgLower.includes("presupuesto") || msgLower.includes("millon") || msgLower.match(/\d{6,}/)) {
      const numbers = msgLower.match(/\d+/g);
      let budget = 0;
      if (numbers) {
        budget = Math.max(...numbers.map(Number));
        if (budget < 1000) budget = budget * 1000000;
      }

      if (budget > 0) {
        const inBudget = listings
          .filter((l: any) => Number(l.price) <= budget)
          .sort((a: any, b: any) => Number(b.opportunity_score) - Number(a.opportunity_score));
        relatedListings = inBudget.slice(0, 5);

        response = `Con un presupuesto de $${budget.toLocaleString("es-AR")} tenes ${inBudget.length} opciones:\n\n`;
        inBudget.slice(0, 5).forEach((l: any) => {
          const tag = l.is_opportunity ? " [OPORTUNIDAD]" : "";
          response += `- **${l.vehicle_models?.brand} ${l.vehicle_models?.model} ${l.year}** - $${Number(l.price).toLocaleString("es-AR")} - ${Number(l.kilometers).toLocaleString("es-AR")} km - Score: ${Math.round(Number(l.opportunity_score))}${tag}\n`;
        });

        if (inBudget.length === 0) {
          response = `Con $${budget.toLocaleString("es-AR")} no hay opciones disponibles en este momento. El vehiculo mas economico disponible es **${listings[listings.length - 1]?.vehicle_models?.brand} ${listings[listings.length - 1]?.vehicle_models?.model}** a $${Number(listings[listings.length - 1]?.price).toLocaleString("es-AR")}.`;
        }
      } else {
        response = "Decime tu presupuesto en pesos argentinos y te muestro las mejores opciones. Por ejemplo: 'Tengo 15 millones' o 'Busco algo por 20000000'.";
      }

      suggestions = ["Mostrame solo oportunidades", "Algo con pocos km?", "Preferiblemente automatico"];

    } else if (msgLower.includes("km") || msgLower.includes("kilometr")) {
      const lowKm = listings
        .filter((l: any) => Number(l.kilometers) < 50000)
        .sort((a: any, b: any) => Number(a.kilometers) - Number(b.kilometers));
      relatedListings = lowKm.slice(0, 5);

      response = `Hay ${lowKm.length} vehiculos con menos de 50.000 km:\n\n`;
      lowKm.forEach((l: any) => {
        const tag = l.is_opportunity ? " [OPORTUNIDAD]" : "";
        response += `- **${l.vehicle_models?.brand} ${l.vehicle_models?.model} ${l.year}** - ${Number(l.kilometers).toLocaleString("es-AR")} km - $${Number(l.price).toLocaleString("es-AR")}${tag}\n`;
      });

      response += "\nUn vehiculo con menos de 50.000 km generalmente esta en excelente estado mecanico. Tene en cuenta que kilometraje bajo no siempre significa mejor estado; es importante verificar el historial de mantenimiento.";

      suggestions = ["Cual es la mejor oportunidad?", "Busco con menos de 30.000 km", "Cuales son automaticos?"];

    } else if (msgLower.includes("hola") || msgLower.includes("buenas") || msgLower.includes("hey") || msgLower.includes("que tal")) {
      response = `Hola! Soy el asistente de AutoOportunidades. Estoy monitoreando el mercado automotor argentino las 24 horas del dia.\n\n`;
      response += `Ahora mismo tengo:\n`;
      response += `- **${totalListings}** publicaciones activas\n`;
      response += `- **${totalOpportunities}** oportunidades detectadas\n`;
      response += `- **${avgDiscount}%** descuento promedio en oportunidades\n`;
      response += `- **${brands.length}** marcas monitoreadas\n\n`;
      response += "Preguntame lo que necesites: puedo buscar vehiculos por marca, precio, tipo, kilometraje, o mostrarte las mejores oportunidades del momento.";

      suggestions = ["Mostrame las mejores oportunidades", "Busco una camioneta", "Que puedo comprar con 20 millones?"];

    } else if (msgLower.includes("consejo") || msgLower.includes("recomiend") || msgLower.includes("tip") || msgLower.includes("ayuda")) {
      response = "Estos son mis consejos para comprar un usado en Argentina:\n\n";
      response += "1. **Verificar la documentacion**: Titulo, cedula verde, VTV al dia, libre de deuda de patentes y multas.\n\n";
      response += "2. **Revisar el historial**: Pedi el informe de dominio en el Registro Automotor. Te muestra si tiene prendas, embargos o fue robado.\n\n";
      response += "3. **Inspeccion mecanica**: Llevalo a un mecanico de confianza ANTES de comprar. Una inspeccion pre-compra cuesta poco y te ahorra millones.\n\n";
      response += "4. **Comparar precios**: Usa esta app para ver si el precio esta por debajo del mercado. Un descuento mayor al 15% es una buena oportunidad.\n\n";
      response += "5. **Desconfiar de precios muy bajos**: Si es demasiado bueno para ser verdad, probablemente lo sea. Verifica todo.\n\n";
      response += "6. **Negociar**: Los vendedores que marcan 'urgente' o 'por viaje' generalmente tienen margen para negociar.\n\n";
      response += `Ahora mismo hay **${totalOpportunities} oportunidades** con descuentos reales verificados en el mercado.`;

      suggestions = ["Mostrame oportunidades", "Que marca se deprecia menos?", "Busco mi primer auto"];

    } else if (msgLower.includes("deprecia") || msgLower.includes("reventa") || msgLower.includes("inversion")) {
      response = "En el mercado argentino, los vehiculos que mejor mantienen su valor son:\n\n";
      response += "1. **Toyota Hilux** - La reina de la reventa. Pierde muy poco valor y siempre tiene demanda alta.\n";
      response += "2. **Toyota Corolla** - El sedan que menos se deprecia. Confiable y muy buscado.\n";
      response += "3. **Ford Ranger** - Excelente reventa, especialmente las versiones diesel 4x4.\n";
      response += "4. **VW Amarok** - Muy valorada en el mercado de usados.\n";
      response += "5. **Honda Civic** - Mantiene bien su precio por confiabilidad y equipamiento.\n\n";
      response += "En general, las pickups diesel se deprecian menos que los autos chicos. Si pensas en reventa a futuro, Toyota y Honda son las marcas mas seguras.";

      suggestions = ["Hay Hilux en oferta?", "Mostrame Toyotas", "Busco algo para revender"];

    } else {
      response = `Entiendo tu consulta. Tengo ${totalListings} publicaciones activas con ${totalOpportunities} oportunidades detectadas.\n\n`;
      response += "Puedo ayudarte con:\n";
      response += "- **Buscar por marca**: 'Mostrame Toyotas', 'Hay Fords?'\n";
      response += "- **Buscar por tipo**: 'Pickups', 'SUVs', 'Sedanes'\n";
      response += "- **Buscar por presupuesto**: 'Tengo 15 millones'\n";
      response += "- **Ver oportunidades**: 'Mejores ofertas', 'Gangas'\n";
      response += "- **Consejos de compra**: 'Dame tips para comprar'\n";
      response += "- **Precios de mercado**: 'Cuanto vale un Corolla 2020?'\n";
      response += "- **Depreciacion**: 'Que auto se deprecia menos?'\n\n";
      response += "Preguntame lo que necesites!";

      suggestions = ["Mejores oportunidades", "Busco camioneta", "Tengo 20 millones de presupuesto"];
    }

    return new Response(
      JSON.stringify({
        response,
        suggestions,
        relatedListings: relatedListings.map((l: any) => ({
          id: l.id,
          title: l.title,
          price: l.price,
          year: l.year,
          brand: l.vehicle_models?.brand,
          model: l.vehicle_models?.model,
          is_opportunity: l.is_opportunity,
          opportunity_score: l.opportunity_score,
          discount_percentage: l.discount_percentage,
        })),
        stats: { totalListings, totalOpportunities, avgDiscount, brands: brands.length },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        response: "Disculpa, hubo un error procesando tu consulta. Intenta de nuevo.",
        suggestions: ["Mostrame oportunidades", "Hola"],
        relatedListings: [],
        stats: {},
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
