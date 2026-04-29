-- RUN THIS SCRIPT IN YOUR SUPABASE SQL EDITOR
-- This will populate a massive list of realistic products and services for both you and your partners!

DO $$
DECLARE
    my_biz_id UUID;
    b_stellar UUID;
    b_florist UUID;
    b_photo UUID;
    b_sunrise UUID;
BEGIN
    -- 1. Find the user's business ID (nikhilbakery)
    SELECT id INTO my_biz_id FROM businesses WHERE name ILIKE '%nikhil%' LIMIT 1;
    IF my_biz_id IS NULL THEN
        SELECT id INTO my_biz_id FROM businesses LIMIT 1;
    END IF;

    -- 2. Find partner businesses
    SELECT id INTO b_stellar FROM businesses WHERE name ILIKE '%Stellar Events%' LIMIT 1;
    SELECT id INTO b_florist FROM businesses WHERE name ILIKE '%Petals & Blooms%' LIMIT 1;
    SELECT id INTO b_photo FROM businesses WHERE name ILIKE '%Lens Magic%' LIMIT 1;
    SELECT id INTO b_sunrise FROM businesses WHERE name ILIKE '%Sunrise Coffee%' LIMIT 1;

    -- 3. Add products for YOUR BUSINESS (nikhilbakery)
    IF my_biz_id IS NOT NULL THEN
        INSERT INTO products_services (business_id, name, description, price, type, is_active) VALUES
        (my_biz_id, 'Custom 3-Tier Wedding Cake', 'Elegant multi-tier cake for your special day.', 450.00, 'product', true),
        (my_biz_id, 'Assorted Cupcake Box (Dozen)', 'A mix of our best-selling daily flavors.', 35.00, 'product', true),
        (my_biz_id, 'Chocolate Truffle Masterpiece', 'Rich, dark chocolate cake for anniversaries.', 85.00, 'product', true),
        (my_biz_id, 'Corporate Pastry Platter', 'Freshly baked croissants, danishes, and muffins.', 120.00, 'product', true),
        (my_biz_id, 'Vegan Dessert Sampler', 'Dairy-free and gluten-free sweet treats.', 45.00, 'product', true),
        (my_biz_id, 'Personalized Birthday Cake', 'Custom theme and flavor profiling included.', 75.00, 'product', true),
        (my_biz_id, 'Macaron Tower', 'A stunning tower of 50 assorted French macarons.', 150.00, 'product', true),
        (my_biz_id, 'Cake Tasting Session', 'Private tasting consultation for events.', 50.00, 'service', true);
    END IF;

    -- 4. Add products for Stellar Events & Co.
    IF b_stellar IS NOT NULL THEN
        INSERT INTO products_services (business_id, name, description, price, type, is_active) VALUES
        (b_stellar, 'Full Corporate Event Planning', 'End-to-end management for your annual gala.', 2500.00, 'service', true),
        (b_stellar, 'Wedding Day Coordination', 'Ensure your big day runs smoothly without a hitch.', 1200.00, 'service', true),
        (b_stellar, 'Luxury Venue Sourcing', 'We find the perfect location for your high-end event.', 500.00, 'service', true),
        (b_stellar, 'Audio/Visual Setup Package', 'Microphones, projectors, and professional sound.', 850.00, 'service', true),
        (b_stellar, 'Event Decor & Styling', 'Custom thematic decoration for parties.', 1500.00, 'service', true),
        (b_stellar, 'Guest Management System', 'Digital RSVPs and on-site check-in coordination.', 300.00, 'service', true);
    END IF;

    -- 5. Add products for Petals & Blooms Florist
    IF b_florist IS NOT NULL THEN
        INSERT INTO products_services (business_id, name, description, price, type, is_active) VALUES
        (b_florist, 'Bridal Bouquet', 'Custom designed fresh floral arrangement.', 150.00, 'product', true),
        (b_florist, 'Table Centerpiece Set (10)', 'Beautiful floral centerpieces for event tables.', 650.00, 'product', true),
        (b_florist, 'Romantic Rose Arch', 'Fresh flower archway for ceremonies.', 850.00, 'product', true),
        (b_florist, 'Anniversary Surprise Box', 'Premium roses and exotic flowers in a luxury box.', 120.00, 'product', true);
    END IF;

    -- 6. Add products for Lens Magic Studio
    IF b_photo IS NOT NULL THEN
        INSERT INTO products_services (business_id, name, description, price, type, is_active) VALUES
        (b_photo, 'Full Day Wedding Coverage', '10 hours of professional photography with edits.', 1800.00, 'service', true),
        (b_photo, 'Pre-Wedding Shoot', 'Outdoor cinematic couple shoot.', 500.00, 'service', true),
        (b_photo, 'Corporate Event Photography', 'High-quality candid and stage coverage.', 800.00, 'service', true),
        (b_photo, 'Food & Product Photography', 'Make your bakery items look mouth-watering.', 400.00, 'service', true);
    END IF;

    -- 7. Add products for Sunrise Coffee
    IF b_sunrise IS NOT NULL THEN
        INSERT INTO products_services (business_id, name, description, price, type, is_active) VALUES
        (b_sunrise, 'Mobile Espresso Bar', 'On-site barista service for your events.', 450.00, 'service', true),
        (b_sunrise, 'Breakfast Catering Bundle', 'Coffee boxes and assorted bagels.', 150.00, 'product', true),
        (b_sunrise, 'Premium Cold Brew Keg', '5 gallons of house-made cold brew on tap.', 180.00, 'product', true);
    END IF;

END $$;
