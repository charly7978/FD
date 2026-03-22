import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequest {
  message: string;
  session_history?: ChatMessage[];
}

type Intent =
  | { type: "greeting" }
  | { type: "search_brand"; brand: string }
  | { type: "search_category"; category: string }
  | { type: "search_budget"; amount: number }
  | { type: "search_km"; maxKm: number }
  | { type: "opportunities" }
  | { type: "prices" }
  | { type: "compare"; indices: number[] }
  | { type: "detail"; index: number }
  | { type: "advice" }
  | { type: "depreciation" }
  | { type: "score_explain"; index: number }
  | { type: "negotiation" }
  | { type: "risk" }
  | { type: "stats" }
  | { type: "unknown" };

const BRANDS: Record<string, string> = {
  toyota: "Toyota", hilux: "Toyota", corolla: "Toyota", etios: "Toyota", yaris: "Toyota",
  ford: "Ford", ranger: "Ford", focus: "Ford", fiesta: "Ford", ecosport: "Ford",
  chevrolet: "Chevrolet", chevy: "Chevrolet", cruze: "Chevrolet", onix: "Chevrolet", s10: "Chevrolet", tracker: "Chevrolet",
  volkswagen: "Volkswagen", vw: "Volkswagen", gol: "Volkswagen", polo: "Volkswagen", amarok: "Volkswagen", vento: "Volkswagen",
  fiat: "Fiat", cronos: "Fiat", argo: "Fiat", toro: "Fiat",
  renault: "Renault", duster: "Renault", sandero: "Renault", kwid: "Renault",
  honda: "Honda", civic: "Honda", "hr-v": "Honda", hrv: "Honda",
  peugeot: "Peugeot", "208": "Peugeot", "2008": "Peugeot",
  nissan: "Nissan", versa: "Nissan", frontier: "Nissan",
};

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  pickup: ["pickup", "camioneta", "camionetas", "chata"],
  suv: ["suv", "suvs", "familiar", "familiares", "4x4"],
  sedan: ["sedan", "sedanes", "auto", "autos"],
  hatchback: ["hatchback", "hatch", "compacto", "compactos"],
};

function parseIntent(msg: string, history: ChatMessage[]): Intent {
  const m = msg.toLowerCase().trim();
  const words = m.split(/\s+/);

  if (/^(hola|buenas|hey|buen dia|buenos dias|que tal|hi|hello)/.test(m)) {
    return { type: "greeting" };
  }

  if (/compar[aeo]|vs\.?|versus|diferencia/.test(m)) {
    const nums = m.match(/(\d+)/g);
    if (nums && nums.length >= 2) {
      return { type: "compare", indices: nums.map(Number).slice(0, 3) };
    }
    return { type: "compare", indices: [1, 2] };
  }

  if (/explic[ao].*score|score.*explic|por ?que.*oportunidad|como.*calcula|confianza/.test(m)) {
    const numMatch = m.match(/(\d+)/);
    return { type: "score_explain", index: numMatch ? Number(numMatch[1]) : 1 };
  }

  if (/(contame|detalle|mas info|mas sobre).*(primer|segund|tercer|\d)/.test(m) || /^(la |el )?(primer|segund|tercer|\d)/.test(m)) {
    const numMatch = m.match(/(\d+)/);
    const ordinals: Record<string, number> = { primer: 1, segund: 2, tercer: 3, cuart: 4, quint: 5 };
    let idx = 1;
    if (numMatch) idx = Number(numMatch[1]);
    else {
      for (const [key, val] of Object.entries(ordinals)) {
        if (m.includes(key)) { idx = val; break; }
      }
    }
    return { type: "detail", index: idx };
  }

  if (/negoci|ofertar|oferta.*inicial|precio.*objetivo|regateo|cuanto.*ofrec/.test(m)) {
    return { type: "negotiation" };
  }

  if (/riesgo|estafa|fraude|seguro|documento|confiable|sospechos/.test(m)) {
    return { type: "risk" };
  }

  if (/consejo|recomiend|tip|ayuda.*compr|guia/.test(m)) {
    return { type: "advice" };
  }

  if (/deprecia|reventa|inversion|valor.*futuro|mantien.*precio/.test(m)) {
    return { type: "depreciation" };
  }

  if (/estad[ií]stica|resumen|dashboard|cuant[oa]s.*hay|estado.*mercado|mercado.*hoy/.test(m)) {
    return { type: "stats" };
  }

  if (/oportunidad|mejor[es]?.*oferta|ganga|barato|descuento|rebaja|liquidaci/.test(m)) {
    return { type: "opportunities" };
  }

  if (/precio|cuanto|vale|cuesta|cotiza|referencia.*precio/.test(m)) {
    return { type: "prices" };
  }

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => words.includes(kw) || m.includes(kw))) {
      return { type: "search_category", category };
    }
  }

  for (const [keyword, brand] of Object.entries(BRANDS)) {
    if (words.includes(keyword) || m.includes(keyword)) {
      return { type: "search_brand", brand };
    }
  }

  const budgetPatterns = [
    /(\d+)\s*millon/,
    /(\d+)\s*palos/,
    /(\d{6,})/,
    /presupuesto.*?(\d+)/,
    /tengo\s+(\d+)/,
    /\$\s*(\d+)/,
  ];
  for (const pat of budgetPatterns) {
    const match = m.match(pat);
    if (match) {
      let amount = Number(match[1]);
      if (amount < 1000) amount *= 1000000;
      if (amount > 100000) return { type: "search_budget", amount };
    }
  }

  if (/(\d+)\s*km|kilometr/.test(m)) {
    const kmMatch = m.match(/(\d+)\s*\.?\s*(\d*)\s*km/);
    if (kmMatch) {
      const km = Number(kmMatch[1] + (kmMatch[2] || "")) || 50000;
      return { type: "search_km", maxKm: km > 1000 ? km : km * 1000 };
    }
    return { type: "search_km", maxKm: 50000 };
  }

  if (history.length > 0) {
    const lastAssistant = [...history].reverse().find((h) => h.role === "assistant");
    if (lastAssistant) {
      if (/de esas|de esos|entre esas|de las anteriores|filtrar|acotar/.test(m)) {
        return { type: "opportunities" };
      }
    }
  }

  return { type: "unknown" };
}

function formatPrice(n: number): string {
  return "$" + Number(n).toLocaleString("es-AR");
}

function formatKm(n: number): string {
  return Number(n).toLocaleString("es-AR") + " km";
}

function buildScoreExplanation(l: any): string {
  let text = `**Desglose del score para ${l.vehicle_models?.brand || ""} ${l.vehicle_models?.model || ""} ${l.year}:**\n\n`;
  text += `- Ajuste al mercado: ${Math.round(Number(l.market_fit_score || 0))}/100 (peso 40%)\n`;
  text += `- Calidad del aviso: ${Math.round(Number(l.listing_quality_score || 0))}/100 (peso 10%)\n`;
  text += `- Riesgo vendedor: ${Math.round(Number(l.seller_risk_score || 0))}/100 (peso 15%) - mayor es mejor\n`;
  text += `- Frescura: ${Math.round(Number(l.freshness_score || 0))}/100 (peso 15%)\n`;
  text += `- Confianza estadistica: ${Math.round(Number(l.confidence_score || 0))}/100 (peso 20%)\n`;
  text += `- **Score final: ${Math.round(Number(l.opportunity_score || 0))}/100**\n\n`;

  const discount = Number(l.discount_percentage || 0);
  if (discount > 20) {
    text += `El precio esta un ${Math.round(discount)}% por debajo de la referencia de mercado, lo cual es significativo. `;
  } else if (discount > 10) {
    text += `El descuento del ${Math.round(discount)}% es moderado respecto al mercado. `;
  } else {
    text += `El precio esta cerca del promedio de mercado. `;
  }

  const confidence = Number(l.confidence_score || 0);
  if (confidence < 40) {
    text += `La confianza es baja porque hay pocas publicaciones comparables para contrastar.`;
  } else if (confidence < 70) {
    text += `La confianza es moderada, hay suficientes comparables pero podria mejorar con mas datos.`;
  } else {
    text += `La confianza es alta, hay buena cantidad de publicaciones similares para validar el precio.`;
  }

  return text;
}

function listingToLine(l: any, idx: number): string {
  const brand = l.vehicle_models?.brand || "";
  const model = l.vehicle_models?.model || "";
  const tags: string[] = [];
  if (l.is_opportunity) tags.push(`-${Math.round(Number(l.discount_percentage))}%`);
  if (l.transmission && l.transmission !== "unknown") tags.push(l.transmission);
  if (l.fuel_type && l.fuel_type !== "unknown") tags.push(l.fuel_type);
  const tagStr = tags.length > 0 ? ` [${tags.join(", ")}]` : "";
  const conf = Number(l.confidence_score || 0) > 0 ? ` | confianza: ${Math.round(Number(l.confidence_score))}/100` : "";
  return `${idx}. **${brand} ${model} ${l.year}** - ${formatPrice(l.price)} - ${formatKm(l.kilometers)} - score ${Math.round(Number(l.opportunity_score))}/100${conf}${tagStr}`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { message, session_history }: ChatRequest = await req.json();
    const history = session_history || [];
    const intent = parseIntent(message, history);

    const { data: allListings } = await supabase
      .from("listings")
      .select("*, vehicle_models(brand, model, category, transmission, fuel_type, engine, traction)")
      .eq("status", "activo")
      .order("opportunity_score", { ascending: false });

    const { data: marketPrices } = await supabase
      .from("market_prices")
      .select("*, vehicle_models(brand, model)")
      .order("vehicle_model_id");

    const { data: lastRun } = await supabase
      .from("ingestion_runs")
      .select("source, finished_at, status, listings_new, listings_updated")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const listings = allListings || [];
    const prices = marketPrices || [];
    const opportunities = listings.filter((l: any) => l.is_opportunity);
    const brands = [...new Set(listings.map((l: any) => l.vehicle_models?.brand).filter(Boolean))];
    const totalListings = listings.length;
    const totalOpportunities = opportunities.length;
    const avgDiscount = opportunities.length > 0
      ? Math.round(opportunities.reduce((s: number, l: any) => s + Number(l.discount_percentage), 0) / opportunities.length)
      : 0;
    const avgConfidence = opportunities.length > 0
      ? Math.round(opportunities.reduce((s: number, l: any) => s + Number(l.confidence_score || 0), 0) / opportunities.length)
      : 0;

    let response = "";
    let suggestions: string[] = [];
    let relatedListings: any[] = [];

    const lastRunInfo = lastRun
      ? `Ultima ingesta: ${lastRun.source} - ${lastRun.status} - ${lastRun.listings_new || 0} nuevas, ${lastRun.listings_updated || 0} actualizadas`
      : "Sin datos de ingesta recientes";

    switch (intent.type) {
      case "greeting": {
        const freshest = listings.length > 0 ? listings.reduce((a: any, b: any) => new Date(a.first_seen) > new Date(b.first_seen) ? a : b) : null;
        const freshAge = freshest ? Math.round((Date.now() - new Date(freshest.first_seen).getTime()) / (1000 * 60 * 60)) : 0;

        response = `Hola! Soy el asistente de AutoOportunidades.\n\n`;
        response += `**Estado del mercado ahora:**\n`;
        response += `- ${totalListings} publicaciones activas monitoreadas\n`;
        response += `- ${totalOpportunities} oportunidades detectadas (descuento promedio ${avgDiscount}%)\n`;
        response += `- Confianza promedio del scoring: ${avgConfidence}/100\n`;
        response += `- ${brands.length} marcas en seguimiento\n`;
        response += `- Publicacion mas reciente: hace ${freshAge < 24 ? freshAge + " horas" : Math.round(freshAge / 24) + " dias"}\n`;
        response += `- ${lastRunInfo}\n\n`;
        response += `Preguntame lo que necesites. Puedo buscar por marca, tipo, presupuesto, explicarte por que algo es oportunidad, comparar vehiculos, o darte consejos de compra.`;
        suggestions = ["Mejores oportunidades", "Busco camioneta", "Tengo 20 millones de presupuesto", "Como se calcula el score?"];
        break;
      }

      case "opportunities": {
        const top = opportunities.slice(0, 6);
        relatedListings = top;

        if (top.length === 0) {
          response = `No hay oportunidades detectadas en este momento. Eso puede significar que los precios del mercado estan parejos o que faltan datos de referencia para calcular con confianza.\n\n${lastRunInfo}`;
        } else {
          response = `**${totalOpportunities} oportunidades activas** (descuento promedio ${avgDiscount}%, confianza promedio ${avgConfidence}/100):\n\n`;
          top.forEach((l: any, i: number) => { response += listingToLine(l, i + 1) + "\n"; });
          response += `\nEstos scores combinan 5 factores: ajuste al mercado, calidad del aviso, riesgo del vendedor, frescura y confianza estadistica. Pedime "explicame el score de la 1" para ver el desglose.`;
        }
        suggestions = ["Explicame el score de la 1", "Comparame la 1 y la 2", "Solo pickups", "Solo con menos de 50.000 km"];
        break;
      }

      case "search_brand": {
        const brandListings = listings.filter((l: any) => l.vehicle_models?.brand === intent.brand);
        const brandOpps = brandListings.filter((l: any) => l.is_opportunity);
        relatedListings = brandListings.slice(0, 6);

        const brandPrices = prices.filter((p: any) => p.vehicle_models?.brand === intent.brand);
        const models = [...new Set(brandListings.map((l: any) => l.vehicle_models?.model))];

        response = `**${intent.brand}** - ${brandListings.length} publicaciones activas`;
        if (brandOpps.length > 0) {
          response += `, ${brandOpps.length} oportunidades.\n\n`;
        } else {
          response += `. Ninguna clasifica como oportunidad por ahora.\n\n`;
        }

        if (models.length > 0) response += `Modelos: ${models.join(", ")}\n\n`;

        brandListings.slice(0, 6).forEach((l: any, i: number) => {
          response += listingToLine(l, i + 1) + "\n";
        });

        if (brandPrices.length > 0) {
          const minRef = Math.min(...brandPrices.map((p: any) => Number(p.min_price)));
          const maxRef = Math.max(...brandPrices.map((p: any) => Number(p.max_price)));
          response += `\nReferencia de mercado ${intent.brand}: ${formatPrice(minRef)} a ${formatPrice(maxRef)}`;
        }

        suggestions = [`Mejor oportunidad en ${intent.brand}`, `Explicame el score de la 1`, `Comparar modelos de ${intent.brand}`, "Busco otra marca"];
        break;
      }

      case "search_category": {
        const catListings = listings.filter((l: any) => l.vehicle_models?.category === intent.category);
        const catOpps = catListings.filter((l: any) => l.is_opportunity);
        relatedListings = catListings.slice(0, 6);

        const catName = intent.category === "pickup" ? "Pickups/Camionetas" : intent.category === "suv" ? "SUVs" : intent.category === "sedan" ? "Sedanes" : intent.category;

        response = `**${catName}** - ${catListings.length} publicaciones, ${catOpps.length} oportunidades.\n\n`;

        if (catListings.length === 0) {
          response += "No hay publicaciones en esta categoria por ahora.";
        } else {
          catListings.slice(0, 6).forEach((l: any, i: number) => {
            response += listingToLine(l, i + 1) + "\n";
          });

          if (intent.category === "pickup") {
            response += "\nEn el mercado argentino las pickups mantienen muy bien su valor, especialmente las diesel 4x4. Toyota Hilux y Ford Ranger lideran en reventa.";
          } else if (intent.category === "suv") {
            response += "\nLas SUV mas buscadas son Honda HR-V, Renault Duster y Peugeot 2008 por relacion precio-equipamiento.";
          }
        }

        suggestions = ["Cual tiene mejor score?", "Solo oportunidades", "Busco con pocos km", "Presupuesto de 25 millones"];
        break;
      }

      case "search_budget": {
        const inBudget = listings
          .filter((l: any) => Number(l.price) <= intent.amount)
          .sort((a: any, b: any) => Number(b.opportunity_score) - Number(a.opportunity_score));
        relatedListings = inBudget.slice(0, 6);

        if (inBudget.length === 0) {
          const cheapest = listings.length > 0 ? listings[listings.length - 1] : null;
          response = `Con ${formatPrice(intent.amount)} no hay opciones disponibles.`;
          if (cheapest) response += ` El vehiculo mas economico es ${cheapest.vehicle_models?.brand} ${cheapest.vehicle_models?.model} a ${formatPrice(cheapest.price)}.`;
        } else {
          const budgetOpps = inBudget.filter((l: any) => l.is_opportunity);
          response = `**${inBudget.length} vehiculos hasta ${formatPrice(intent.amount)}** (${budgetOpps.length} oportunidades):\n\n`;
          inBudget.slice(0, 6).forEach((l: any, i: number) => {
            response += listingToLine(l, i + 1) + "\n";
          });
          response += `\nOrdenados por score de oportunidad. El score combina precio relativo, calidad del aviso, riesgo y confianza.`;
        }
        suggestions = ["Solo oportunidades", "Explicame el score de la 1", "Busco algo con pocos km", "Que se deprecia menos?"];
        break;
      }

      case "search_km": {
        const lowKm = listings
          .filter((l: any) => Number(l.kilometers) <= intent.maxKm)
          .sort((a: any, b: any) => Number(a.kilometers) - Number(b.kilometers));
        relatedListings = lowKm.slice(0, 6);

        response = `**${lowKm.length} vehiculos con menos de ${formatKm(intent.maxKm)}:**\n\n`;
        lowKm.slice(0, 6).forEach((l: any, i: number) => {
          response += listingToLine(l, i + 1) + "\n";
        });
        response += `\nKilometraje bajo no siempre significa mejor estado. Verificar historial de service es clave. Un auto con 50.000 km de ruta puede estar mejor que uno con 30.000 km urbanos.`;
        suggestions = ["Cual es la mejor oportunidad?", "Menos de 30.000 km", "Solo automaticos"];
        break;
      }

      case "compare": {
        const prevListings = history.length > 0 ? relatedListings : opportunities;
        const pool = prevListings.length > 0 ? prevListings : listings;
        const items = intent.indices.map((i) => pool[i - 1]).filter(Boolean);

        if (items.length < 2) {
          response = "Necesito al menos 2 vehiculos para comparar. Primero busca algunas opciones y despues decime 'compara la 1 y la 2'.";
        } else {
          response = "**Comparacion:**\n\n";
          const headers = ["", ...items.map((_: any, i: number) => `Opcion ${intent.indices[i]}`)];
          const rows = [
            ["Vehiculo", ...items.map((l: any) => `${l.vehicle_models?.brand} ${l.vehicle_models?.model} ${l.year}`)],
            ["Precio", ...items.map((l: any) => formatPrice(l.price))],
            ["Kilometraje", ...items.map((l: any) => formatKm(l.kilometers))],
            ["Condicion", ...items.map((l: any) => l.condition || "-")],
            ["Transmision", ...items.map((l: any) => l.transmission !== "unknown" ? l.transmission : "-")],
            ["Combustible", ...items.map((l: any) => l.fuel_type !== "unknown" ? l.fuel_type : "-")],
            ["Descuento", ...items.map((l: any) => `${Math.round(Number(l.discount_percentage))}%`)],
            ["Score", ...items.map((l: any) => `${Math.round(Number(l.opportunity_score))}/100`)],
            ["Confianza", ...items.map((l: any) => `${Math.round(Number(l.confidence_score || 0))}/100`)],
            ["Ubicacion", ...items.map((l: any) => l.location?.split(" - ")[0] || "-")],
          ];
          rows.forEach((row) => {
            response += `**${row[0]}:** ${row.slice(1).join(" | ")}\n`;
          });

          const best = items.reduce((a: any, b: any) => Number(a.opportunity_score) > Number(b.opportunity_score) ? a : b);
          response += `\nSegun el analisis multicapa, **${best.vehicle_models?.brand} ${best.vehicle_models?.model} ${best.year}** tiene el mejor score (${Math.round(Number(best.opportunity_score))}/100).`;

          relatedListings = items;
        }
        suggestions = ["Explicame el score de la 1", "Cual se deprecia menos?", "Hay riesgos?"];
        break;
      }

      case "detail": {
        const pool = opportunities.length > 0 ? opportunities : listings;
        const item = pool[intent.index - 1];
        if (!item) {
          response = `No encuentro el vehiculo #${intent.index}. Hay ${pool.length} opciones disponibles.`;
        } else {
          relatedListings = [item];
          response = `**${item.vehicle_models?.brand} ${item.vehicle_models?.model} ${item.year}**\n\n`;
          response += `- Precio: ${formatPrice(item.price)}\n`;
          response += `- Kilometraje: ${formatKm(item.kilometers)}\n`;
          response += `- Condicion: ${item.condition}\n`;
          if (item.transmission !== "unknown") response += `- Transmision: ${item.transmission}\n`;
          if (item.fuel_type !== "unknown") response += `- Combustible: ${item.fuel_type}\n`;
          if (item.traction !== "unknown") response += `- Traccion: ${item.traction}\n`;
          if (item.trim_name) response += `- Version: ${item.trim_name}\n`;
          response += `- Ubicacion: ${item.location}\n`;
          response += `- Vendedor: ${item.seller_type || "particular"}\n`;
          response += `- Fuente: ${item.source}\n`;
          response += `- Score: ${Math.round(Number(item.opportunity_score))}/100\n`;
          response += `- Confianza: ${Math.round(Number(item.confidence_score || 0))}/100\n`;
          response += `- Descuento vs mercado: ${Math.round(Number(item.discount_percentage))}%\n\n`;
          if (item.description) response += `**Descripcion:** ${item.description.substring(0, 300)}${item.description.length > 300 ? "..." : ""}\n\n`;
          response += buildScoreExplanation(item);
        }
        suggestions = ["Hay riesgos en esta publicacion?", "Cuanto deberia ofrecer?", "Comparar con otra", "Ver oportunidades"];
        break;
      }

      case "score_explain": {
        const pool = opportunities.length > 0 ? opportunities : listings;
        const item = pool[intent.index - 1];
        if (!item) {
          response = `No encuentro el vehiculo #${intent.index}.`;
        } else {
          relatedListings = [item];
          response = buildScoreExplanation(item);
        }
        suggestions = ["Ver detalle completo", "Comparar opciones", "Buscar otra cosa"];
        break;
      }

      case "negotiation": {
        const topOpp = opportunities[0];
        if (topOpp) {
          const price = Number(topOpp.price);
          const target = Math.round(price * 0.92);
          const initial = Math.round(price * 0.85);
          const ceiling = Math.round(price * 0.97);
          relatedListings = [topOpp];

          response = `**Sugerencia de negociacion para ${topOpp.vehicle_models?.brand} ${topOpp.vehicle_models?.model} ${topOpp.year}:**\n\n`;
          response += `- Precio publicado: ${formatPrice(price)}\n`;
          response += `- Oferta inicial sugerida: ${formatPrice(initial)} (15% menos)\n`;
          response += `- Precio objetivo: ${formatPrice(target)} (8% menos)\n`;
          response += `- Techo maximo recomendado: ${formatPrice(ceiling)} (3% menos)\n\n`;
          response += `**Argumentos para negociar:**\n`;
          if (Number(topOpp.kilometers) > 60000) response += `- Kilometraje alto (${formatKm(topOpp.kilometers)}), implica mayor desgaste\n`;
          if (topOpp.description?.toLowerCase().includes("urgente")) response += `- El vendedor indica urgencia, hay margen de negociacion\n`;
          response += `- Siempre pedir el informe de dominio antes de cerrar\n`;
          response += `- Si paga de contado, pedir descuento adicional del 5-8%\n`;
          response += `- Verificar estado real con inspeccion mecanica pre-compra\n\n`;
          response += `**Importante:** Estos valores son orientativos basados en el analisis de mercado. La negociacion real depende de la urgencia del vendedor, el estado real del vehiculo y las condiciones de pago.`;
        } else {
          response = "Para darte sugerencias de negociacion, primero busca un vehiculo que te interese. Despues preguntame 'cuanto deberia ofrecer?' o 'ayudame a negociar'.";
        }
        suggestions = ["Hay riesgos?", "Ver mas oportunidades", "Busco otra cosa"];
        break;
      }

      case "risk": {
        response = "**Senales de riesgo en publicaciones de usados:**\n\n";
        response += "**Riesgo alto:**\n";
        response += "- Precio mas de 30% debajo del mercado sin justificacion clara\n";
        response += "- Texto muy corto o generico, sin datos especificos\n";
        response += "- No acepta inspeccion previa ni ver el auto antes\n";
        response += "- Pide seña antes de ver el vehiculo\n";
        response += "- Fotos robadas de otros avisos o de baja calidad\n\n";
        response += "**Verificaciones obligatorias:**\n";
        response += "1. Informe de dominio en el Registro Automotor (deudas, prendas, embargos, robos)\n";
        response += "2. Verificacion policial (VTV si aplica)\n";
        response += "3. Coincidencia de numeros de motor y chasis con la documentacion\n";
        response += "4. Historial de service (idealmente oficial)\n";
        response += "5. Estado de patentes y multas\n";
        response += "6. Grabado de autopartes\n\n";

        if (opportunities.length > 0) {
          const risky = opportunities.filter((l: any) => Number(l.seller_risk_score || 50) < 35);
          if (risky.length > 0) {
            response += `**Atencion:** ${risky.length} publicaciones activas tienen score de riesgo bajo (vendedor sospechoso o precio demasiado agresivo). Verificar con cuidado antes de avanzar.`;
          } else {
            response += "Las oportunidades actuales no presentan senales de riesgo elevado en nuestro analisis automatico, pero SIEMPRE verificar documentacion.";
          }
        }
        suggestions = ["Ver oportunidades", "Consejos de compra", "Buscar vehiculo"];
        break;
      }

      case "advice": {
        response = "**Guia de compra de usados en Argentina:**\n\n";
        response += "**Antes de contactar:**\n";
        response += "1. Compara el precio en esta app - si el score es alto y la confianza tambien, es genuina\n";
        response += "2. Revisa cuanto tiempo lleva publicado - mas de 30 dias puede indicar margen de negociacion\n";
        response += "3. Verifica que el vendedor tenga datos de contacto reales\n\n";
        response += "**Al ver el auto:**\n";
        response += "4. Lleva un mecanico de confianza para inspeccion pre-compra\n";
        response += "5. Verifica numeros de motor/chasis con documentacion\n";
        response += "6. Revisa estado de cubiertas, frenos, suspension, aire acondicionado\n";
        response += "7. Pedi el service book y verifica si fue oficial\n\n";
        response += "**Documentacion:**\n";
        response += "8. Informe de dominio ($$ en el Registro Automotor) - imprescindible\n";
        response += "9. Libre deuda de patentes y multas\n";
        response += "10. VTV vigente\n";
        response += "11. Titulo del automotor y cedula verde\n\n";
        response += "**Costos ocultos a considerar:**\n";
        response += "- Transferencia (~1-2% del valor fiscal)\n";
        response += "- Formularios 08 y CETA\n";
        response += "- VTV si vencio\n";
        response += "- Seguro (cotizar antes)\n";
        response += "- Reparaciones inmediatas si las hay\n\n";
        response += `Ahora mismo hay **${totalOpportunities} oportunidades** verificadas en el mercado.`;
        suggestions = ["Ver oportunidades", "Que se deprecia menos?", "Busco mi primer auto"];
        break;
      }

      case "depreciation": {
        response = "**Ranking de retencion de valor en Argentina (mejor a peor):**\n\n";
        response += "1. **Toyota Hilux** - Pierde 5-8% anual. Liquida en cualquier momento.\n";
        response += "2. **Toyota Corolla** - 8-10% anual. El sedan mas seguro en reventa.\n";
        response += "3. **Ford Ranger** - 8-12% anual. Muy demandada, especialmente diesel 4x4.\n";
        response += "4. **VW Amarok** - 10-12% anual. Mantiene bien especialmente V6.\n";
        response += "5. **Honda Civic** - 10-13% anual. Confiable y buscado.\n";
        response += "6. **Toyota Etios** - 10-12% anual. Bajo mantenimiento y buena reventa.\n";
        response += "7. **Fiat Toro** - 12-15% anual. Buena en diesel, regular en nafta.\n";
        response += "8. **Honda HR-V** - 12-14% anual. SUV con buena demanda.\n\n";
        response += "**Regla general:** Pickups diesel > Sedanes japoneses > SUVs > Hatches > Sedanes europeos\n\n";
        response += "**Factores que aceleran la depreciacion:**\n";
        response += "- Color inusual (amarillo, naranja) vs colores neutros (blanco, gris, negro)\n";
        response += "- Muchos duenos\n";
        response += "- Sin service oficial\n";
        response += "- GNC instalado (baja 10-15% el valor)\n";
        response += "- Siniestros declarados";
        suggestions = ["Hay Hilux en oferta?", "Mostrame Toyotas", "Busco algo para trabajar"];
        break;
      }

      case "prices": {
        response = "**Precios de referencia del mercado argentino actual:**\n\n";
        const modelPrices: Record<string, { brand: string; model: string; prices: any[] }> = {};
        prices.forEach((p: any) => {
          const key = `${p.vehicle_models?.brand} ${p.vehicle_models?.model}`;
          if (!modelPrices[key]) modelPrices[key] = { brand: p.vehicle_models?.brand, model: p.vehicle_models?.model, prices: [] };
          modelPrices[key].prices.push(p);
        });
        Object.entries(modelPrices).slice(0, 12).forEach(([name, data]) => {
          const latest = data.prices.sort((a: any, b: any) => b.year - a.year)[0];
          response += `- **${name} ${latest.year}**: ${formatPrice(latest.avg_price)} (rango: ${formatPrice(latest.min_price)} - ${formatPrice(latest.max_price)}) - muestra: ${latest.sample_count}\n`;
        });
        response += `\nEstos precios se basan en ${prices.length} registros de referencia. La precision mejora con mas publicaciones reales. Preguntame por un modelo especifico.`;
        suggestions = ["Cuanto sale una Hilux 2020?", "Que puedo comprar con 15 millones?", "Que se deprecia menos?"];
        break;
      }

      case "stats": {
        response = `**Estado del sistema AutoOportunidades:**\n\n`;
        response += `- Publicaciones activas: ${totalListings}\n`;
        response += `- Oportunidades detectadas: ${totalOpportunities}\n`;
        response += `- Descuento promedio: ${avgDiscount}%\n`;
        response += `- Confianza promedio del scoring: ${avgConfidence}/100\n`;
        response += `- Marcas monitoreadas: ${brands.length} (${brands.join(", ")})\n`;
        response += `- ${lastRunInfo}\n\n`;

        const categories = listings.reduce((acc: Record<string, number>, l: any) => {
          const cat = l.vehicle_models?.category || "otro";
          acc[cat] = (acc[cat] || 0) + 1;
          return acc;
        }, {});
        response += `**Por categoria:**\n`;
        Object.entries(categories).forEach(([cat, count]) => { response += `- ${cat}: ${count}\n`; });

        const conditions = listings.reduce((acc: Record<string, number>, l: any) => {
          acc[l.condition] = (acc[l.condition] || 0) + 1;
          return acc;
        }, {});
        response += `\n**Por condicion:**\n`;
        Object.entries(conditions).forEach(([cond, count]) => { response += `- ${cond}: ${count}\n`; });

        suggestions = ["Ver oportunidades", "Buscar por marca", "Precios de referencia"];
        break;
      }

      default: {
        response = `Tengo ${totalListings} publicaciones activas con ${totalOpportunities} oportunidades.\n\n`;
        response += "**Puedo ayudarte con:**\n";
        response += "- Buscar por marca: 'Mostrame Toyotas'\n";
        response += "- Buscar por tipo: 'Pickups', 'SUVs'\n";
        response += "- Buscar por presupuesto: 'Tengo 15 millones'\n";
        response += "- Ver oportunidades: 'Mejores ofertas'\n";
        response += "- Explicar scoring: 'Explicame el score de la 1'\n";
        response += "- Comparar: 'Compara la 1 y la 3'\n";
        response += "- Negociacion: 'Cuanto deberia ofrecer?'\n";
        response += "- Riesgos: 'Es segura esta publicacion?'\n";
        response += "- Consejos: 'Tips para comprar'\n";
        response += "- Precios: 'Cuanto vale un Corolla 2020?'\n";
        response += "- Depreciacion: 'Que auto se deprecia menos?'\n";
        response += "- Estadisticas: 'Estado del mercado'";
        suggestions = ["Mejores oportunidades", "Busco camioneta", "Tengo 20 millones", "Estado del mercado"];
        break;
      }
    }

    return new Response(
      JSON.stringify({
        response,
        suggestions,
        relatedListings: relatedListings.slice(0, 6).map((l: any) => ({
          id: l.id,
          title: l.title,
          price: l.price,
          year: l.year,
          brand: l.vehicle_models?.brand,
          model: l.vehicle_models?.model,
          is_opportunity: l.is_opportunity,
          opportunity_score: l.opportunity_score,
          discount_percentage: l.discount_percentage,
          confidence_score: l.confidence_score || 0,
          market_fit_score: l.market_fit_score || 0,
          transmission: l.transmission,
          fuel_type: l.fuel_type,
        })),
        intent: intent.type,
        stats: { totalListings, totalOpportunities, avgDiscount, avgConfidence, brands: brands.length },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        response: "Hubo un error procesando tu consulta. Intenta de nuevo.",
        suggestions: ["Hola", "Ver oportunidades"],
        relatedListings: [],
        stats: {},
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
