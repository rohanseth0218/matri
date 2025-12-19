const { Client } = require('pg')
const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

if (!supabaseUrl) {
  console.error('Missing Supabase URL')
  process.exit(1)
}

// Extract project ref from URL
const projectRef = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1]
if (!projectRef) {
  console.error('Could not extract project ref')
  process.exit(1)
}

async function setupDatabase() {
  console.log('🚀 Setting up database...\n')
  console.log('📋 To execute SQL, we need your database password.')
  console.log('   Get it from: Supabase Dashboard > Project Settings > Database > Connection String\n')
  
  // Try to get password from environment or prompt
  const dbPassword = process.env.SUPABASE_DB_PASSWORD
  
  if (!dbPassword) {
    console.log('⚠️  SUPABASE_DB_PASSWORD not found in .env.local')
    console.log('\n📝 Option 1: Add database password to .env.local:')
    console.log('   SUPABASE_DB_PASSWORD=your_database_password')
    console.log('\n📝 Option 2: Run migration manually:')
    console.log('   1. Go to: https://supabase.com/dashboard/project/ardkriijbwxvuehsxykb/sql/new')
    console.log('   2. Copy SQL from: supabase/migrations/001_initial_schema.sql')
    console.log('   3. Paste and run')
    console.log('   4. Then run: node scripts/seed-database.js\n')
    return
  }

  // Construct connection string
  // Using the direct connection (port 5432) not pooler
  const connectionString = `postgresql://postgres.${projectRef}:${encodeURIComponent(dbPassword)}@aws-0-us-east-1.pooler.supabase.com:5432/postgres`
  
  // Alternative: try pooler connection
  // const connectionString = `postgresql://postgres.${projectRef}:${encodeURIComponent(dbPassword)}@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true`

  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false },
  })

  try {
    await client.connect()
    console.log('✅ Connected to database\n')

    // Read migration SQL
    const migrationPath = path.join(__dirname, '../supabase/migrations/001_initial_schema.sql')
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8')

    console.log('📋 Executing migration...')
    
    // Execute the entire migration SQL
    await client.query(migrationSQL)
    
    console.log('✅ Migration completed!\n')

    await client.end()

    // Now seed the database
    console.log('🌱 Seeding database...\n')
    require('./seed-database.js')

  } catch (error) {
    console.error('❌ Error:', error.message)
    
    if (error.message.includes('password authentication failed')) {
      console.log('\n⚠️  Password authentication failed.')
      console.log('   Please check your database password.')
      console.log('   Get it from: Supabase Dashboard > Settings > Database > Connection String')
    } else if (error.message.includes('ECONNREFUSED') || error.message.includes('ENOTFOUND')) {
      console.log('\n⚠️  Connection failed. Trying alternative connection method...')
      console.log('   You may need to use the direct connection string from Supabase dashboard.')
    }
    
    await client.end()
    process.exit(1)
  }
}

setupDatabase()
