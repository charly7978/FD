/*
  # Seed Realistic Vehicle Listings

  ## Description
  Insert realistic vehicle listings for the Argentine used-car market.
  Each listing is correctly linked to its vehicle model.
  Includes a mix of normal listings and genuine opportunities (priced below market).
  The trigger `calculate_opportunity_score` will auto-calculate scores.
*/

-- OPORTUNIDADES REALES (precios por debajo del mercado)

-- Toyota Hilux 2019 - Precio mercado ~37M, publicado a 28.5M (23% descuento)
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2019, 28500000, 72000, 'muy_bueno',
  'Toyota Hilux SRV 4x4 2019 - VENDO URGENTE',
  'Hilux SRV 2.8 turbo diesel, service oficial completo en Toyota, cubiertas nuevas, cubre caja, estribos. Vendo por viaje al exterior. Acepto oferta razonable.',
  'Buenos Aires - Capital Federal', 'mercadolibre', 'https://auto.mercadolibre.com.ar/hilux-srv-2019', 'activo'
FROM vehicle_models WHERE brand='Toyota' AND model='Hilux';

-- Chevrolet Onix 2020 - Precio mercado ~16M, publicado a 12.5M (22% descuento)
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2020, 12500000, 35000, 'excelente',
  'Chevrolet Onix Premier 1.0T 2020 - OPORTUNIDAD',
  'Único dueño, 35.000 km reales, service oficial al día, garantía extendida vigente. Pantalla MyLink, cámara trasera, sensor de estacionamiento. Vendo por cambio a SUV.',
  'Córdoba Capital', 'mercadolibre', 'https://auto.mercadolibre.com.ar/onix-premier-2020', 'activo'
FROM vehicle_models WHERE brand='Chevrolet' AND model='Onix';

-- VW Amarok 2021 - Precio mercado ~50M, publicado a 39M (22% descuento)
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2021, 39000000, 28000, 'excelente',
  'Volkswagen Amarok V6 Highline 2021 - URGENTE POR VIAJE',
  'Amarok V6 258cv, automática, cuero, climatizador bi-zona, llantas 20", equipo completo. Solo 28.000 km. Vendo urgente por mudanza al exterior. Escucho oferta de contado.',
  'Buenos Aires - Zona Norte', 'autopista', 'https://www.autopista.com.ar/amarok-v6-2021', 'activo'
FROM vehicle_models WHERE brand='Volkswagen' AND model='Amarok';

-- Ford Ranger 2020 - Precio mercado ~40M, publicado a 32M (20% descuento)
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2020, 32000000, 55000, 'muy_bueno',
  'Ford Ranger XLT 3.2 4x4 2020 - Precio negociable',
  'Ranger XLT con service al día en concesionario oficial Ford. Llantas de aleación, cámara trasera, control de tracción. Cubiertas 80%. Único dueño.',
  'Mendoza Capital', 'mercadolibre', 'https://auto.mercadolibre.com.ar/ranger-xlt-2020', 'activo'
FROM vehicle_models WHERE brand='Ford' AND model='Ranger';

-- Toyota Corolla 2019 - Precio mercado ~21M, publicado a 16.8M (20% descuento)
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2019, 16800000, 62000, 'muy_bueno',
  'Toyota Corolla XEI CVT 2019 - LIQUIDACIÓN',
  'Corolla XEI automático CVT, cuero, pantalla táctil, cámara 360, climatizador. Service oficial completo. Vendo por necesidad económica. SOLO CONTADO.',
  'Rosario - Santa Fe', 'mercadolibre', 'https://auto.mercadolibre.com.ar/corolla-xei-2019', 'activo'
FROM vehicle_models WHERE brand='Toyota' AND model='Corolla';

-- Honda Civic 2019 - Precio mercado ~22M, publicado a 17.5M (20% descuento)
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2019, 17500000, 58000, 'muy_bueno',
  'Honda Civic EXL 2019 - Particular vende',
  'Civic 2.0 EXL automático, techo solar, cuero, llantas 17". Todos los service en Honda. Nunca chocado. Particular vende. Precio firme de contado.',
  'Buenos Aires - Zona Sur', 'olx', 'https://www.olx.com.ar/civic-exl-2019', 'activo'
FROM vehicle_models WHERE brand='Honda' AND model='Civic';

-- Renault Duster 2020 - Precio mercado ~20M, publicado a 15.5M (22.5% descuento)
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2020, 15500000, 42000, 'excelente',
  'Renault Duster Iconic 1.6 CVT 2020 - IMPERDIBLE',
  'Duster tope de gama, CVT, navegador, cámara, sensores, control de crucero. Muy cuidada, garage siempre. Service al día en Renault oficial.',
  'Tucumán', 'mercadolibre', 'https://auto.mercadolibre.com.ar/duster-iconic-2020', 'activo'
FROM vehicle_models WHERE brand='Renault' AND model='Duster';

-- Fiat Cronos 2020 - Precio mercado ~15.5M, publicado a 12M (22.5% descuento)
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2020, 12000000, 38000, 'excelente',
  'Fiat Cronos Precision AT 2020 - VENTA URGENTE',
  'Cronos tope de gama automático, cuero, pantalla Uconnect, cámara, Start/Stop. Impecable, garage. Se vende por divorcio.',
  'La Plata - Buenos Aires', 'mercadolibre', 'https://auto.mercadolibre.com.ar/cronos-precision-2020', 'activo'
FROM vehicle_models WHERE brand='Fiat' AND model='Cronos';

-- PUBLICACIONES NORMALES (precios de mercado)

-- Toyota Hilux 2020 - Precio mercado ~42M, publicado a 43M
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2020, 43000000, 48000, 'muy_bueno',
  'Toyota Hilux SRX 2020 - Impecable',
  'Hilux SRX automática, cuero, navegador, control de crucero adaptativo. Service en Toyota. Permuto por menor valor.',
  'Buenos Aires - Zona Oeste', 'mercadolibre', 'https://auto.mercadolibre.com.ar/hilux-srx-2020', 'activo'
FROM vehicle_models WHERE brand='Toyota' AND model='Hilux';

-- Chevrolet Cruze 2019 - Precio mercado ~19M, publicado a 19.5M
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2019, 19500000, 75000, 'bueno',
  'Chevrolet Cruze LTZ AT 2019',
  'Cruze LTZ automático, muy buen estado general, cubiertas 60%, service al día. Escucho ofertas.',
  'Córdoba - Nueva Córdoba', 'autopista', 'https://www.autopista.com.ar/cruze-ltz-2019', 'activo'
FROM vehicle_models WHERE brand='Chevrolet' AND model='Cruze';

-- VW Polo 2020 - Precio mercado ~18M, publicado a 18.5M
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2020, 18500000, 52000, 'bueno',
  'Volkswagen Polo Highline AT 2020',
  'Polo Highline automático, pantalla multimedia, sensor de lluvia, control de estabilidad. Buen estado. Particular.',
  'Mar del Plata', 'olx', 'https://www.olx.com.ar/polo-highline-2020', 'activo'
FROM vehicle_models WHERE brand='Volkswagen' AND model='Polo';

-- Ford Ranger 2019 - Precio mercado ~35M, publicado a 36M
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2019, 36000000, 95000, 'bueno',
  'Ford Ranger Limited 4x4 AT 2019',
  'Ranger Limited tope de gama, cuero, cámara, sensor de estacionamiento, llanta de aleación. Service al día.',
  'Salta Capital', 'mercadolibre', 'https://auto.mercadolibre.com.ar/ranger-limited-2019', 'activo'
FROM vehicle_models WHERE brand='Ford' AND model='Ranger';

-- Renault Sandero 2019 - Precio mercado ~11.5M, publicado a 12M
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2019, 12000000, 68000, 'bueno',
  'Renault Sandero Stepway 2019',
  'Sandero Stepway 1.6, aire acondicionado, dirección asistida, alarma. Buen estado. Ideal primer auto.',
  'Neuquén', 'olx', 'https://www.olx.com.ar/sandero-stepway-2019', 'activo'
FROM vehicle_models WHERE brand='Renault' AND model='Sandero';

-- Honda HR-V 2020 - Precio mercado ~28M, publicado a 29M
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2020, 29000000, 45000, 'muy_bueno',
  'Honda HR-V EXL CVT 2020',
  'HR-V EXL automática CVT, cuero, techo solar, llantas 17". Service en Honda oficial. Muy cuidada.',
  'Buenos Aires - Capital Federal', 'mercadolibre', 'https://auto.mercadolibre.com.ar/hrv-exl-2020', 'activo'
FROM vehicle_models WHERE brand='Honda' AND model='HR-V';

-- Peugeot 208 2020 - Precio mercado ~15M, publicado a 15.5M
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2020, 15500000, 40000, 'muy_bueno',
  'Peugeot 208 Allure 1.6 AT 2020',
  'Nuevo 208, diseño renovado, pantalla 10", cámara 360, llantas diamantadas. Impecable estado.',
  'Córdoba - Cerro de las Rosas', 'autopista', 'https://www.autopista.com.ar/208-allure-2020', 'activo'
FROM vehicle_models WHERE brand='Peugeot' AND model='208';

-- Fiat Toro 2019 - Precio mercado ~25M, publicado a 25.5M
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2019, 25500000, 82000, 'bueno',
  'Fiat Toro Freedom 2.0 Diesel 2019',
  'Toro Freedom diesel, tracción simple, pantalla multimedia, control de tracción. Service al día. Uso familiar.',
  'Paraná - Entre Ríos', 'mercadolibre', 'https://auto.mercadolibre.com.ar/toro-freedom-2019', 'activo'
FROM vehicle_models WHERE brand='Fiat' AND model='Toro';

-- Peugeot 2008 2019 - Precio mercado ~18M, publicado a 14M (22% descuento) - OPORTUNIDAD
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2019, 14000000, 55000, 'muy_bueno',
  'Peugeot 2008 Allure 2019 - LIQUIDO HOY',
  'SUV compacta, turbo, automática, techo panorámico, cuero. Vendo hoy, necesito efectivo. Oportunidad real.',
  'Buenos Aires - Caballito', 'olx', 'https://www.olx.com.ar/2008-allure-2019', 'activo'
FROM vehicle_models WHERE brand='Peugeot' AND model='2008';

-- VW Gol 2019 - Precio mercado ~10M, publicado a 7.8M (22% descuento) - OPORTUNIDAD
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2019, 7800000, 45000, 'muy_bueno',
  'VW Gol Trend 2019 - REGALO POR VIAJE',
  'Gol Trend 5 puertas, aire, dirección, cierre centralizado. 45.000 km. Vendo ya por mudanza. Oportunidad única.',
  'Bahía Blanca - Buenos Aires', 'mercadolibre', 'https://auto.mercadolibre.com.ar/gol-trend-2019', 'activo'
FROM vehicle_models WHERE brand='Volkswagen' AND model='Gol';

-- Toyota Etios 2019 - Precio mercado ~14.5M, publicado a 11M (24% descuento) - OPORTUNIDAD
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2019, 11000000, 52000, 'muy_bueno',
  'Toyota Etios XLS AT 2019 - OPORTUNIDAD REAL',
  'Etios automático, aire, dirección, ABS, airbags, pantalla. Service Toyota. Vendo urgente por necesidad. Llamar.',
  'San Miguel de Tucumán', 'mercadolibre', 'https://auto.mercadolibre.com.ar/etios-xls-2019', 'activo'
FROM vehicle_models WHERE brand='Toyota' AND model='Etios';

-- Nissan Frontier 2020 - Precio mercado ~38M, publicado a 30M (21% descuento) - OPORTUNIDAD
INSERT INTO listings (vehicle_model_id, year, price, kilometers, condition, title, description, location, source, source_url, status)
SELECT id, 2020, 30000000, 65000, 'muy_bueno',
  'Nissan Frontier SE 2.3 Biturbo 2020 - OPORTUNIDAD',
  'Frontier biturbo 190cv, 4x4, control de tracción, cámara trasera, llantas 17". Vendo por cambio de rubro.',
  'Resistencia - Chaco', 'mercadolibre', 'https://auto.mercadolibre.com.ar/frontier-se-2020', 'activo'
FROM vehicle_models WHERE brand='Nissan' AND model='Frontier';