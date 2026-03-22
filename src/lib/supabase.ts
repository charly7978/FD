import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface VehicleModel {
  id: string;
  brand: string;
  model: string;
  year_start: number;
  year_end: number | null;
  category: string;
  transmission: string;
  fuel_type: string;
  engine: string;
  traction: string;
  body_type: string;
  trim_name: string;
  doors: number;
  created_at: string;
}

export interface MarketPrice {
  id: string;
  vehicle_model_id: string;
  year: number;
  avg_price: number;
  min_price: number;
  max_price: number;
  km_range: string;
  condition: string;
  sample_count: number;
  last_updated: string;
  created_at: string;
}

export interface Listing {
  id: string;
  vehicle_model_id: string;
  year: number;
  price: number;
  kilometers: number;
  condition: string;
  title: string;
  description: string;
  location: string;
  source: string;
  source_url: string;
  images: string[];
  contact_info: string;
  is_opportunity: boolean;
  opportunity_score: number;
  discount_percentage: number;
  status: string;
  first_seen: string;
  last_checked: string;
  created_at: string;
  transmission: string;
  fuel_type: string;
  traction: string;
  engine: string;
  trim_name: string;
  body_type: string;
  doors: number;
  seller_type: string;
  seller_name: string;
  currency: string;
  original_price: number;
  normalized_price_ars: number;
  province: string;
  city: string;
  external_id: string;
  canonical_url: string;
  parse_confidence: number;
  data_quality_score: number;
  last_seen_at: string;
  inactive_at: string | null;
  market_fit_score: number;
  listing_quality_score: number;
  seller_risk_score: number;
  freshness_score: number;
  confidence_score: number;
  vehicle_models?: VehicleModel;
}

export interface DashboardStats {
  total: number;
  opportunities: number;
  avg_discount: number;
  total_savings: number;
  brands_count: number;
  avg_confidence: number;
  freshest_listing: string;
  last_ingestion: {
    source: string;
    finished_at: string;
    status: string;
  } | null;
}

export interface SearchParams {
  search: string;
  brand: string;
  category: string;
  yearMin: string;
  yearMax: string;
  priceMax: string;
  kmMax: string;
  condition: string;
  transmission: string;
  fuelType: string;
  province: string;
  onlyOpportunities: boolean;
  sortBy: string;
  page: number;
}

export interface SearchResult {
  data: (Listing & { vehicle_models: VehicleModel })[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export const INITIAL_SEARCH: SearchParams = {
  search: '',
  brand: '',
  category: '',
  yearMin: '',
  yearMax: '',
  priceMax: '',
  kmMax: '',
  condition: '',
  transmission: '',
  fuelType: '',
  province: '',
  onlyOpportunities: false,
  sortBy: 'score',
  page: 1,
};

const PER_PAGE = 24;

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const { data, error } = await supabase.rpc('get_dashboard_stats');

  if (error) {
    const { count: total } = await supabase
      .from('listings')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'activo');

    const { count: opportunities } = await supabase
      .from('listings')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'activo')
      .eq('is_opportunity', true);

    const { data: discountData } = await supabase
      .from('listings')
      .select('discount_percentage, price')
      .eq('status', 'activo')
      .eq('is_opportunity', true);

    const { data: brandData } = await supabase
      .from('vehicle_models')
      .select('brand');

    const avgDiscount = discountData?.length
      ? discountData.reduce((a, b) => a + (b.discount_percentage || 0), 0) / discountData.length
      : 0;

    const totalSavings = discountData?.length
      ? discountData.reduce((a, b) => a + (b.price * (b.discount_percentage || 0)) / 100, 0)
      : 0;

    const uniqueBrands = new Set(brandData?.map((b) => b.brand) || []);

    return {
      total: total || 0,
      opportunities: opportunities || 0,
      avg_discount: Math.round(avgDiscount),
      total_savings: Math.round(totalSavings),
      brands_count: uniqueBrands.size,
      avg_confidence: 0,
      freshest_listing: '',
      last_ingestion: null,
    };
  }

  return data;
}

export async function searchListings(params: SearchParams): Promise<SearchResult> {
  const { data: rpcResult, error: rpcError } = await supabase.rpc('search_listings', {
    p_search: params.search,
    p_brand: params.brand,
    p_category: params.category,
    p_year_min: params.yearMin ? parseInt(params.yearMin) : null,
    p_year_max: params.yearMax ? parseInt(params.yearMax) : null,
    p_price_max: params.priceMax ? parseFloat(params.priceMax) : null,
    p_km_max: params.kmMax ? parseInt(params.kmMax) : null,
    p_condition: params.condition,
    p_transmission: params.transmission,
    p_fuel_type: params.fuelType,
    p_province: params.province,
    p_only_opportunities: params.onlyOpportunities,
    p_sort_by: params.sortBy,
    p_page: params.page,
    p_per_page: PER_PAGE,
  });

  if (!rpcError && rpcResult?.data && Array.isArray(rpcResult.data) && rpcResult.data.length > 0) {
    return {
      data: rpcResult.data,
      total: rpcResult.total || 0,
      page: rpcResult.page || 1,
      per_page: rpcResult.per_page || PER_PAGE,
      total_pages: rpcResult.total_pages || 0,
    };
  }

  return directSearch(params);
}

async function directSearch(params: SearchParams): Promise<SearchResult> {
  const from = (Math.max(params.page, 1) - 1) * PER_PAGE;
  const to = from + PER_PAGE - 1;

  let modelIds: string[] | null = null;
  if (params.brand || params.category) {
    let modelQuery = supabase.from('vehicle_models').select('id');
    if (params.brand) modelQuery = modelQuery.eq('brand', params.brand);
    if (params.category) modelQuery = modelQuery.eq('category', params.category);
    const { data: models } = await modelQuery;
    modelIds = models?.map((m) => m.id) || [];
    if (modelIds.length === 0) {
      return { data: [], total: 0, page: params.page, per_page: PER_PAGE, total_pages: 0 };
    }
  }

  let countQuery = supabase
    .from('listings')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'activo');

  let query = supabase
    .from('listings')
    .select('*, vehicle_models(*)')
    .eq('status', 'activo');

  if (modelIds) {
    countQuery = countQuery.in('vehicle_model_id', modelIds);
    query = query.in('vehicle_model_id', modelIds);
  }

  if (params.search) {
    const search = `%${params.search}%`;
    countQuery = countQuery.or(`title.ilike.${search},description.ilike.${search},location.ilike.${search}`);
    query = query.or(`title.ilike.${search},description.ilike.${search},location.ilike.${search}`);
  }

  if (params.condition) {
    countQuery = countQuery.eq('condition', params.condition);
    query = query.eq('condition', params.condition);
  }

  if (params.transmission) {
    countQuery = countQuery.eq('transmission', params.transmission);
    query = query.eq('transmission', params.transmission);
  }

  if (params.fuelType) {
    countQuery = countQuery.eq('fuel_type', params.fuelType);
    query = query.eq('fuel_type', params.fuelType);
  }

  if (params.province) {
    countQuery = countQuery.eq('province', params.province);
    query = query.eq('province', params.province);
  }

  if (params.yearMin) {
    countQuery = countQuery.gte('year', parseInt(params.yearMin));
    query = query.gte('year', parseInt(params.yearMin));
  }

  if (params.yearMax) {
    countQuery = countQuery.lte('year', parseInt(params.yearMax));
    query = query.lte('year', parseInt(params.yearMax));
  }

  if (params.priceMax) {
    countQuery = countQuery.lte('price', parseFloat(params.priceMax));
    query = query.lte('price', parseFloat(params.priceMax));
  }

  if (params.kmMax) {
    countQuery = countQuery.lte('kilometers', parseInt(params.kmMax));
    query = query.lte('kilometers', parseInt(params.kmMax));
  }

  if (params.onlyOpportunities) {
    countQuery = countQuery.eq('is_opportunity', true);
    query = query.eq('is_opportunity', true);
  }

  switch (params.sortBy) {
    case 'price_asc':
      query = query.order('price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('price', { ascending: false });
      break;
    case 'km_asc':
      query = query.order('kilometers', { ascending: true });
      break;
    case 'newest':
      query = query.order('created_at', { ascending: false });
      break;
    case 'discount':
      query = query.order('discount_percentage', { ascending: false });
      break;
    default:
      query = query.order('opportunity_score', { ascending: false });
  }

  query = query.range(from, to);

  const [countResult, dataResult] = await Promise.all([countQuery, query]);

  const total = countResult.count || 0;
  const listings = (dataResult.data || []) as (Listing & { vehicle_models: VehicleModel })[];

  return {
    data: listings,
    total,
    page: params.page,
    per_page: PER_PAGE,
    total_pages: Math.ceil(total / PER_PAGE),
  };
}

export interface Alert {
  id: string;
  listing_id: string;
  scan_run_id: string | null;
  alert_type: 'new_opportunity' | 'price_drop' | 'high_score';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  listings?: Listing & { vehicle_models?: VehicleModel };
}

export interface ScanSchedule {
  id: string;
  name: string;
  search_criteria: Record<string, unknown>;
  is_active: boolean;
  frequency: string;
  last_scan_at: string | null;
  next_scan_at: string | null;
  created_at: string;
}

export async function fetchAlerts(limit = 20): Promise<{ alerts: Alert[]; unread: number }> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const res = await fetch(
    `${supabaseUrl}/functions/v1/auto-scan?action=alerts&limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await res.json();
  return { alerts: data.alerts || [], unread: data.unread_count || 0 };
}

export async function markAlertsRead(alertIds?: string[]): Promise<void> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  await fetch(`${supabaseUrl}/functions/v1/auto-scan?action=mark-read`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${supabaseAnonKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ alert_ids: alertIds }),
  });
}

export async function triggerScan(): Promise<{ success: boolean; results?: unknown[] }> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const res = await fetch(`${supabaseUrl}/functions/v1/auto-scan?action=force`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${supabaseAnonKey}`,
      'Content-Type': 'application/json',
    },
    body: '{}',
  });

  return res.json();
}

export async function fetchBrands(): Promise<string[]> {
  const { data } = await supabase
    .from('vehicle_models')
    .select('brand')
    .order('brand');

  if (!data) return [];
  return Array.from(new Set(data.map((v) => v.brand)));
}
