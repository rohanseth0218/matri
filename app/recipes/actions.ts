'use server'

import { createClient } from '@/lib/supabase/server'
import type { ParsedRecipe } from '@/lib/gemini'

export async function saveParsedRecipe(
  recipe: ParsedRecipe,
  sourceUrl?: string
) {
  const supabase = await createClient()

  // Insert recipe
  const { data: recipeData, error: recipeError } = await supabase
    .from('recipes')
    .insert({
      name: recipe.name,
      category: recipe.category,
      prep_time_minutes: recipe.prep_time_minutes,
      source: sourceUrl || 'Uploaded',
      output_quantity: recipe.output_quantity,
      output_unit: recipe.output_unit,
    })
    .select()
    .single()

  if (recipeError || !recipeData) {
    throw new Error(`Failed to save recipe: ${recipeError?.message}`)
  }

  // Get or create ingredients
  const ingredientMap = new Map<string, string>()

  for (const ing of recipe.ingredients) {
    // Check if ingredient exists
    const { data: existing } = await supabase
      .from('ingredients')
      .select('id')
      .eq('name', ing.name)
      .single()

    if (existing) {
      ingredientMap.set(ing.name, existing.id)
    } else {
      // Create new ingredient with default values
      const { data: newIng, error: ingError } = await supabase
        .from('ingredients')
        .insert({
          name: ing.name,
          unit: ing.unit,
          quantity: 1000, // Default quantity
          cost: 0, // Default cost - user can update later
        })
        .select()
        .single()

      if (ingError || !newIng) {
        console.error(`Failed to create ingredient ${ing.name}:`, ingError)
        continue
      }

      ingredientMap.set(ing.name, newIng.id)
    }
  }

  // Insert recipe ingredients
  const recipeIngredients = recipe.ingredients
    .map((ing) => {
      const ingredientId = ingredientMap.get(ing.name)
      if (!ingredientId) return null

      return {
        recipe_id: recipeData.id,
        ingredient_id: ingredientId,
        quantity: ing.quantity,
        unit: ing.unit,
      }
    })
    .filter((ri) => ri !== null) as Array<{
    recipe_id: string
    ingredient_id: string
    quantity: number
    unit: string
  }>

  if (recipeIngredients.length > 0) {
    const { error: riError } = await supabase
      .from('recipe_ingredients')
      .insert(recipeIngredients)

    if (riError) {
      console.error('Failed to save recipe ingredients:', riError)
    }
  }

  // Insert recipe steps
  const recipeSteps = recipe.steps.map((step) => ({
    recipe_id: recipeData.id,
    step_number: step.step_number,
    instruction: step.instruction,
  }))

  if (recipeSteps.length > 0) {
    const { error: stepsError } = await supabase
      .from('recipe_steps')
      .insert(recipeSteps)

    if (stepsError) {
      console.error('Failed to save recipe steps:', stepsError)
    }
  }

  return recipeData.id
}

