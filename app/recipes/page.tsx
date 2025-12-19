import { createClient } from '@/lib/supabase/server'
import { RecipeCard } from '@/components/RecipeCard'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { Recipe } from '@/types/database'

export default async function RecipesPage() {
  const supabase = await createClient()

  const { data: recipes } = await supabase
    .from('recipes')
    .select('*')
    .order('name')

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2">Recipes</h1>
          <p className="text-muted-foreground">
            Browse and manage recipes
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/recipes/upload">
            <Button>Upload Recipe</Button>
          </Link>
          <Link href="/recipes/new">
            <Button variant="outline">New Recipe</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {recipes?.map((recipe: Recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </div>
  )
}

