const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !anonKey) {
  console.error('Missing Supabase credentials in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, anonKey)

// Read migration SQL
const migrationPath = path.join(__dirname, '../supabase/migrations/001_initial_schema.sql')
const migrationSQL = fs.readFileSync(migrationPath, 'utf8')

async function setupDatabase() {
  console.log('🚀 Setting up database...\n')

  // Step 1: Create tables via Supabase REST API using rpc
  // Note: This requires a function to be created in Supabase first
  // We'll use a workaround: create tables one by one using direct SQL execution
  
  console.log('📋 Step 1: Creating tables...')
  console.log('⚠️  Note: You need to run the migration SQL manually first.')
  console.log('   Go to: https://supabase.com/dashboard/project/ardkriijbwxvuehsxykb/sql/new')
  console.log('   Copy the SQL from: supabase/migrations/001_initial_schema.sql\n')

  // Check if tables exist by trying to query them
  const { error: checkError } = await supabase.from('ingredients').select('id').limit(1)

  if (checkError && checkError.code === 'PGRST205') {
    console.log('❌ Tables do not exist yet.')
    console.log('\n📝 Please run this SQL in Supabase SQL Editor:\n')
    console.log('─'.repeat(60))
    console.log(migrationSQL)
    console.log('─'.repeat(60))
    console.log('\nThen run this script again, or run: node scripts/seed-database.js\n')
    return
  }

  console.log('✅ Tables exist! Proceeding to seed data...\n')

  // Step 2: Seed data
  await seedData()
}

async function seedData() {
  console.log('🌱 Seeding database with sample data...\n')

  try {
    // Check if data already exists
    const { data: existing } = await supabase.from('ingredients').select('id').limit(1)
    if (existing && existing.length > 0) {
      console.log('⚠️  Data already exists. Skipping seed.')
      console.log('   To re-seed, delete existing data first.\n')
      return
    }

    // Insert Ingredients
    console.log('Inserting ingredients...')
    const { data: ingredients, error: ingError } = await supabase
      .from('ingredients')
      .insert([
        { name: 'Plain Yogurt', unit: 'g', quantity: 1000, cost: 80 },
        { name: 'Basmati Rice', unit: 'g', quantity: 1000, cost: 120 },
        { name: 'Green Chili', unit: 'number', quantity: 10, cost: 20 },
        { name: 'Ginger', unit: 'g', quantity: 100, cost: 30 },
        { name: 'Cilantro', unit: 'g', quantity: 100, cost: 15 },
        { name: 'Cumin Powder', unit: 'g', quantity: 100, cost: 60 },
        { name: 'Black Salt', unit: 'g', quantity: 100, cost: 40 },
        { name: 'Chat Masala', unit: 'g', quantity: 100, cost: 80 },
        { name: 'Ghee', unit: 'g', quantity: 500, cost: 350 },
        { name: 'Turmeric', unit: 'g', quantity: 100, cost: 50 },
        { name: 'Red Chili Powder', unit: 'g', quantity: 100, cost: 70 },
        { name: 'Garam Masala', unit: 'g', quantity: 100, cost: 90 },
        { name: 'Toor Dal', unit: 'g', quantity: 1000, cost: 150 },
        { name: 'Onion', unit: 'g', quantity: 1000, cost: 40 },
        { name: 'Tomato', unit: 'g', quantity: 1000, cost: 50 },
        { name: 'Atta (Wheat Flour)', unit: 'g', quantity: 1000, cost: 45 },
        { name: 'Cumin Seeds', unit: 'g', quantity: 100, cost: 50 },
        { name: 'Mustard Seeds', unit: 'g', quantity: 100, cost: 60 },
        { name: 'Curry Leaves', unit: 'g', quantity: 100, cost: 30 },
        { name: 'Salt', unit: 'g', quantity: 1000, cost: 20 },
        { name: 'Water', unit: 'ml', quantity: 1000, cost: 0 },
      ])
      .select()

    if (ingError) {
      console.error('Error inserting ingredients:', ingError.message)
      return
    }

    console.log(`✅ Inserted ${ingredients.length} ingredients`)

    // Create ingredient map
    const ingredientMap = new Map()
    ingredients.forEach((ing) => {
      ingredientMap.set(ing.name, ing.id)
    })

    const getIngId = (name) => ingredientMap.get(name)

    // Insert Chaas recipe
    console.log('Inserting Chaas recipe...')
    const { data: chaasRecipe } = await supabase
      .from('recipes')
      .insert({
        name: 'Chaas (Buttermilk)',
        category: 'drink',
        prep_time_minutes: 10,
        source: 'Traditional',
        output_quantity: 500,
        output_unit: 'ml',
      })
      .select()
      .single()

    if (chaasRecipe) {
      await supabase.from('recipe_ingredients').insert([
        { recipe_id: chaasRecipe.id, ingredient_id: getIngId('Plain Yogurt'), quantity: 240, unit: 'g' },
        { recipe_id: chaasRecipe.id, ingredient_id: getIngId('Water'), quantity: 480, unit: 'ml' },
        { recipe_id: chaasRecipe.id, ingredient_id: getIngId('Green Chili'), quantity: 1, unit: 'number' },
        { recipe_id: chaasRecipe.id, ingredient_id: getIngId('Ginger'), quantity: 12, unit: 'g' },
        { recipe_id: chaasRecipe.id, ingredient_id: getIngId('Cilantro'), quantity: 15, unit: 'g' },
        { recipe_id: chaasRecipe.id, ingredient_id: getIngId('Cumin Powder'), quantity: 2, unit: 'g' },
        { recipe_id: chaasRecipe.id, ingredient_id: getIngId('Black Salt'), quantity: 2, unit: 'g' },
        { recipe_id: chaasRecipe.id, ingredient_id: getIngId('Salt'), quantity: 1, unit: 'g' },
        { recipe_id: chaasRecipe.id, ingredient_id: getIngId('Chat Masala'), quantity: 1, unit: 'g' },
      ])

      await supabase.from('recipe_steps').insert([
        { recipe_id: chaasRecipe.id, step_number: 1, instruction: 'Take plain yogurt in a mixing bowl' },
        { recipe_id: chaasRecipe.id, step_number: 2, instruction: 'Add cold water and whisk until smooth' },
        { recipe_id: chaasRecipe.id, step_number: 3, instruction: 'Add chopped green chili, grated ginger, and cilantro' },
        { recipe_id: chaasRecipe.id, step_number: 4, instruction: 'Add cumin powder, black salt, salt, and chat masala' },
        { recipe_id: chaasRecipe.id, step_number: 5, instruction: 'Mix well and serve chilled' },
      ])
    }

    // Insert Veg Pulao
    console.log('Inserting Veg Pulao recipe...')
    const { data: pulaoRecipe } = await supabase
      .from('recipes')
      .insert({
        name: 'Veg Pulao',
        category: 'main',
        prep_time_minutes: 30,
        source: 'Traditional',
        output_quantity: 600,
        output_unit: 'g',
      })
      .select()
      .single()

    if (pulaoRecipe) {
      await supabase.from('recipe_ingredients').insert([
        { recipe_id: pulaoRecipe.id, ingredient_id: getIngId('Basmati Rice'), quantity: 200, unit: 'g' },
        { recipe_id: pulaoRecipe.id, ingredient_id: getIngId('Onion'), quantity: 100, unit: 'g' },
        { recipe_id: pulaoRecipe.id, ingredient_id: getIngId('Tomato'), quantity: 100, unit: 'g' },
        { recipe_id: pulaoRecipe.id, ingredient_id: getIngId('Ghee'), quantity: 30, unit: 'g' },
        { recipe_id: pulaoRecipe.id, ingredient_id: getIngId('Cumin Seeds'), quantity: 5, unit: 'g' },
        { recipe_id: pulaoRecipe.id, ingredient_id: getIngId('Turmeric'), quantity: 2, unit: 'g' },
        { recipe_id: pulaoRecipe.id, ingredient_id: getIngId('Salt'), quantity: 5, unit: 'g' },
        { recipe_id: pulaoRecipe.id, ingredient_id: getIngId('Water'), quantity: 400, unit: 'ml' },
      ])

      await supabase.from('recipe_steps').insert([
        { recipe_id: pulaoRecipe.id, step_number: 1, instruction: 'Wash and soak basmati rice for 30 minutes' },
        { recipe_id: pulaoRecipe.id, step_number: 2, instruction: 'Heat ghee in a pan, add cumin seeds' },
        { recipe_id: pulaoRecipe.id, step_number: 3, instruction: 'Add sliced onions and sauté until golden' },
        { recipe_id: pulaoRecipe.id, step_number: 4, instruction: 'Add chopped tomatoes and cook until soft' },
        { recipe_id: pulaoRecipe.id, step_number: 5, instruction: 'Add turmeric, salt, and drained rice' },
        { recipe_id: pulaoRecipe.id, step_number: 6, instruction: 'Add water and cook until rice is done' },
      ])
    }

    // Insert Dal Tadka
    console.log('Inserting Dal Tadka recipe...')
    const { data: dalRecipe } = await supabase
      .from('recipes')
      .insert({
        name: 'Dal Tadka',
        category: 'main',
        prep_time_minutes: 25,
        source: 'Traditional',
        output_quantity: 500,
        output_unit: 'g',
      })
      .select()
      .single()

    if (dalRecipe) {
      await supabase.from('recipe_ingredients').insert([
        { recipe_id: dalRecipe.id, ingredient_id: getIngId('Toor Dal'), quantity: 100, unit: 'g' },
        { recipe_id: dalRecipe.id, ingredient_id: getIngId('Onion'), quantity: 50, unit: 'g' },
        { recipe_id: dalRecipe.id, ingredient_id: getIngId('Tomato'), quantity: 50, unit: 'g' },
        { recipe_id: dalRecipe.id, ingredient_id: getIngId('Ghee'), quantity: 20, unit: 'g' },
        { recipe_id: dalRecipe.id, ingredient_id: getIngId('Cumin Seeds'), quantity: 3, unit: 'g' },
        { recipe_id: dalRecipe.id, ingredient_id: getIngId('Mustard Seeds'), quantity: 3, unit: 'g' },
        { recipe_id: dalRecipe.id, ingredient_id: getIngId('Curry Leaves'), quantity: 5, unit: 'g' },
        { recipe_id: dalRecipe.id, ingredient_id: getIngId('Turmeric'), quantity: 2, unit: 'g' },
        { recipe_id: dalRecipe.id, ingredient_id: getIngId('Red Chili Powder'), quantity: 2, unit: 'g' },
        { recipe_id: dalRecipe.id, ingredient_id: getIngId('Salt'), quantity: 3, unit: 'g' },
        { recipe_id: dalRecipe.id, ingredient_id: getIngId('Water'), quantity: 300, unit: 'ml' },
      ])

      await supabase.from('recipe_steps').insert([
        { recipe_id: dalRecipe.id, step_number: 1, instruction: 'Pressure cook toor dal until soft' },
        { recipe_id: dalRecipe.id, step_number: 2, instruction: 'Heat ghee in a pan, add cumin and mustard seeds' },
        { recipe_id: dalRecipe.id, step_number: 3, instruction: 'Add curry leaves, chopped onions, and sauté' },
        { recipe_id: dalRecipe.id, step_number: 4, instruction: 'Add tomatoes and cook until soft' },
        { recipe_id: dalRecipe.id, step_number: 5, instruction: 'Add turmeric, red chili powder, and salt' },
        { recipe_id: dalRecipe.id, step_number: 6, instruction: 'Add cooked dal and simmer for 5 minutes' },
      ])
    }

    // Insert Roti
    console.log('Inserting Roti recipe...')
    const { data: rotiRecipe } = await supabase
      .from('recipes')
      .insert({
        name: 'Roti',
        category: 'bread',
        prep_time_minutes: 20,
        source: 'Traditional',
        output_quantity: 4,
        output_unit: 'number',
      })
      .select()
      .single()

    if (rotiRecipe) {
      await supabase.from('recipe_ingredients').insert([
        { recipe_id: rotiRecipe.id, ingredient_id: getIngId('Atta (Wheat Flour)'), quantity: 200, unit: 'g' },
        { recipe_id: rotiRecipe.id, ingredient_id: getIngId('Water'), quantity: 100, unit: 'ml' },
        { recipe_id: rotiRecipe.id, ingredient_id: getIngId('Ghee'), quantity: 10, unit: 'g' },
      ])

      await supabase.from('recipe_steps').insert([
        { recipe_id: rotiRecipe.id, step_number: 1, instruction: 'Mix atta with water to make soft dough' },
        { recipe_id: rotiRecipe.id, step_number: 2, instruction: 'Rest dough for 15 minutes' },
        { recipe_id: rotiRecipe.id, step_number: 3, instruction: 'Divide into 4 equal portions' },
        { recipe_id: rotiRecipe.id, step_number: 4, instruction: 'Roll each portion into a circle' },
        { recipe_id: rotiRecipe.id, step_number: 5, instruction: 'Cook on tawa until golden spots appear' },
        { recipe_id: rotiRecipe.id, step_number: 6, instruction: 'Apply ghee and serve hot' },
      ])
    }

    // Insert Jeera Rice
    console.log('Inserting Jeera Rice recipe...')
    const { data: jeeraRecipe } = await supabase
      .from('recipes')
      .insert({
        name: 'Jeera Rice',
        category: 'main',
        prep_time_minutes: 20,
        source: 'Traditional',
        output_quantity: 400,
        output_unit: 'g',
      })
      .select()
      .single()

    if (jeeraRecipe) {
      await supabase.from('recipe_ingredients').insert([
        { recipe_id: jeeraRecipe.id, ingredient_id: getIngId('Basmati Rice'), quantity: 150, unit: 'g' },
        { recipe_id: jeeraRecipe.id, ingredient_id: getIngId('Cumin Seeds'), quantity: 5, unit: 'g' },
        { recipe_id: jeeraRecipe.id, ingredient_id: getIngId('Ghee'), quantity: 15, unit: 'g' },
        { recipe_id: jeeraRecipe.id, ingredient_id: getIngId('Salt'), quantity: 3, unit: 'g' },
        { recipe_id: jeeraRecipe.id, ingredient_id: getIngId('Water'), quantity: 300, unit: 'ml' },
      ])

      await supabase.from('recipe_steps').insert([
        { recipe_id: jeeraRecipe.id, step_number: 1, instruction: 'Wash and soak basmati rice for 30 minutes' },
        { recipe_id: jeeraRecipe.id, step_number: 2, instruction: 'Heat ghee in a pan, add cumin seeds' },
        { recipe_id: jeeraRecipe.id, step_number: 3, instruction: 'Add drained rice and sauté for 2 minutes' },
        { recipe_id: jeeraRecipe.id, step_number: 4, instruction: 'Add water and salt, cook until done' },
      ])
    }

    // Insert Raita
    console.log('Inserting Raita recipe...')
    const { data: raitaRecipe } = await supabase
      .from('recipes')
      .insert({
        name: 'Raita',
        category: 'side',
        prep_time_minutes: 10,
        source: 'Traditional',
        output_quantity: 300,
        output_unit: 'g',
      })
      .select()
      .single()

    if (raitaRecipe) {
      await supabase.from('recipe_ingredients').insert([
        { recipe_id: raitaRecipe.id, ingredient_id: getIngId('Plain Yogurt'), quantity: 200, unit: 'g' },
        { recipe_id: raitaRecipe.id, ingredient_id: getIngId('Onion'), quantity: 50, unit: 'g' },
        { recipe_id: raitaRecipe.id, ingredient_id: getIngId('Cumin Powder'), quantity: 2, unit: 'g' },
        { recipe_id: raitaRecipe.id, ingredient_id: getIngId('Salt'), quantity: 2, unit: 'g' },
        { recipe_id: raitaRecipe.id, ingredient_id: getIngId('Red Chili Powder'), quantity: 1, unit: 'g' },
      ])

      await supabase.from('recipe_steps').insert([
        { recipe_id: raitaRecipe.id, step_number: 1, instruction: 'Whisk yogurt until smooth' },
        { recipe_id: raitaRecipe.id, step_number: 2, instruction: 'Add finely chopped onions' },
        { recipe_id: raitaRecipe.id, step_number: 3, instruction: 'Add cumin powder, salt, and red chili powder' },
        { recipe_id: raitaRecipe.id, step_number: 4, instruction: 'Mix well and serve chilled' },
      ])
    }

    // Insert Thalis
    console.log('Inserting Thalis...')
    const recipes = [chaasRecipe, dalRecipe, rotiRecipe, jeeraRecipe, raitaRecipe, pulaoRecipe].filter(Boolean)
    const recipeMap = new Map(recipes.map((r) => [r.name, r.id]))

    await supabase.from('thalis').insert([
      { name: 'Gujarati Thali', recipe_id: recipeMap.get('Chaas (Buttermilk)') },
      { name: 'Gujarati Thali', recipe_id: recipeMap.get('Dal Tadka') },
      { name: 'Gujarati Thali', recipe_id: recipeMap.get('Roti') },
      { name: 'Gujarati Thali', recipe_id: recipeMap.get('Jeera Rice') },
      { name: 'Gujarati Thali', recipe_id: recipeMap.get('Raita') },
      { name: 'Quick Lunch', recipe_id: recipeMap.get('Veg Pulao') },
      { name: 'Quick Lunch', recipe_id: recipeMap.get('Raita') },
    ])

    console.log('\n✅ Database setup complete!')
    console.log('🎉 You can now start the app with: npm run dev\n')
  } catch (error) {
    console.error('❌ Error:', error.message)
  }
}

setupDatabase()

