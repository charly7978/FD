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

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const { data, error } = await supabase.rpc('get_dashboard_stats');
  if (error) throw error;
  return data;
}

export async function searchListings(params: SearchParams): Promise<SearchResult> {
  const { data, error } = await supabase.rpc('search_listings', {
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
    p_per_page: 24,
  });

  if (error) throw error;

  return {
    data: data?.data || [],
    total: data?.total || 0,
    page: data?.page || 1,
    per_page: data?.per_page || 24,
    total_pages: data?.total_pages || 0,
  };
}

export async function fetchBrands(): Promise<string[]> {
  const { data } = await supabase
    .from('vehicle_models')
    .select('brand')
    .order('brand');

  if (!data) return [];
  return Array.from(new Set(data.map((v) => v.brand)));
}
