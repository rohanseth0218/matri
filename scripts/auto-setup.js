const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: '.env.local' })

console.log('🚀 Auto-setting up database...\n')

// Method 1: Try Supabase CLI
try {
  console.log('📋 Method 1: Trying Supabase CLI...')
  const migrationPath = path.join(__dirname, '../supabase/migrations/001_initial_schema.sql')
  const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
  
  // Write to temp file and execute via supabase CLI
  const tempFile = '/tmp/matri_migration.sql'
  fs.writeFileSync(tempFile, migrationSQL)
  
  execSync(`supabase db push --file ${tempFile}`, { stdio: 'inherit' })
  console.log('✅ Migration completed via Supabase CLI!\n')
  
  // Clean up
  fs.unlinkSync(tempFile)
  
  // Seed database
  console.log('🌱 Seeding database...\n')
  require('./seed-database.js')
  process.exit(0)
} catch (error) {
  console.log('⚠️  Supabase CLI not available or failed\n')
}

// Method 2: Manual instructions
console.log('📝 Method 2: Manual setup required')
console.log('────────────────────────────────────────────────────────────')
console.log('1. Go to: https://supabase.com/dashboard/project/ardkriijbwxvuehsxykb/sql/new')
console.log('2. Copy and paste this SQL:\n')
console.log(fs.readFileSync(path.join(__dirname, '../supabase/migrations/001_initial_schema.sql'), 'utf8'))
console.log('────────────────────────────────────────────────────────────')
console.log('3. Click "Run"')
console.log('4. Then run: node scripts/seed-database.js\n')

