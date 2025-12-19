import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { notFound } from 'next/navigation'
import { EditableRecipeForm } from '@/components/EditableRecipeForm'
import { EditableIngredientsList } from '@/components/EditableIngredientsList'
import { EditableStepsList } from '@/components/EditableStepsList'

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch recipe with ingredients and steps
  const { data: recipe } = await supabase
    .from('recipes')
    .select('*')
    .eq('id', id)
    .single()

  if (!recipe) {
    notFound()
  }

  // Fetch ingredients
  const { data: recipeIngredients } = await supabase
    .from('recipe_ingredients')
    .select(
      `
      *,
      ingredients (*)
    `
    )
    .eq('recipe_id', id)
    .order('id')

  // Fetch steps
  const { data: steps } = await supabase
    .from('recipe_steps')
    .select('*')
    .eq('recipe_id', id)
    .order('step_number')

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2">{recipe.name}</h1>
          <p className="text-muted-foreground">Recipe Details</p>
        </div>
        <Link href="/recipes">
          <Button variant="outline">Back to Recipes</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EditableRecipeForm recipe={recipe} />

        <EditableIngredientsList
          recipeId={recipe.id}
          ingredients={recipeIngredients || []}
        />

        <EditableStepsList recipeId={recipe.id} steps={steps || []} />
      </div>
    </div>
  )
}

