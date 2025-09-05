-- SQL script to create the social-media-documents bucket in Supabase
-- Run this in your Supabase SQL Editor

-- Create the social-media-documents bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'social-media-documents',
  'social-media-documents', 
  true,
  5242880, -- 5MB in bytes
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'text/csv'
  ]
);

-- Create RLS policies for the social-media-documents bucket
-- Allow authenticated users to upload files
CREATE POLICY "Allow authenticated users to upload documents" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'social-media-documents' AND 
    auth.role() = 'authenticated'
  );

-- Allow users to view their own uploaded documents
CREATE POLICY "Allow users to view their own documents" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'social-media-documents' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow users to delete their own documents
CREATE POLICY "Allow users to delete their own documents" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'social-media-documents' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow users to update their own documents
CREATE POLICY "Allow users to update their own documents" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'social-media-documents' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

COMMIT;