/*
  # Sistema de Búsqueda de Oportunidades de Vehículos

  ## Descripción
  Base de datos completa para monitorear y detectar oportunidades de compra de vehículos usados en Argentina.
  
  ## Tablas Creadas
  
  ### 1. `vehicle_models` - Catálogo de modelos de vehículos
  - `id` (uuid, primary key)
  - `brand` (text) - Marca del vehículo (ej: Toyota, Ford, Chevrolet)
  - `model` (text) - Modelo (ej: Corolla, Focus, Cruze)
  - `year_start` (int) - Año inicial de producción
  - `year_end` (int) - Año final de producción (null si aún se produce)
  - `category` (text) - Categoría (sedan, suv, pickup, hatchback, etc.)
  - `created_at` (timestamptz)
  
  ### 2. `market_prices` - Precios de mercado históricos
  - `id` (uuid, primary key)
  - `vehicle_model_id` (uuid, foreign key)
  - `year` (int) - Año del vehículo
  - `avg_price` (numeric) - Precio promedio en pesos argentinos
  - `min_price` (numeric) - Precio mínimo observado
  - `max_price` (numeric) - Precio máximo observado
  - `km_range` (text) - Rango de kilometraje (ej: "0-50000", "50000-100000")
  - `condition` (text) - Estado (excelente, muy_bueno, bueno, regular)
  - `sample_count` (int) - Cantidad de muestras para este precio
  - `last_updated` (timestamptz)
  - `created_at` (timestamptz)
  
  ### 3. `listings` - Publicaciones de vehículos en venta
  - `id` (uuid, primary key)
  - `vehicle_model_id` (uuid, foreign key)
  - `year` (int)
  - `price` (numeric)
  - `kilometers` (int)
  - `condition` (text)
  - `title` (text)
  - `description` (text)
  - `location` (text) - Ubicación en Argentina
  - `source` (text) - Fuente (mercadolibre, olx, autopista, manual, etc.)
  - `source_url` (text) - URL de la publicación
  - `images` (jsonb) - Array de URLs de imágenes
  - `contact_info` (text)
  - `is_opportunity` (boolean) - Marcado como oportunidad
  - `opportunity_score` (numeric) - Puntuación de oportunidad (0-100)
  - `discount_percentage` (numeric) - Porcentaje de descuento vs mercado
  - `status` (text) - activo, vendido, inactivo
  - `first_seen` (timestamptz)
  - `last_checked` (timestamptz)
  - `created_at` (timestamptz)
  
  ### 4. `user_alerts` - Alertas configuradas por usuarios
  - `id` (uuid, primary key)
  - `user_id` (uuid) - ID del usuario (para autenticación futura)
  - `brands` (text[]) - Array de marcas de interés
  - `models` (text[]) - Array de modelos específicos
  - `year_min` (int)
  - `year_max` (int)
  - `price_max` (numeric)
  - `km_max` (int)
  - `min_discount` (numeric) - Descuento mínimo para alertar (%)
  - `locations` (text[]) - Ubicaciones de interés
  - `is_active` (boolean)
  - `created_at` (timestamptz)
  
  ### 5. `notifications` - Notificaciones generadas
  - `id` (uuid, primary key)
  - `listing_id` (uuid, foreign key)
  - `alert_id` (uuid, foreign key)
  - `message` (text)
  - `is_read` (boolean)
  - `created_at` (timestamptz)
  
  ## Seguridad
  - RLS habilitado en todas las tablas
  - Políticas configuradas para acceso público de lectura (listings, vehicle_models, market_prices)
  - Políticas de escritura protegidas para usuarios autenticados
  
  ## Notas Importantes
  - Los precios se almacenan en pesos argentinos
  - El sistema calcula automáticamente opportunity_score basado en precios de mercado
  - Las notificaciones se generan cuando una publicación cumple criterios de alertas
*/

-- Crear tabla de modelos de vehículos
CREATE TABLE IF NOT EXISTS vehicle_models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand text NOT NULL,
  model text NOT NULL,
  year_start int,
  year_end int,
  category text DEFAULT 'sedan',
  created_at timestamptz DEFAULT now(),
  UNIQUE(brand, model)
);

-- Crear tabla de precios de mercado
CREATE TABLE IF NOT EXISTS market_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_model_id uuid REFERENCES vehicle_models(id) ON DELETE CASCADE,
  year int NOT NULL,
  avg_price numeric NOT NULL,
  min_price numeric NOT NULL,
  max_price numeric NOT NULL,
  km_range text DEFAULT '0-150000',
  condition text DEFAULT 'bueno',
  sample_count int DEFAULT 0,
  last_updated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Crear tabla de publicaciones
CREATE TABLE IF NOT EXISTS listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_model_id uuid REFERENCES vehicle_models(id) ON DELETE SET NULL,
  year int NOT NULL,
  price numeric NOT NULL,
  kilometers int DEFAULT 0,
  condition text DEFAULT 'bueno',
  title text NOT NULL,
  description text DEFAULT '',
  location text DEFAULT '',
  source text DEFAULT 'manual',
  source_url text DEFAULT '',
  images jsonb DEFAULT '[]'::jsonb,
  contact_info text DEFAULT '',
  is_opportunity boolean DEFAULT false,
  opportunity_score numeric DEFAULT 0,
  discount_percentage numeric DEFAULT 0,
  status text DEFAULT 'activo',
  first_seen timestamptz DEFAULT now(),
  last_checked timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Crear tabla de alertas de usuario
CREATE TABLE IF NOT EXISTS user_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  brands text[] DEFAULT '{}',
  models text[] DEFAULT '{}',
  year_min int,
  year_max int,
  price_max numeric,
  km_max int,
  min_discount numeric DEFAULT 15,
  locations text[] DEFAULT '{}',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Crear tabla de notificaciones
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid REFERENCES listings(id) ON DELETE CASCADE,
  alert_id uuid REFERENCES user_alerts(id) ON DELETE CASCADE,
  message text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_listings_opportunity ON listings(is_opportunity, status) WHERE is_opportunity = true;
CREATE INDEX IF NOT EXISTS idx_listings_created ON listings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_prices_model_year ON market_prices(vehicle_model_id, year);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(is_read, created_at DESC) WHERE is_read = false;

-- Habilitar RLS
ALTER TABLE vehicle_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad

-- vehicle_models: lectura pública, escritura solo autenticados
CREATE POLICY "Anyone can view vehicle models"
  ON vehicle_models FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert vehicle models"
  ON vehicle_models FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- market_prices: lectura pública, escritura solo autenticados
CREATE POLICY "Anyone can view market prices"
  ON market_prices FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert market prices"
  ON market_prices FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update market prices"
  ON market_prices FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- listings: lectura pública, escritura solo autenticados
CREATE POLICY "Anyone can view active listings"
  ON listings FOR SELECT
  TO public
  USING (status = 'activo');

CREATE POLICY "Authenticated users can insert listings"
  ON listings FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update listings"
  ON listings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- user_alerts: cada usuario ve solo sus alertas
CREATE POLICY "Users can view own alerts"
  ON user_alerts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own alerts"
  ON user_alerts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts"
  ON user_alerts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own alerts"
  ON user_alerts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- notifications: cada usuario ve solo sus notificaciones
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_alerts
      WHERE user_alerts.id = notifications.alert_id
      AND user_alerts.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_alerts
      WHERE user_alerts.id = notifications.alert_id
      AND user_alerts.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_alerts
      WHERE user_alerts.id = notifications.alert_id
      AND user_alerts.user_id = auth.uid()
    )
  );

-- Función para calcular opportunity_score automáticamente
CREATE OR REPLACE FUNCTION calculate_opportunity_score()
RETURNS TRIGGER AS $$
DECLARE
  market_avg numeric;
  discount numeric;
  score numeric;
BEGIN
  -- Obtener precio promedio del mercado para este vehículo
  SELECT avg_price INTO market_avg
  FROM market_prices mp
  WHERE mp.vehicle_model_id = NEW.vehicle_model_id
  AND mp.year = NEW.year
  ORDER BY last_updated DESC
  LIMIT 1;
  
  -- Si no hay precio de mercado, score es 0
  IF market_avg IS NULL THEN
    NEW.opportunity_score := 0;
    NEW.discount_percentage := 0;
    NEW.is_opportunity := false;
    RETURN NEW;
  END IF;
  
  -- Calcular descuento porcentual
  discount := ((market_avg - NEW.price) / market_avg) * 100;
  NEW.discount_percentage := discount;
  
  -- Calcular score (0-100)
  -- Factores: descuento (60%), kilometraje bajo (20%), condición (20%)
  score := 0;
  
  -- Componente de descuento (máximo 60 puntos)
  IF discount > 0 THEN
    score := LEAST(discount * 1.5, 60);
  END IF;
  
  -- Componente de kilometraje (máximo 20 puntos)
  IF NEW.kilometers < 50000 THEN
    score := score + 20;
  ELSIF NEW.kilometers < 100000 THEN
    score := score + 15;
  ELSIF NEW.kilometers < 150000 THEN
    score := score + 10;
  ELSIF NEW.kilometers < 200000 THEN
    score := score + 5;
  END IF;
  
  -- Componente de condición (máximo 20 puntos)
  CASE NEW.condition
    WHEN 'excelente' THEN score := score + 20;
    WHEN 'muy_bueno' THEN score := score + 15;
    WHEN 'bueno' THEN score := score + 10;
    WHEN 'regular' THEN score := score + 5;
    ELSE score := score + 0;
  END CASE;
  
  NEW.opportunity_score := LEAST(score, 100);
  
  -- Marcar como oportunidad si el score es > 60 o descuento > 15%
  NEW.is_opportunity := (NEW.opportunity_score > 60 OR discount > 15);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para calcular score automáticamente
CREATE TRIGGER calculate_listing_score
  BEFORE INSERT OR UPDATE OF price, kilometers, condition, vehicle_model_id, year
  ON listings
  FOR EACH ROW
  EXECUTE FUNCTION calculate_opportunity_score();