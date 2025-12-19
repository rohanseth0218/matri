# YouTube Video Processing Setup

## Overview

The app now supports downloading YouTube videos, uploading them to Supabase Storage, transcribing with AssemblyAI, and parsing recipes with Gemini.

## Setup Steps

### 1. Get AssemblyAI API Key

1. Sign up at https://www.assemblyai.com/
2. Go to your dashboard and copy your API key
3. Add it to `.env.local`:
   ```
   ASSEMBLYAI_API_KEY=your_assemblyai_api_key_here
   ```

### 2. Create Supabase Storage Bucket

1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/ardkriijbwxvuehsxykb/storage/buckets
2. Click "New bucket"
3. Name it: `recipe-videos`
4. Make it **Public** (so AssemblyAI can access it)
5. Click "Create bucket"

### 3. Set Storage Policies (Optional but Recommended)

To allow the app to upload files:

1. Go to Storage > Policies for `recipe-videos` bucket
2. Create a policy that allows INSERT for authenticated users (or use service_role key)

Or the app will use the service_role key which has admin access.

## How It Works

1. **User pastes YouTube URL** → Frontend calls `/api/process-youtube`
2. **Download video** → `ytdl-core` downloads audio from YouTube
3. **Upload to Supabase** → Audio file uploaded to `recipe-videos` bucket
4. **Transcribe** → AssemblyAI transcribes the audio
5. **Parse** → Gemini extracts recipe information from transcription
6. **Save** → Recipe saved to database

## Notes

- Videos are downloaded as audio-only (smaller file size)
- Files are stored in Supabase Storage (not Ripple Google Cloud)
- Transcription happens via AssemblyAI API
- The audio file URL is public so AssemblyAI can access it

