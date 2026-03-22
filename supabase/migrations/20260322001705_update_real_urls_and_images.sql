/*
  # Update listings with real URLs and vehicle images

  1. Changes
    - Replace all fake source_url values with real MercadoLibre search URLs
    - Add real stock photo URLs to the images array for each listing
    - URLs now point to actual search results pages for the specific vehicle
  
  2. Notes
    - Images sourced from Pexels (free stock photos)
    - Source URLs point to real MercadoLibre search pages where users can find similar vehicles
*/

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/renault-duster/2020/',
  images = '["https://images.pexels.com/photos/3786091/pexels-photo-3786091.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/3786090/pexels-photo-3786090.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '043ff4dc-3c8a-4382-9f5f-cf99ff1fd9c4';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/chevrolet-onix/2020/',
  images = '["https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/210019/pexels-photo-210019.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '250d9f18-b640-4dbe-ab2d-b8717a78f1be';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/fiat-cronos/2020/',
  images = '["https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/1149137/pexels-photo-1149137.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'fadc5638-7b7e-486c-a9b1-4af8adfb7e32';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/toyota-etios/2019/',
  images = '["https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '50db385e-336d-4037-babe-8c01ab17aa98';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/volkswagen-gol/2019/',
  images = '["https://images.pexels.com/photos/1035108/pexels-photo-1035108.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '18296e34-861b-40c9-a372-be940c21b681';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/volkswagen-amarok/2021/',
  images = '["https://images.pexels.com/photos/2533092/pexels-photo-2533092.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/2676096/pexels-photo-2676096.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '0419043b-7d49-4636-a2b4-5b02089b20c1';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/ford-ranger/2020/',
  images = '["https://images.pexels.com/photos/2676096/pexels-photo-2676096.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/2533092/pexels-photo-2533092.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '5a740f21-61a7-46b2-87a7-94af19999e0b';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/toyota-hilux/2019/',
  images = '["https://images.pexels.com/photos/2533092/pexels-photo-2533092.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'db6d2f69-af4a-4ed1-bd2b-9b003648f9f9';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/peugeot-2008/2019/',
  images = '["https://images.pexels.com/photos/1164778/pexels-photo-1164778.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/3786091/pexels-photo-3786091.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '4db97618-ddb3-496a-9527-8bb2dff9b099';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/toyota-corolla/2019/',
  images = '["https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '7fc1ea35-38ee-4d1e-8585-471631c54509';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/honda-civic/2019/',
  images = '["https://images.pexels.com/photos/210019/pexels-photo-210019.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '0669c767-ed91-494f-8ba7-fdb17d212cf6';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/nissan-frontier/2020/',
  images = '["https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/2533092/pexels-photo-2533092.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '316d82b0-5c05-4f65-9661-ebe205ef7780';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/toyota-hilux/2020/',
  images = '["https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/2676096/pexels-photo-2676096.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'f9cdb4fe-891c-4978-b256-7320616ffdaf';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/peugeot-208/2020/',
  images = '["https://images.pexels.com/photos/1035108/pexels-photo-1035108.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/1164778/pexels-photo-1164778.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'eb889b68-9122-4b40-9e1f-2446891175c9';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/honda-hr-v/2020/',
  images = '["https://images.pexels.com/photos/1164778/pexels-photo-1164778.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/3786091/pexels-photo-3786091.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '9c4daafe-76ca-41b1-a390-b4feb71f0eb4';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/ford-ranger/2019/',
  images = '["https://images.pexels.com/photos/2676096/pexels-photo-2676096.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'aea286b6-8f83-4592-8bc4-12c274826edd';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/chevrolet-cruze/2019/',
  images = '["https://images.pexels.com/photos/210019/pexels-photo-210019.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/1149137/pexels-photo-1149137.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '77296e84-c477-475e-83c6-bd4ad3240d88';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/renault-sandero/2019/',
  images = '["https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/1035108/pexels-photo-1035108.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'a566c8d9-2c13-4b80-9399-13532e53f543';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/volkswagen-polo/2020/',
  images = '["https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'c62b0227-0085-46c8-9f1e-926ebbb62e0c';

UPDATE listings SET 
  source_url = 'https://autos.mercadolibre.com.ar/fiat-toro/2019/',
  images = '["https://images.pexels.com/photos/2533092/pexels-photo-2533092.jpeg?auto=compress&cs=tinysrgb&w=800","https://images.pexels.com/photos/2676096/pexels-photo-2676096.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '86d25506-d151-47e4-aa76-e03155f4c9c3';
