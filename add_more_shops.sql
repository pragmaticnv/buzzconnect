-- 1. Fix Broken Images for Existing Mock Data
UPDATE businesses 
SET logo_url = 'https://images.unsplash.com/photo-1521590832167-7bfcbaa6362d?w=400&q=80',
    cover_image_url = 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&q=80'
WHERE name = 'Glow Up Beauty Salon';

UPDATE businesses 
SET logo_url = 'https://images.unsplash.com/photo-1563241527-2004ab362ea4?w=400&q=80',
    cover_image_url = 'https://images.unsplash.com/photo-1596431940984-7a137258c7e6?w=1200&q=80'
WHERE name = 'Evergreen Florals';


-- 2. Add More Fake Businesses to Make It Crowded!
DO $$
DECLARE
    u1 UUID := gen_random_uuid();
    u2 UUID := gen_random_uuid();
    u3 UUID := gen_random_uuid();
    u4 UUID := gen_random_uuid();
    u5 UUID := gen_random_uuid();
    
    b1 UUID := gen_random_uuid();
    b2 UUID := gen_random_uuid();
    b3 UUID := gen_random_uuid();
    b4 UUID := gen_random_uuid();
    b5 UUID := gen_random_uuid();
BEGIN

    -- Insert Fake Profiles
    INSERT INTO profiles (id, full_name, role, phone) VALUES
    (u1, 'David Smith', 'vendor', '555-0404'),
    (u2, 'Anita Desai', 'vendor', '555-0505'),
    (u3, 'John Carter', 'vendor', '555-0606'),
    (u4, 'Sophia Williams', 'vendor', '555-0707'),
    (u5, 'Raj Patel', 'vendor', '555-0808');

    -- Insert Fake Businesses
    INSERT INTO businesses (id, owner_id, name, category, description, logo_url, cover_image_url, address, city, lat, lng, is_verified, collaboration_interests) VALUES
    
    (b1, u1, 'Sweet Cravings Bakery', 'bakery', 'Freshly baked cakes, pastries, and custom wedding tiers.', 
    'https://images.unsplash.com/photo-1517433670267-08bbd4be890f?w=400&q=80', 
    'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=1200&q=80', 
    '101 Baker St', 'Delhi', 28.6250, 77.2150, true, ARRAY['event planner', 'florist']),
    
    (b2, u2, 'Desai Events & Planning', 'event planner', 'Premium corporate and wedding event planning services.', 
    'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=400&q=80', 
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=80', 
    '44 Corporate Rd', 'Delhi', 28.6300, 77.2200, true, ARRAY['photographer', 'bakery', 'caterer']),
    
    (b3, u3, 'LensCraft Photography', 'photographer', 'Capturing your best moments. Specializing in weddings and corporate shoots.', 
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80', 
    'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=1200&q=80', 
    '88 Vision Blvd', 'Delhi', 28.6100, 77.2000, true, ARRAY['makeup artist', 'event planner']),
    
    (b4, u4, 'Glamour Threads Boutique', 'clothing', 'Custom ethnic and western wear for all occasions.', 
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80', 
    'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200&q=80', 
    '12 Fashion St', 'Delhi', 28.6400, 77.2300, false, ARRAY['photographer', 'makeup artist']),
    
    (b5, u5, 'Spice Route Catering', 'caterer', 'Authentic Indian and Continental catering for large events.', 
    'https://images.unsplash.com/photo-1555244162-803834f70033?w=400&q=80', 
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80', 
    '99 Food Lane', 'Delhi', 28.6050, 77.1950, true, ARRAY['event planner']);

END $$;
