-- Run this in your Supabase SQL Editor to fix the Bundle saving error!

-- Drop the old overly-strict policies
DROP POLICY IF EXISTS "Business owners can manage bundles." ON bundles;
DROP POLICY IF EXISTS "Business owners can manage bundle items." ON bundle_items;

-- 1. Fix Bundles Policy
CREATE POLICY "Business owners can insert bundles." ON bundles FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM collaborations c
    JOIN businesses b ON (b.id = c.initiator_business_id OR b.id = c.partner_business_id)
    WHERE c.id = collaboration_id AND b.owner_id = auth.uid()
  )
);

CREATE POLICY "Business owners can update bundles." ON bundles FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM collaborations c
    JOIN businesses b ON (b.id = c.initiator_business_id OR b.id = c.partner_business_id)
    WHERE c.id = collaboration_id AND b.owner_id = auth.uid()
  )
);

-- 2. Fix Bundle Items Policy (Allow inserting items for both partners in the collaboration!)
CREATE POLICY "Business owners can insert bundle items." ON bundle_items FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM bundles bnd
    JOIN collaborations c ON c.id = bnd.collaboration_id
    JOIN businesses b ON (b.id = c.initiator_business_id OR b.id = c.partner_business_id)
    WHERE bnd.id = bundle_id AND b.owner_id = auth.uid()
  )
);

CREATE POLICY "Business owners can update bundle items." ON bundle_items FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM bundles bnd
    JOIN collaborations c ON c.id = bnd.collaboration_id
    JOIN businesses b ON (b.id = c.initiator_business_id OR b.id = c.partner_business_id)
    WHERE bnd.id = bundle_id AND b.owner_id = auth.uid()
  )
);
