const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing credentials')
  process.exit(1)
}

async function executeMigration() {
  console.log('🚀 Creating tables via Supabase API...\n')

  // Read migration SQL
  const migrationPath = path.join(__dirname, '../supabase/migrations/001_initial_schema.sql')
  const migrationSQL = fs.readFileSync(migrationPath, 'utf8')

  // Supabase Management API endpoint for executing SQL
  // Format: https://api.supabase.com/v1/projects/{project_ref}/database/query
  const projectRef = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1]
  
  if (!projectRef) {
    console.error('Could not extract project ref')
    process.exit(1)
  }

  try {
    // Try using Supabase Management API
    const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/database/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${serviceRoleKey}`,
      },
      body: JSON.stringify({
        query: migrationSQL,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`API Error: ${response.status} - ${errorText}`)
      
      // Fallback: try using the project's REST API with a custom RPC
      console.log('\n⚠️  Management API not available. Trying alternative...')
      throw new Error('Management API failed')
    }

    const result = await response.json()
    console.log('✅ Migration executed successfully!')
    return true

  } catch (error) {
    console.error('❌ Error:', error.message)
    console.log('\n📝 Alternative: Run migration manually')
    console.log('   1. Go to: https://supabase.com/dashboard/project/ardkriijbwxvuehsxykb/sql/new')
    console.log('   2. Copy SQL from: supabase/migrations/001_initial_schema.sql')
    console.log('   3. Paste and run')
    console.log('   4. Then run: node scripts/seed-database.js\n')
    return false
  }
}

executeMigration().then((success) => {
  if (success) {
    console.log('\n🌱 Now seeding database...')
    require('./seed-database.js')
  }
})

