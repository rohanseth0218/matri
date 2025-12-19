#!/bin/bash

# Open Supabase SQL Editor with migration SQL ready to paste

PROJECT_ID="ardkriijbwxvuehsxykb"
SQL_FILE="supabase/migrations/001_initial_schema.sql"

echo "📋 Opening Supabase SQL Editor..."
echo ""
echo "1. Copy the SQL below:"
echo "────────────────────────────────────────────────────────────"
cat "$SQL_FILE"
echo "────────────────────────────────────────────────────────────"
echo ""
echo "2. Opening browser to SQL Editor..."
echo ""

# Open browser to SQL Editor
open "https://supabase.com/dashboard/project/$PROJECT_ID/sql/new" 2>/dev/null || \
  xdg-open "https://supabase.com/dashboard/project/$PROJECT_ID/sql/new" 2>/dev/null || \
  echo "Please visit: https://supabase.com/dashboard/project/$PROJECT_ID/sql/new"

echo ""
echo "3. Paste the SQL above and click 'Run'"
echo "4. Then run: node scripts/seed-database.js"

