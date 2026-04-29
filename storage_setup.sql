-- Run this script in your Supabase SQL Editor

-- 1. Create the 'public' bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('public', 'public', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Set up Security Policies for the bucket
-- Allow anyone to view the images
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'public');

-- Allow logged-in vendors to upload their logos and cover images
CREATE POLICY "Auth Upload" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'public' AND auth.role() = 'authenticated'
);

-- Allow vendors to update or delete their own images
CREATE POLICY "Auth Update" ON storage.objects FOR UPDATE USING (
  bucket_id = 'public' AND auth.uid() = owner
);

CREATE POLICY "Auth Delete" ON storage.objects FOR DELETE USING (
  bucket_id = 'public' AND auth.uid() = owner
);
