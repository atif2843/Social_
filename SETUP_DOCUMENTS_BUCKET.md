# Setup Documents Bucket for PDF and Document Uploads

The application now supports document uploads (PDF, DOCX, XLSX, etc.) but requires a separate Supabase storage bucket to be created.

## Quick Setup Instructions

### Step 1: Create the Documents Bucket

1. **Open your Supabase Dashboard**
   - Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
   - Select your project

2. **Navigate to Storage**
   - Click on "Storage" in the left sidebar
   - Click on "Buckets"

3. **Create New Bucket**
   - Click "New bucket"
   - **Bucket name**: `social-media-documents`
   - **Public bucket**: ✅ (checked)
   - **File size limit**: `5MB`
   - **Allowed MIME types**: Add these types:
     ```
     application/pdf
     application/msword
     application/vnd.openxmlformats-officedocument.wordprocessingml.document
     application/vnd.ms-excel
     application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
     application/vnd.ms-powerpoint
     application/vnd.openxmlformats-officedocument.presentationml.presentation
     text/plain
     text/csv
     ```

### Step 2: Alternative - Run SQL Script

If you prefer using SQL, run the provided `create_documents_bucket.sql` file:

1. **Open Supabase SQL Editor**
   - Go to your Supabase Dashboard
   - Click "SQL Editor" in the left sidebar

2. **Run the SQL Script**
   - Copy the content from `create_documents_bucket.sql`
   - Paste it in the SQL Editor
   - Click "Run"

### Step 3: Verify Setup

After creating the bucket:

1. **Restart your development server**:
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev
   ```

2. **Test document upload**:
   - Try uploading a PDF file
   - Check the browser console for any errors
   - Verify the file appears in the Supabase Storage bucket

## Supported Document Formats

After setup, the application will support:

- **PDF**: `.pdf`
- **Word Documents**: `.doc`, `.docx`
- **Excel Spreadsheets**: `.xls`, `.xlsx`
- **PowerPoint Presentations**: `.ppt`, `.pptx`
- **Text Files**: `.txt`, `.csv`

## File Size Limits

- **Documents**: 5MB maximum
- **Images**: 5MB maximum
- **Videos**: 5MB maximum

## Troubleshooting

### Error: "Storage upload failed: mime type application/pdf is not supported"

**Solution**: The documents bucket hasn't been created yet. Follow the setup instructions above.

### Error: "Bucket 'social-media-documents' not found"

**Solution**: 
1. Verify the bucket name is exactly `social-media-documents`
2. Check that the bucket is created in the correct Supabase project
3. Restart your development server

### Error: "Access denied" or "RLS policy violation"

**Solution**: 
1. Ensure the bucket is set to "Public"
2. If using the SQL script, verify all RLS policies were created successfully
3. Check that your user is authenticated

## Security Notes

- The bucket is configured with Row Level Security (RLS) policies
- Users can only access their own uploaded documents
- File size limits prevent abuse
- MIME type restrictions ensure only valid documents are uploaded

## Need Help?

If you encounter issues:

1. Check the browser console for detailed error messages
2. Verify your Supabase project settings
3. Ensure your environment variables are correctly set
4. Try uploading a small test PDF file first