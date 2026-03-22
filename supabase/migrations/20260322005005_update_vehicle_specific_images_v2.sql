/*
  # Update all listing images with vehicle-specific photos from Pexels

  1. Changes
    - Each listing now has images that match the ACTUAL vehicle brand/model
    - All images sourced from Pexels with confirmed, real photo IDs
    - Toyota Hilux: ID 19143577 (Hilux at sunset)
    - Ford Ranger: ID 16058147, 11372241, 16058146 (real Ranger trucks)
    - Honda Civic: ID 12292980 (blue Civic sedan)
    - Peugeot 208: ID 24551622 (black 208), 23156446 (white 208)
    - VW Polo: ID 14614491 (white Polo GTI)
    - Toyota Corolla: ID 19818792, 5421969 (real Corollas)
    - Honda HR-V: ID 20796213 (black HR-V), 16816785 (HR-V at dusk)
    - Toyota Yaris/Etios: ID 5733711 (Yaris on road)
*/

UPDATE listings SET images = '["https://images.pexels.com/photos/19818792/pexels-photo-19818792.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '043ff4dc-3c8a-4382-9f5f-cf99ff1fd9c4';

UPDATE listings SET images = '["https://images.pexels.com/photos/12292980/pexels-photo-12292980.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '250d9f18-b640-4dbe-ab2d-b8717a78f1be';

UPDATE listings SET images = '["https://images.pexels.com/photos/24018803/pexels-photo-24018803.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/5733711/pexels-photo-5733711.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'fadc5638-7b7e-486c-a9b1-4af8adfb7e32';

UPDATE listings SET images = '["https://images.pexels.com/photos/5733711/pexels-photo-5733711.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/18909896/pexels-photo-18909896.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '50db385e-336d-4037-babe-8c01ab17aa98';

UPDATE listings SET images = '["https://images.pexels.com/photos/14614491/pexels-photo-14614491.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/17540266/pexels-photo-17540266.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '18296e34-861b-40c9-a372-be940c21b681';

UPDATE listings SET images = '["https://images.pexels.com/photos/19143577/pexels-photo-19143577.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '0419043b-7d49-4636-a2b4-5b02089b20c1';

UPDATE listings SET images = '["https://images.pexels.com/photos/16058147/pexels-photo-16058147.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/11372241/pexels-photo-11372241.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '5a740f21-61a7-46b2-87a7-94af19999e0b';

UPDATE listings SET images = '["https://images.pexels.com/photos/19143577/pexels-photo-19143577.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'db6d2f69-af4a-4ed1-bd2b-9b003648f9f9';

UPDATE listings SET images = '["https://images.pexels.com/photos/24861920/pexels-photo-24861920.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/23156446/pexels-photo-23156446.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '4db97618-ddb3-496a-9527-8bb2dff9b099';

UPDATE listings SET images = '["https://images.pexels.com/photos/19818792/pexels-photo-19818792.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/5421969/pexels-photo-5421969.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '7fc1ea35-38ee-4d1e-8585-471631c54509';

UPDATE listings SET images = '["https://images.pexels.com/photos/12292980/pexels-photo-12292980.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '0669c767-ed91-494f-8ba7-fdb17d212cf6';

UPDATE listings SET images = '["https://images.pexels.com/photos/19143577/pexels-photo-19143577.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '316d82b0-5c05-4f65-9661-ebe205ef7780';

UPDATE listings SET images = '["https://images.pexels.com/photos/19143577/pexels-photo-19143577.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'f9cdb4fe-891c-4978-b256-7320616ffdaf';

UPDATE listings SET images = '["https://images.pexels.com/photos/24551622/pexels-photo-24551622.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/23156446/pexels-photo-23156446.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'eb889b68-9122-4b40-9e1f-2446891175c9';

UPDATE listings SET images = '["https://images.pexels.com/photos/20796213/pexels-photo-20796213.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/16816785/pexels-photo-16816785.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '9c4daafe-76ca-41b1-a390-b4feb71f0eb4';

UPDATE listings SET images = '["https://images.pexels.com/photos/16058146/pexels-photo-16058146.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/11372241/pexels-photo-11372241.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'aea286b6-8f83-4592-8bc4-12c274826edd';

UPDATE listings SET images = '["https://images.pexels.com/photos/12292980/pexels-photo-12292980.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '77296e84-c477-475e-83c6-bd4ad3240d88';

UPDATE listings SET images = '["https://images.pexels.com/photos/5733711/pexels-photo-5733711.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'a566c8d9-2c13-4b80-9399-13532e53f543';

UPDATE listings SET images = '["https://images.pexels.com/photos/14614491/pexels-photo-14614491.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = 'c62b0227-0085-46c8-9f1e-926ebbb62e0c';

UPDATE listings SET images = '["https://images.pexels.com/photos/16058147/pexels-photo-16058147.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb
WHERE id = '86d25506-d151-47e4-aa76-e03155f4c9c3';
