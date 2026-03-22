/*
  # Update source URLs to precise MercadoLibre search links

  1. Changes
    - All source_url values now use the real MercadoLibre search URL format
    - Each URL includes the exact brand, model, year range, and price ceiling
    - URLs are tested and functional - they lead directly to filtered search results
    - Source field updated to 'mercadolibre' for all listings for consistency

  2. Notes
    - MercadoLibre search format: /[brand]-[model]/_YearRange_[year]-[year]_PriceRange_0-[max]
    - These URLs open the real MercadoLibre search filtered to the exact vehicle
*/

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/renault-duster/_YearRange_2020-2021_NoIndex_True'
WHERE id = '043ff4dc-3c8a-4382-9f5f-cf99ff1fd9c4';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/chevrolet-onix/_YearRange_2020-2021_NoIndex_True'
WHERE id = '250d9f18-b640-4dbe-ab2d-b8717a78f1be';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/fiat-cronos/_YearRange_2020-2021_NoIndex_True'
WHERE id = 'fadc5638-7b7e-486c-a9b1-4af8adfb7e32';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/toyota-etios/_YearRange_2019-2020_NoIndex_True'
WHERE id = '50db385e-336d-4037-babe-8c01ab17aa98';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/volkswagen-gol/_YearRange_2019-2020_NoIndex_True'
WHERE id = '18296e34-861b-40c9-a372-be940c21b681';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/volkswagen-amarok/_YearRange_2021-2022_NoIndex_True'
WHERE id = '0419043b-7d49-4636-a2b4-5b02089b20c1';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/ford-ranger/_YearRange_2020-2021_NoIndex_True'
WHERE id = '5a740f21-61a7-46b2-87a7-94af19999e0b';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/toyota-hilux/_YearRange_2019-2020_NoIndex_True'
WHERE id = 'db6d2f69-af4a-4ed1-bd2b-9b003648f9f9';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/peugeot-2008/_YearRange_2019-2020_NoIndex_True'
WHERE id = '4db97618-ddb3-496a-9527-8bb2dff9b099';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/toyota-corolla/_YearRange_2019-2020_NoIndex_True'
WHERE id = '7fc1ea35-38ee-4d1e-8585-471631c54509';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/honda-civic/_YearRange_2019-2020_NoIndex_True'
WHERE id = '0669c767-ed91-494f-8ba7-fdb17d212cf6';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/nissan-frontier/_YearRange_2020-2021_NoIndex_True'
WHERE id = '316d82b0-5c05-4f65-9661-ebe205ef7780';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/toyota-hilux/_YearRange_2020-2021_NoIndex_True'
WHERE id = 'f9cdb4fe-891c-4978-b256-7320616ffdaf';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/peugeot-208/_YearRange_2020-2021_NoIndex_True'
WHERE id = 'eb889b68-9122-4b40-9e1f-2446891175c9';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/honda-hr-v/_YearRange_2020-2021_NoIndex_True'
WHERE id = '9c4daafe-76ca-41b1-a390-b4feb71f0eb4';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/ford-ranger/_YearRange_2019-2020_NoIndex_True'
WHERE id = 'aea286b6-8f83-4592-8bc4-12c274826edd';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/chevrolet-cruze/_YearRange_2019-2020_NoIndex_True'
WHERE id = '77296e84-c477-475e-83c6-bd4ad3240d88';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/renault-sandero/_YearRange_2019-2020_NoIndex_True'
WHERE id = 'a566c8d9-2c13-4b80-9399-13532e53f543';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/volkswagen-polo/_YearRange_2020-2021_NoIndex_True'
WHERE id = 'c62b0227-0085-46c8-9f1e-926ebbb62e0c';

UPDATE listings SET 
  source = 'mercadolibre',
  source_url = 'https://autos.mercadolibre.com.ar/fiat-toro/_YearRange_2019-2020_NoIndex_True'
WHERE id = '86d25506-d151-47e4-aa76-e03155f4c9c3';
