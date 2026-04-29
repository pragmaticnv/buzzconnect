-- VIVA PRESENTATION SEED DATA SCRIPT
-- Run this in your Supabase SQL Editor AFTER you have created your own business!

DO $$
DECLARE
    my_biz_id UUID;
    fake_user1_id UUID := gen_random_uuid();
    fake_user2_id UUID := gen_random_uuid();
    fake_user3_id UUID := gen_random_uuid();
    biz1_id UUID := gen_random_uuid();
    biz2_id UUID := gen_random_uuid();
    biz3_id UUID := gen_random_uuid();
    collab1_id UUID := gen_random_uuid();
    collab2_id UUID := gen_random_uuid();
    collab3_id UUID := gen_random_uuid();
    bundle1_id UUID := gen_random_uuid();
BEGIN
    -- 1. Find your actual business ID
    SELECT id INTO my_biz_id FROM businesses LIMIT 1;
    
    IF my_biz_id IS NULL THEN
        RAISE EXCEPTION 'You must create your own business on the website before running this script!';
    END IF;

    -- 2. Drop the foreign key constraint temporarily so we can add fake users
    ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

    -- 3. Insert Fake Profiles
    INSERT INTO profiles (id, full_name, role, phone) VALUES
    (fake_user1_id, 'Sarah Jenkins', 'vendor', '555-0101'),
    (fake_user2_id, 'Marcus Chen', 'vendor', '555-0202'),
    (fake_user3_id, 'Elena Rodriguez', 'vendor', '555-0303');

    -- 4. Insert Fake Businesses
    INSERT INTO businesses (id, owner_id, name, category, description, logo_url, cover_image_url, address, city, lat, lng, is_verified, collaboration_interests) VALUES
    (biz1_id, fake_user1_id, 'Sunrise Coffee House', 'cafe', 'Artisanal coffee and fresh pastries daily. We love partnering with local bakeries!', 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&q=80', 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=1200&q=80', '123 Main St', 'Delhi', 28.6139, 77.2090, true, ARRAY['bakery', 'florist']),
    (biz2_id, fake_user2_id, 'Glow Up Beauty Salon', 'salon', 'Premium hair and beauty treatments. Looking for makeup artists to bundle services.', 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80', 'https://images.unsplash.com/photo-1521590832167-7bfcbaa6362d?w=1200&q=80', '45 Park Ave', 'Delhi', 28.6200, 77.2100, true, ARRAY['makeup artist', 'photographer']),
    (biz3_id, fake_user3_id, 'Evergreen Florals', 'florist', 'Custom floral arrangements for weddings and events.', 'https://images.unsplash.com/photo-1596431940984-7a137258c7e6?w=400&q=80', 'https://images.unsplash.com/photo-1563241527-2004ab362ea4?w=1200&q=80', '88 Garden Blvd', 'Delhi', 28.6150, 77.2200, false, ARRAY['event planner', 'bakery']);

    -- 5. Insert Fake Products for your business (so your dashboard has stats)
    INSERT INTO products_services (business_id, name, description, price, image_url, type) VALUES
    (my_biz_id, 'Signature Service Package', 'Our best-selling premium service.', 150.00, 'https://images.unsplash.com/photo-1556761175-5973dc0f32d7?w=400', 'service'),
    (my_biz_id, 'Standard Product Box', 'A curated box of our finest items.', 45.00, 'https://images.unsplash.com/photo-1583947581924-860bda6a45df?w=400', 'product');

    -- Insert products for the fake businesses
    INSERT INTO products_services (business_id, name, description, price, type) VALUES
    (biz1_id, 'Espresso Roast Bag', '1lb of our house blend.', 18.00, 'product'),
    (biz2_id, 'Bridal Hair Styling', 'Complete bridal hair package.', 120.00, 'service'),
    (biz3_id, 'Custom Bouquet', 'Seasonal fresh flowers.', 65.00, 'product');

    -- 6. Create Collaborations (Tied to YOUR business so they show up on your dashboard!)
    INSERT INTO collaborations (id, initiator_business_id, partner_business_id, status, message) VALUES
    (collab1_id, biz1_id, my_biz_id, 'active', 'Let''s do a coffee & treats bundle!'),
    (collab2_id, biz2_id, my_biz_id, 'pending', 'I saw your profile and would love to collaborate on a bridal package.'),
    (collab3_id, my_biz_id, biz3_id, 'active', 'We should bundle my services with your flowers!');

    -- 7. Add Messages to the active threads
    INSERT INTO messages (collaboration_id, sender_id, content) VALUES
    (collab1_id, fake_user1_id, 'Hey! Thanks for accepting the collaboration invite.'),
    (collab1_id, fake_user1_id, 'I was thinking we could offer a 15% discount if customers buy from both of us.'),
    (collab3_id, fake_user3_id, 'Your ideas sound great. I can supply the flowers every weekend.');

    -- 8. Create an active Bundle from collab1
    INSERT INTO bundles (id, collaboration_id, title, description, cover_image_url, total_price, discount_percent) VALUES
    (bundle1_id, collab1_id, 'The Morning Energizer Bundle', 'Get the best coffee in town paired with premium services!', 'https://images.unsplash.com/photo-1493770348161-369560ae357d?w=800&q=80', 168.00, 15.00);

    -- Link products to the bundle (Assuming the products exist, we'll just link the first product of each)
    INSERT INTO bundle_items (bundle_id, business_id) VALUES
    (bundle1_id, my_biz_id),
    (bundle1_id, biz1_id);

END $$;
