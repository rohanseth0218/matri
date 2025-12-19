# Matri Setup Guide

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up Supabase:**
   - Create account at [supabase.com](https://supabase.com)
   - Create a new project
   - Go to Project Settings > API
   - Copy Project URL and anon key

3. **Set up environment variables:**
   - Copy `.env.local.example` to `.env.local`
   - Fill in your Supabase credentials
   - Add your Gemini API key (get from [Google AI Studio](https://makersuite.google.com/app/apikey))

4. **Set up database:**
   - Go to Supabase SQL Editor
   - Run `supabase/migrations/001_initial_schema.sql`
   - Run `supabase/seed.sql` (optional - adds sample data)

5. **Run the app:**
   ```bash
   npm run dev
   ```

## Environment Variables

Required variables in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GEMINI_API_KEY=your-gemini-api-key
```

## Database Setup

The app requires 5 tables:
- `ingredients`
- `recipes`
- `recipe_ingredients`
- `recipe_steps`
- `thalis`

Run the migration file to create these tables with proper relationships and indexes.

## Features Implemented

✅ Next.js 14 with App Router
✅ Supabase integration
✅ Database schema and migrations
✅ Seed data with Indian recipes
✅ Ingredients CRUD
✅ Recipes browsing and details
✅ Thali cost calculator with plates multiplier
✅ Recipe uploader (YouTube + blog parsing)
✅ Gemini AI integration
✅ Cost breakdown visualization

## Next Steps

After setup:
1. Review the seed data
2. Add your own ingredients and costs
3. Create custom thalis
4. Test the cost calculator
5. Try uploading a recipe from YouTube or a blog

## Troubleshooting

**Database connection issues:**
- Verify your Supabase URL and keys are correct
- Check that migrations have been run
- Ensure Row Level Security (RLS) is disabled for these tables (or configure policies)

**Gemini API errors:**
- Verify your API key is correct
- Check API quota/limits
- Ensure the API is enabled in Google Cloud Console

**Recipe parsing issues:**
- YouTube videos must have transcripts enabled
- Blog posts should have readable recipe content
- Some websites may block scraping

