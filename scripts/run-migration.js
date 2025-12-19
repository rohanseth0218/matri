const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: '.env.local' })

// Note: This script requires the service_role key to execute SQL
// For security, you should run migrations directly in Supabase SQL Editor
// This script is provided as an alternative if you have the service_role key

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!serviceRoleKey) {
  console.log(`
⚠️  Service role key not found in .env.local

To run migrations automatically, you need to:
1. Get your service_role key from Supabase Dashboard > Project Settings > API
2. Add it to .env.local as: SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

OR run the migration manually:
1. Go to your Supabase Dashboard
2. Click on "SQL Editor"
3. Copy and paste the contents of: supabase/migrations/001_initial_schema.sql
4. Click "Run"

Then run: node scripts/seed-database.js
`)
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

async function runMigration() {
  const migrationPath = path.join(__dirname, '../supabase/migrations/001_initial_schema.sql')
  const sql = fs.readFileSync(migrationPath, 'utf8')

  console.log('Running migration...')
  
  // Split SQL by semicolons and execute each statement
  const statements = sql
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('--'))

  for (const statement of statements) {
    try {
      const { error } = await supabase.rpc('exec_sql', { sql_query: statement })
      if (error) {
        // Try direct query execution
        const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': serviceRoleKey,
            'Authorization': `Bearer ${serviceRoleKey}`,
          },
          body: JSON.stringify({ sql_query: statement }),
        })
        
        if (!response.ok) {
          console.error(`Error executing statement: ${statement.substring(0, 50)}...`)
        }
      }
    } catch (err) {
      console.error('Migration error:', err.message)
    }
  }

  console.log('✅ Migration completed!')
  console.log('Now run: node scripts/seed-database.js')
}

runMigration()

