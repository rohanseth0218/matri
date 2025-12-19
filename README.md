# Matri - Indian Recipe Cost Management App

A comprehensive application for managing Indian recipes, calculating thali costs, and tracking ingredient expenses.

## Features

- **Recipe Management**: Store recipes with ingredients, steps, and metadata
- **Thali Cost Calculator**: Calculate costs for thalis (collections of recipes) with adjustable plate counts
- **Ingredient Management**: Track ingredients with quantities, units, and costs
- **AI Recipe Uploader**: Upload recipes from YouTube videos or blog posts using Gemini AI
- **Cost Breakdown**: Detailed cost analysis showing per-recipe and per-plate costs

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **AI**: Google Gemini API
- **Scraping**: Cheerio for web scraping, youtube-transcript for YouTube

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API
3. Copy your Project URL and anon/public key

### 3. Set Up Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Set Up Database

1. Go to your Supabase project SQL Editor
2. Run the migration file: `supabase/migrations/001_initial_schema.sql`
3. Run the seed file: `supabase/seed.sql` (optional - adds sample Indian food data)

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The app uses 5 main tables:

1. **ingredients**: Stores ingredient information (name, unit, quantity, cost)
2. **recipes**: Stores recipe metadata (name, category, prep time, output)
3. **recipe_ingredients**: Links recipes to ingredients with quantities
4. **recipe_steps**: Stores step-by-step instructions for recipes
5. **thalis**: Denormalized table linking thali names to recipes

## Usage

### Managing Ingredients

1. Navigate to `/ingredients`
2. View all ingredients with their costs
3. Click "Edit" to update ingredient costs
4. Click "Delete" to remove ingredients

### Browsing Recipes

1. Navigate to `/recipes`
2. View all recipes
3. Click on a recipe to see details, ingredients, and steps

### Calculating Thali Costs

1. Navigate to `/thalis` or select a thali from the home page
2. Click on a thali name
3. Enter the number of plates
4. Click "Calculate Cost" to see detailed breakdown

### Uploading Recipes

1. Navigate to `/recipes/upload`
2. Paste a YouTube video URL or blog post URL
3. The AI will parse the recipe and extract ingredients/steps
4. Review and save the parsed recipe

## Project Structure

```
matri/
├── app/                    # Next.js app router pages
│   ├── api/               # API routes
│   ├── ingredients/       # Ingredients management
│   ├── recipes/           # Recipe pages
│   └── thalis/            # Thali pages
├── components/            # React components
│   └── ui/                # shadcn/ui components
├── lib/                   # Utility functions
│   ├── supabase/         # Supabase clients
│   ├── cost-calculator.ts # Cost calculation logic
│   ├── gemini.ts          # Gemini AI integration
│   ├── scraper.ts         # Web scraping
│   └── youtube.ts         # YouTube transcript
├── supabase/
│   ├── migrations/        # Database migrations
│   └── seed.sql          # Seed data
└── types/                 # TypeScript types
```

## Cost Calculation Logic

The cost calculator:
1. Fetches all recipes in a thali
2. For each recipe, calculates ingredient costs based on quantity needed
3. Multiplies by the number of plates
4. Aggregates total ingredients needed
5. Returns detailed breakdown with per-plate cost

## Notes

- The app is designed for Indian cuisine with support for common units (grams, ml, number)
- Output units are automatically determined based on recipe category
- All costs are displayed in INR (₹)
- The thali table uses a denormalized structure for flexibility

## License

Private project
