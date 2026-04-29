-- VIVA DEMO WORKFLOW SCRIPT
-- Run this script in your Supabase SQL Editor. 
-- It will perfectly set up your dashboard with pending invites and fix all broken images.

DO $$
DECLARE
    my_biz_id UUID;
    
    -- New fake users
    u_florist UUID := gen_random_uuid();
    u_event UUID := gen_random_uuid();
    u_photo UUID := gen_random_uuid();
    
    -- New fake businesses
    b_florist UUID := gen_random_uuid();
    b_event UUID := gen_random_uuid();
    b_photo UUID := gen_random_uuid();
    
    -- New collab IDs
    c_invite1 UUID := gen_random_uuid();
    c_invite2 UUID := gen_random_uuid();

BEGIN
    -- 1. Find your business ID (nikhilbakery)
    SELECT id INTO my_biz_id FROM businesses WHERE name ILIKE '%nikhil%' LIMIT 1;
    
    -- Fallback if name is different
    IF my_biz_id IS NULL THEN
        SELECT id INTO my_biz_id FROM businesses LIMIT 1;
    END IF;

    -- 2. Fix broken images from previous seed (Glow Up & Evergreen)
    UPDATE businesses 
    SET logo_url = 'https://images.unsplash.com/photo-1521590832167-7bfcbaa6362d?w=400&q=80',
        cover_image_url = 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&q=80'
    WHERE name ILIKE '%Glow Up%';

    UPDATE businesses 
    SET logo_url = 'https://images.unsplash.com/photo-1563241527-2004ab362ea4?w=400&q=80',
        cover_image_url = 'https://images.unsplash.com/photo-1596431940984-7a137258c7e6?w=1200&q=80'
    WHERE name ILIKE '%Evergreen%';

    -- 3. Insert specific new users and businesses for the workflow demo
    INSERT INTO profiles (id, full_name, role, phone) VALUES
    (u_florist, 'Priya Sharma', 'vendor', '555-9001'),
    (u_event, 'Arjun Mehta', 'vendor', '555-9002'),
    (u_photo, 'Neha Gupta', 'vendor', '555-9003');

    INSERT INTO businesses (id, owner_id, name, category, description, logo_url, cover_image_url, address, city, lat, lng, is_verified, collaboration_interests) VALUES
    (b_florist, u_florist, 'Petals & Blooms Florist', 'florist', 'Premium custom floral arrangements for weddings and anniversaries.', 
    'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=400&q=80', 
    'https://images.unsplash.com/photo-1561181286-d3fee7d55ef6?w=1200&q=80', 
    '12 Rose Avenue', 'Delhi', 28.6250, 77.2150, true, ARRAY['bakery', 'event planner']),
    
    (b_event, u_event, 'Stellar Events & Co.', 'event planner', 'We plan unforgettable corporate and private events across the city.', 
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=400&q=80', 
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=80', 
    '88 Fiesta Blvd', 'Delhi', 28.6300, 77.2200, true, ARRAY['caterer', 'bakery', 'photographer']),
    
    (b_photo, u_photo, 'Lens Magic Studio', 'photographer', 'Capturing your sweet moments perfectly. Specializing in food and event photography.', 
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80', 
    'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=1200&q=80', 
    '45 Shutter Lane', 'Delhi', 28.6100, 77.2000, true, ARRAY['bakery', 'salon']);

    -- 4. Create PERFECT Pending Invites targeted at YOUR business
    -- Invite 1: Florist wants to bundle with Bakery
    INSERT INTO collaborations (id, initiator_business_id, partner_business_id, status, message) VALUES
    (c_invite1, b_florist, my_biz_id, 'pending', 'Hi Nikhil! Your cakes look amazing. I''d love to partner with you to create an "Ultimate Anniversary Bundle" (Cake + Custom Bouquet). Let''s chat!'),
    
    -- Invite 2: Event Planner looking for catering/bakery
    (c_invite2, b_event, my_biz_id, 'pending', 'Hello! We have several large corporate events coming up next month and we need a reliable bakery partner for desserts. Are you open to a long-term collaboration?');

END $$;
