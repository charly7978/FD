/*
  # Seed Correct Market Prices for Argentine Vehicle Market

  ## Description
  Insert realistic market reference prices in ARS for each vehicle model and year.
  Prices reflect the Argentine used-car market as of early 2026.

  ## Data
  - Market prices for all 24 vehicle models across multiple years
  - Each entry has average, min, and max prices
  - Sample counts reflect realistic data volumes
*/

-- Toyota Corolla
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2018, 18000000, 15500000, 21000000, '50000-120000', 'bueno', 45 FROM vehicle_models WHERE brand='Toyota' AND model='Corolla';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 21000000, 18000000, 24000000, '30000-100000', 'bueno', 52 FROM vehicle_models WHERE brand='Toyota' AND model='Corolla';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 24500000, 21000000, 28000000, '20000-80000', 'bueno', 38 FROM vehicle_models WHERE brand='Toyota' AND model='Corolla';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2021, 28000000, 24000000, 32000000, '10000-60000', 'bueno', 30 FROM vehicle_models WHERE brand='Toyota' AND model='Corolla';

-- Toyota Hilux
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2018, 32000000, 28000000, 37000000, '60000-140000', 'bueno', 60 FROM vehicle_models WHERE brand='Toyota' AND model='Hilux';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 37000000, 32000000, 42000000, '40000-110000', 'bueno', 55 FROM vehicle_models WHERE brand='Toyota' AND model='Hilux';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 42000000, 37000000, 48000000, '20000-80000', 'bueno', 42 FROM vehicle_models WHERE brand='Toyota' AND model='Hilux';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2021, 48000000, 42000000, 55000000, '10000-60000', 'bueno', 35 FROM vehicle_models WHERE brand='Toyota' AND model='Hilux';

-- Toyota Etios
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2018, 12500000, 10500000, 14500000, '50000-130000', 'bueno', 40 FROM vehicle_models WHERE brand='Toyota' AND model='Etios';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 14500000, 12000000, 17000000, '30000-100000', 'bueno', 38 FROM vehicle_models WHERE brand='Toyota' AND model='Etios';

-- Chevrolet Onix
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2018, 11000000, 9500000, 13000000, '50000-120000', 'bueno', 55 FROM vehicle_models WHERE brand='Chevrolet' AND model='Onix';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 13500000, 11500000, 15500000, '30000-100000', 'bueno', 48 FROM vehicle_models WHERE brand='Chevrolet' AND model='Onix';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 16000000, 14000000, 18500000, '15000-70000', 'bueno', 42 FROM vehicle_models WHERE brand='Chevrolet' AND model='Onix';

-- Chevrolet Cruze
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2018, 16500000, 14000000, 19000000, '50000-130000', 'bueno', 35 FROM vehicle_models WHERE brand='Chevrolet' AND model='Cruze';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 19000000, 16500000, 22000000, '30000-100000', 'bueno', 32 FROM vehicle_models WHERE brand='Chevrolet' AND model='Cruze';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 22000000, 19000000, 25000000, '15000-70000', 'bueno', 28 FROM vehicle_models WHERE brand='Chevrolet' AND model='Cruze';

-- Chevrolet S10
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 30000000, 26000000, 34000000, '40000-110000', 'bueno', 30 FROM vehicle_models WHERE brand='Chevrolet' AND model='S10';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 35000000, 31000000, 40000000, '20000-80000', 'bueno', 25 FROM vehicle_models WHERE brand='Chevrolet' AND model='S10';

-- Ford Ranger
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 35000000, 30000000, 40000000, '40000-120000', 'bueno', 50 FROM vehicle_models WHERE brand='Ford' AND model='Ranger';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 40000000, 35000000, 46000000, '20000-80000', 'bueno', 45 FROM vehicle_models WHERE brand='Ford' AND model='Ranger';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2021, 47000000, 42000000, 53000000, '10000-50000', 'bueno', 32 FROM vehicle_models WHERE brand='Ford' AND model='Ranger';

-- Ford Focus
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2018, 14000000, 12000000, 16500000, '50000-130000', 'bueno', 28 FROM vehicle_models WHERE brand='Ford' AND model='Focus';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 16500000, 14000000, 19000000, '30000-100000', 'bueno', 22 FROM vehicle_models WHERE brand='Ford' AND model='Focus';

-- VW Amarok
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 38000000, 33000000, 43000000, '40000-120000', 'bueno', 40 FROM vehicle_models WHERE brand='Volkswagen' AND model='Amarok';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 44000000, 39000000, 50000000, '20000-80000', 'bueno', 35 FROM vehicle_models WHERE brand='Volkswagen' AND model='Amarok';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2021, 50000000, 44000000, 57000000, '10000-50000', 'bueno', 28 FROM vehicle_models WHERE brand='Volkswagen' AND model='Amarok';

-- VW Gol
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2018, 8500000, 7000000, 10000000, '50000-140000', 'bueno', 60 FROM vehicle_models WHERE brand='Volkswagen' AND model='Gol';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 10000000, 8500000, 12000000, '30000-110000', 'bueno', 55 FROM vehicle_models WHERE brand='Volkswagen' AND model='Gol';

-- VW Polo
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2018, 13000000, 11000000, 15000000, '50000-120000', 'bueno', 35 FROM vehicle_models WHERE brand='Volkswagen' AND model='Polo';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 15500000, 13000000, 18000000, '30000-90000', 'bueno', 32 FROM vehicle_models WHERE brand='Volkswagen' AND model='Polo';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 18000000, 15500000, 21000000, '15000-60000', 'bueno', 28 FROM vehicle_models WHERE brand='Volkswagen' AND model='Polo';

-- Renault Duster
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2018, 14500000, 12000000, 17000000, '50000-130000', 'bueno', 42 FROM vehicle_models WHERE brand='Renault' AND model='Duster';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 17000000, 14500000, 20000000, '30000-100000', 'bueno', 38 FROM vehicle_models WHERE brand='Renault' AND model='Duster';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 20000000, 17000000, 23500000, '15000-70000', 'bueno', 30 FROM vehicle_models WHERE brand='Renault' AND model='Duster';

-- Renault Sandero
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2018, 9500000, 8000000, 11000000, '50000-130000', 'bueno', 48 FROM vehicle_models WHERE brand='Renault' AND model='Sandero';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 11500000, 9500000, 13500000, '30000-100000', 'bueno', 42 FROM vehicle_models WHERE brand='Renault' AND model='Sandero';

-- Renault Kwid
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 8000000, 6500000, 9500000, '30000-100000', 'bueno', 35 FROM vehicle_models WHERE brand='Renault' AND model='Kwid';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 9500000, 8000000, 11000000, '15000-70000', 'bueno', 30 FROM vehicle_models WHERE brand='Renault' AND model='Kwid';

-- Fiat Cronos
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 13000000, 11000000, 15000000, '30000-100000', 'bueno', 40 FROM vehicle_models WHERE brand='Fiat' AND model='Cronos';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 15500000, 13000000, 18000000, '15000-70000', 'bueno', 35 FROM vehicle_models WHERE brand='Fiat' AND model='Cronos';

-- Fiat Argo
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 12000000, 10000000, 14000000, '30000-100000', 'bueno', 38 FROM vehicle_models WHERE brand='Fiat' AND model='Argo';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 14500000, 12500000, 17000000, '15000-70000', 'bueno', 32 FROM vehicle_models WHERE brand='Fiat' AND model='Argo';

-- Fiat Toro
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 25000000, 22000000, 29000000, '40000-110000', 'bueno', 28 FROM vehicle_models WHERE brand='Fiat' AND model='Toro';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 29000000, 25000000, 33000000, '20000-80000', 'bueno', 25 FROM vehicle_models WHERE brand='Fiat' AND model='Toro';

-- Honda Civic
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 22000000, 19000000, 25000000, '30000-100000', 'bueno', 25 FROM vehicle_models WHERE brand='Honda' AND model='Civic';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 26000000, 22500000, 30000000, '15000-70000', 'bueno', 20 FROM vehicle_models WHERE brand='Honda' AND model='Civic';

-- Honda HR-V
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 24000000, 20500000, 27500000, '30000-100000', 'bueno', 22 FROM vehicle_models WHERE brand='Honda' AND model='HR-V';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 28000000, 24000000, 32000000, '15000-60000', 'bueno', 18 FROM vehicle_models WHERE brand='Honda' AND model='HR-V';

-- Peugeot 208
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 12500000, 10500000, 14500000, '30000-100000', 'bueno', 30 FROM vehicle_models WHERE brand='Peugeot' AND model='208';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 15000000, 13000000, 17500000, '15000-70000', 'bueno', 26 FROM vehicle_models WHERE brand='Peugeot' AND model='208';

-- Peugeot 2008
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 18000000, 15500000, 21000000, '30000-100000', 'bueno', 22 FROM vehicle_models WHERE brand='Peugeot' AND model='2008';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 21500000, 18500000, 25000000, '15000-60000', 'bueno', 18 FROM vehicle_models WHERE brand='Peugeot' AND model='2008';

-- Nissan Versa
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 12000000, 10000000, 14000000, '30000-100000', 'bueno', 25 FROM vehicle_models WHERE brand='Nissan' AND model='Versa';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 14500000, 12500000, 17000000, '15000-70000', 'bueno', 20 FROM vehicle_models WHERE brand='Nissan' AND model='Versa';

-- Nissan Frontier
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 33000000, 28000000, 38000000, '40000-120000', 'bueno', 22 FROM vehicle_models WHERE brand='Nissan' AND model='Frontier';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2020, 38000000, 33000000, 44000000, '20000-80000', 'bueno', 18 FROM vehicle_models WHERE brand='Nissan' AND model='Frontier';

-- Ford Fiesta
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2018, 10500000, 8500000, 12500000, '50000-140000', 'bueno', 30 FROM vehicle_models WHERE brand='Ford' AND model='Fiesta';
INSERT INTO market_prices (vehicle_model_id, year, avg_price, min_price, max_price, km_range, condition, sample_count)
SELECT id, 2019, 12500000, 10500000, 15000000, '30000-100000', 'bueno', 25 FROM vehicle_models WHERE brand='Ford' AND model='Fiesta';