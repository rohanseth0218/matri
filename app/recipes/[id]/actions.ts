'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateRecipe(
  recipeId: string,
  data: {
    name?: string
    category?: string
    prep_time_minutes?: number | null
    source?: string | null
    output_quantity?: number
    output_unit?: string
  }
) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('recipes')
    .update(data)
    .eq('id', recipeId)

  if (error) {
    throw new Error(`Failed to update recipe: ${error.message}`)
  }

  revalidatePath(`/recipes/${recipeId}`)
  revalidatePath('/recipes')
}

export async function updateRecipeIngredient(
  recipeIngredientId: string,
  data: {
    quantity?: number
    unit?: string
    ingredient_id?: string
  }
) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('recipe_ingredients')
    .update(data)
    .eq('id', recipeIngredientId)

  if (error) {
    throw new Error(`Failed to update ingredient: ${error.message}`)
  }

  // Get recipe_id to revalidate
  const { data: ri } = await supabase
    .from('recipe_ingredients')
    .select('recipe_id')
    .eq('id', recipeIngredientId)
    .single()

  if (ri) {
    revalidatePath(`/recipes/${ri.recipe_id}`)
  }
}

export async function deleteRecipeIngredient(recipeIngredientId: string) {
  const supabase = await createClient()

  const { data: ri } = await supabase
    .from('recipe_ingredients')
    .select('recipe_id')
    .eq('id', recipeIngredientId)
    .single()

  const { error } = await supabase
    .from('recipe_ingredients')
    .delete()
    .eq('id', recipeIngredientId)

  if (error) {
    throw new Error(`Failed to delete ingredient: ${error.message}`)
  }

  if (ri) {
    revalidatePath(`/recipes/${ri.recipe_id}`)
  }
}

export async function addRecipeIngredient(
  recipeId: string,
  ingredientId: string,
  quantity: number,
  unit: string
) {
  const supabase = await createClient()

  const { error } = await supabase.from('recipe_ingredients').insert({
    recipe_id: recipeId,
    ingredient_id: ingredientId,
    quantity,
    unit,
  })

  if (error) {
    throw new Error(`Failed to add ingredient: ${error.message}`)
  }

  revalidatePath(`/recipes/${recipeId}`)
}

export async function updateRecipeStep(
  stepId: string,
  data: {
    step_number?: number
    instruction?: string
  }
) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('recipe_steps')
    .update(data)
    .eq('id', stepId)

  if (error) {
    throw new Error(`Failed to update step: ${error.message}`)
  }

  // Get recipe_id to revalidate
  const { data: step } = await supabase
    .from('recipe_steps')
    .select('recipe_id')
    .eq('id', stepId)
    .single()

  if (step) {
    revalidatePath(`/recipes/${step.recipe_id}`)
  }
}

export async function deleteRecipeStep(stepId: string) {
  const supabase = await createClient()

  const { data: step } = await supabase
    .from('recipe_steps')
    .select('recipe_id')
    .eq('id', stepId)
    .single()

  const { error } = await supabase.from('recipe_steps').delete().eq('id', stepId)

  if (error) {
    throw new Error(`Failed to delete step: ${error.message}`)
  }

  if (step) {
    revalidatePath(`/recipes/${step.recipe_id}`)
  }
}

export async function addRecipeStep(
  recipeId: string,
  stepNumber: number,
  instruction: string
) {
  const supabase = await createClient()

  const { error } = await supabase.from('recipe_steps').insert({
    recipe_id: recipeId,
    step_number: stepNumber,
    instruction,
  })

  if (error) {
    throw new Error(`Failed to add step: ${error.message}`)
  }

  revalidatePath(`/recipes/${recipeId}`)
}

