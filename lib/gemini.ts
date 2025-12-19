import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export type ParsedRecipe = {
  name: string
  category: string
  prep_time_minutes: number
  ingredients: {
    name: string
    quantity: number
    unit: string
  }[]
  steps: {
    step_number: number
    instruction: string
  }[]
  output_quantity: number
  output_unit: string
}

export async function parseRecipeWithGemini(content: string): Promise<ParsedRecipe> {
  // Use gemini-2.0-flash for fast JSON extraction (same as Ripple uses for simple JSON tasks)
  // For more complex tasks, Ripple uses gemini-3-pro-preview
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-2.0-flash',
    generationConfig: {
      responseMimeType: 'application/json'
    }
  })

  const prompt = `Extract recipe information from the following content and output ONLY valid JSON (no markdown, no code blocks, just pure JSON):

{
  "name": "Recipe Name",
  "category": "main|soup|bread|dessert|drink|side",
  "prep_time_minutes": 30,
  "ingredients": [
    { "name": "Plain yogurt", "quantity": 240, "unit": "g" },
    { "name": "Water", "quantity": 480, "unit": "ml" }
  ],
  "steps": [
    { "step_number": 1, "instruction": "Step instruction here" }
  ],
  "output_quantity": 500,
  "output_unit": "ml"
}

Rules:
- Convert all quantities to grams (g) for solid ingredients
- For soup/juice/drinks: use "ml" for liquids
- For bread/roti/dessert: use "number" for output_unit
- For everything else: use "g" for output_unit
- Standardize ingredient names (e.g., "coriander" not "cilantro")
- Ensure all quantities are numeric (no fractions in strings)
- Category must be one of: main, soup, bread, dessert, drink, side

Content:
${content}`

  let rawText = ''
  try {
    console.log(`   📤 Sending request to Gemini (model: gemini-2.0-flash)...`)
    console.log(`   📝 Content length: ${content.length} characters`)
    console.log(`   📝 Content preview: ${content.substring(0, 200)}...`)
    
    const apiStartTime = Date.now()
    const result = await model.generateContent(prompt)
    const response = await result.response
    rawText = response.text()
    const apiTime = Date.now() - apiStartTime

    console.log(`   ✓ Gemini response received in ${apiTime}ms`)
    console.log(`   📊 Raw response length: ${rawText.length} characters`)
    console.log(`   📝 Raw response preview: ${rawText.substring(0, 300)}...`)

    // Clean up the response (remove markdown code blocks if present)
    let jsonText = rawText.trim()
    const originalLength = jsonText.length
    
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/^```json\n?/, '').replace(/\n?```$/, '')
      console.log(`   🧹 Removed markdown code block (json)`)
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```\n?/, '').replace(/\n?```$/, '')
      console.log(`   🧹 Removed markdown code block`)
    }
    
    if (jsonText.length !== originalLength) {
      console.log(`   📏 JSON text length: ${originalLength} → ${jsonText.length}`)
    }

    console.log(`   🔍 Parsing JSON...`)
    const parseStartTime = Date.now()
    const parsed = JSON.parse(jsonText) as ParsedRecipe
    const parseTime = Date.now() - parseStartTime
    
    console.log(`   ✓ JSON parsed successfully in ${parseTime}ms`)
    console.log(`   📊 Parsed recipe structure:`)
    console.log(`      - Name: "${parsed.name || 'MISSING'}"`)
    console.log(`      - Category: "${parsed.category || 'MISSING'}"`)
    console.log(`      - Ingredients: ${parsed.ingredients?.length || 0} items`)
    console.log(`      - Steps: ${parsed.steps?.length || 0} items`)
    console.log(`      - Prep time: ${parsed.prep_time_minutes || 'MISSING'} minutes`)
    console.log(`      - Output: ${parsed.output_quantity || 'MISSING'} ${parsed.output_unit || 'MISSING'}`)
    
    if (parsed.ingredients && parsed.ingredients.length > 0) {
      console.log(`   📝 First 3 ingredients:`)
      parsed.ingredients.slice(0, 3).forEach((ing, idx) => {
        console.log(`      ${idx + 1}. ${ing.name}: ${ing.quantity}${ing.unit}`)
      })
    } else {
      console.warn(`   ⚠️  No ingredients found in parsed recipe!`)
    }
    
    if (parsed.steps && parsed.steps.length > 0) {
      console.log(`   📝 First 2 steps:`)
      parsed.steps.slice(0, 2).forEach((step, idx) => {
        console.log(`      ${idx + 1}. ${step.instruction.substring(0, 80)}...`)
      })
    } else {
      console.warn(`   ⚠️  No steps found in parsed recipe!`)
    }

    // Validate and set default output_unit based on category
    if (!parsed.output_unit) {
      if (parsed.category === 'soup' || parsed.category === 'drink') {
        parsed.output_unit = 'ml'
      } else if (parsed.category === 'bread' || parsed.category === 'dessert') {
        parsed.output_unit = 'number'
      } else {
        parsed.output_unit = 'g'
      }
    }

    return parsed
  } catch (error) {
    console.error(`   ❌ Gemini parsing error:`)
    console.error(`      Error type: ${error instanceof Error ? error.constructor.name : typeof error}`)
    console.error(`      Error message: ${error instanceof Error ? error.message : String(error)}`)
    
    if (error instanceof SyntaxError && rawText) {
      console.error(`   ❌ JSON parse error - invalid JSON returned from Gemini`)
      console.error(`   📝 Response text (first 500 chars):`)
      console.error(`   ${rawText.substring(0, 500)}`)
      console.error(`   📝 Response text (last 500 chars):`)
      console.error(`   ${rawText.substring(Math.max(0, rawText.length - 500))}`)
    } else if (rawText) {
      console.error(`   📝 Raw response that failed to parse:`)
      console.error(`   ${rawText.substring(0, 1000)}`)
    }
    
    throw new Error(`Failed to parse recipe: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

