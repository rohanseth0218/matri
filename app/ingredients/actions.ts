'use server'

import { createClient } from '@/lib/supabase/server'
import type { Ingredient } from '@/types/database'

export async function updateIngredient(ingredient: Ingredient) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('ingredients')
    .update({ cost: ingredient.cost })
    .eq('id', ingredient.id)

  if (error) {
    throw new Error(`Failed to update ingredient: ${error.message}`)
  }
}

export async function deleteIngredient(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('ingredients').delete().eq('id', id)

  if (error) {
    throw new Error(`Failed to delete ingredient: ${error.message}`)
  }
}

