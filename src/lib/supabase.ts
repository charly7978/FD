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
  vehicle_models?: VehicleModel;
}

export interface UserAlert {
  id: string;
  user_id: string;
  brands: string[];
  models: string[];
  year_min: number;
  year_max: number;
  price_max: number;
  km_max: number;
  min_discount: number;
  locations: string[];
  is_active: boolean;
  created_at: string;
}
