-- Run this script in your Supabase SQL Editor to add the missing security policies!

-- PROFILES
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

-- BUSINESSES
CREATE POLICY "Public businesses are viewable by everyone." ON businesses FOR SELECT USING (true);
CREATE POLICY "Users can insert their own business." ON businesses FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Users can update own business." ON businesses FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Users can delete own business." ON businesses FOR DELETE USING (auth.uid() = owner_id);

-- PRODUCTS & SERVICES
CREATE POLICY "Public products are viewable by everyone." ON products_services FOR SELECT USING (true);
CREATE POLICY "Business owners can manage their products." ON products_services FOR ALL USING (
  EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND owner_id = auth.uid())
);

-- COLLABORATIONS
CREATE POLICY "Users can view collaborations involving their business." ON collaborations FOR SELECT USING (
  EXISTS (SELECT 1 FROM businesses WHERE (id = initiator_business_id OR id = partner_business_id) AND owner_id = auth.uid())
);
CREATE POLICY "Users can insert collaborations." ON collaborations FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM businesses WHERE id = initiator_business_id AND owner_id = auth.uid())
);
CREATE POLICY "Users can update collaborations." ON collaborations FOR UPDATE USING (
  EXISTS (SELECT 1 FROM businesses WHERE (id = initiator_business_id OR id = partner_business_id) AND owner_id = auth.uid())
);

-- BUNDLES & ITEMS
CREATE POLICY "Public bundles are viewable by everyone." ON bundles FOR SELECT USING (true);
CREATE POLICY "Business owners can manage bundles." ON bundles FOR ALL USING (
  EXISTS (
    SELECT 1 FROM collaborations c
    JOIN businesses b ON (b.id = c.initiator_business_id OR b.id = c.partner_business_id)
    WHERE c.id = bundles.collaboration_id AND b.owner_id = auth.uid()
  )
);

CREATE POLICY "Public bundle items are viewable by everyone." ON bundle_items FOR SELECT USING (true);
CREATE POLICY "Business owners can manage bundle items." ON bundle_items FOR ALL USING (
  EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND owner_id = auth.uid())
);

-- MESSAGES
CREATE POLICY "Users can view messages in their collaborations." ON messages FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM collaborations c
    JOIN businesses b ON (b.id = c.initiator_business_id OR b.id = c.partner_business_id)
    WHERE c.id = messages.collaboration_id AND b.owner_id = auth.uid()
  )
);
CREATE POLICY "Users can insert messages." ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
