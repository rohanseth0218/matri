import { createClient } from './supabase/server'
import type { ThaliCostResult, CostBreakdown } from '@/types/database'

export async function calculateThaliCost(
  thaliName: string,
  numPlates: number
): Promise<ThaliCostResult> {
  const supabase = await createClient()

  // Fetch all recipes in the thali
  const { data: thaliRecipes, error: thaliError } = await supabase
    .from('thalis')
    .select('recipe_id')
    .eq('name', thaliName)

  if (thaliError || !thaliRecipes || thaliRecipes.length === 0) {
    throw new Error(`Failed to fetch thali: ${thaliError?.message || 'Thali not found'}`)
  }

  const recipeIds = thaliRecipes.map((tr) => tr.recipe_id)

  // Fetch all recipes
  const { data: recipes, error: recipesError } = await supabase
    .from('recipes')
    .select('id, name, output_quantity, output_unit')
    .in('id', recipeIds)

  if (recipesError || !recipes) {
    throw new Error(`Failed to fetch recipes: ${recipesError?.message}`)
  }

  const recipeCosts: CostBreakdown[] = []
  const ingredientTotals = new Map<
    string,
    { name: string; quantity: number; unit: string }
  >()

  // Calculate cost for each recipe
  for (const recipe of recipes) {
    // Fetch recipe ingredients
    const { data: recipeIngredients, error: ingredientsError } = await supabase
      .from('recipe_ingredients')
      .select('quantity, unit, ingredient_id')
      .eq('recipe_id', recipe.id)

    if (ingredientsError || !recipeIngredients) {
      continue
    }

    // Fetch ingredient details
    const ingredientIds = recipeIngredients.map((ri) => ri.ingredient_id)
    const { data: ingredients, error: ingError } = await supabase
      .from('ingredients')
      .select('id, name, unit, quantity, cost')
      .in('id', ingredientIds)

    if (ingError || !ingredients) {
      continue
    }

    // Create a map for quick lookup
    const ingredientMap = new Map(ingredients.map((ing) => [ing.id, ing]))

    if (ingredientsError || !recipeIngredients) {
      continue
    }

    let recipeCost = 0
    const ingredientBreakdown: CostBreakdown['ingredients'] = []

    // Calculate cost for each ingredient
    for (const ri of recipeIngredients) {
      const ingredient = ingredientMap.get(ri.ingredient_id)
      if (!ingredient) continue

      // Calculate quantity needed for num_plates
      const quantityNeeded = ri.quantity * numPlates

      // Calculate cost: (quantity_needed / ingredient.quantity) * ingredient.cost
      const costPerUnit = ingredient.cost / ingredient.quantity
      const ingredientCost = quantityNeeded * costPerUnit

      recipeCost += ingredientCost

      ingredientBreakdown.push({
        ingredient_id: ingredient.id,
        ingredient_name: ingredient.name,
        quantity_needed: quantityNeeded,
        unit: ri.unit,
        cost: ingredientCost,
      })

      // Aggregate total ingredients needed
      const existing = ingredientTotals.get(ingredient.id)
      if (existing) {
        existing.quantity += quantityNeeded
      } else {
        ingredientTotals.set(ingredient.id, {
          name: ingredient.name,
          quantity: quantityNeeded,
          unit: ri.unit,
        })
      }
    }

    recipeCosts.push({
      recipe_id: recipe.id,
      recipe_name: recipe.name,
      cost: recipeCost,
      ingredients: ingredientBreakdown,
    })
  }

  const totalCost = recipeCosts.reduce((sum, r) => sum + r.cost, 0)
  const costPerPlate = totalCost / numPlates

  return {
    thali_name: thaliName,
    num_plates: numPlates,
    recipes: recipeCosts,
    total_ingredients: Array.from(ingredientTotals.values()).map((ing) => ({
      ingredient_id: '',
      ingredient_name: ing.name,
      total_quantity: ing.quantity,
      unit: ing.unit,
    })),
    total_cost: totalCost,
    cost_per_plate: costPerPlate,
  }
}

