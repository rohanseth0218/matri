#!/bin/bash

echo "🚀 Matri Database Setup"
echo "========================"
echo ""
echo "Step 1: Creating tables..."
echo "Opening Supabase SQL Editor..."
echo ""

# Open SQL Editor
open "https://supabase.com/dashboard/project/ardkriijbwxvuehsxykb/sql/new" 2>/dev/null || \
  xdg-open "https://supabase.com/dashboard/project/ardkriijbwxvuehsxykb/sql/new" 2>/dev/null

echo "📋 Copy this SQL and paste it in the SQL Editor:"
echo "────────────────────────────────────────────────────────────"
cat supabase/migrations/001_initial_schema.sql
echo "────────────────────────────────────────────────────────────"
echo ""
echo "After running the SQL, press Enter to continue with seeding..."
read -p "Press Enter when migration is complete..."

echo ""
echo "🌱 Step 2: Seeding database..."
node scripts/seed-database.js

echo ""
echo "✅ Setup complete! Run 'npm run dev' to start the app."

