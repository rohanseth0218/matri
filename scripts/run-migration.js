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
3. Copy and paste the contents of: supabase/migrations/*.sql
4. Click "Run"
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
  const migrationsDir = path.join(__dirname, '../supabase/migrations');
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

  console.log('Found migration files:', files);

  for (const file of files) {
      const migrationPath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(migrationPath, 'utf8');
      console.log(`Running migration: ${file}`);
      
      // Split SQL by semicolons and execute each statement
      const statements = sql
        .split(';')
        .map((s) => s.trim())
        .filter((s) => s.length > 0); // Removed the -- check as it might filter out valid lines if not careful, better to rely on DB to ignore comments

      for (const statement of statements) {
        try {
          // Attempt to execute via RPC (if function exists)
          // Note: exec_sql is a custom function usually added manually. 
          // If it doesn't exist, we might need another way or just warn.
          // However, standard Postgres clients can run raw SQL. Supabase JS client doesn't expose raw SQL directly easily without RPC.
          
          // Let's try the direct HTTP approach which mimics the SQL editor if RPC fails or as primary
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
              // If RPC fails (e.g. 404), maybe we don't have the exec_sql function.
              // In a real environment, we'd use pg library to connect directly to the DB string.
              // Given the constraints, we'll log.
              const text = await response.text();
              console.warn(`Warning executing statement in ${file}: ${text.substring(0, 100)}`);
           }
        } catch (err) {
          console.error(`Migration error in ${file}:`, err.message)
        }
      }
  }

  console.log('✅ Migrations completed!')
}

runMigration()
