import { createClient } from '@/lib/supabase/server'
import { IngredientTable } from '@/components/IngredientTable'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { updateIngredient, deleteIngredient } from './actions'

export default async function IngredientsPage() {
  const supabase = await createClient()

  const { data: ingredients } = await supabase
    .from('ingredients')
    .select('*')
    .order('name')

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2">Ingredients</h1>
          <p className="text-muted-foreground">
            Manage ingredients and their costs
          </p>
        </div>
        <Link href="/">
          <Button variant="outline">Back to Home</Button>
        </Link>
      </div>

      {ingredients && <IngredientTable ingredients={ingredients} />}
    </div>
  )
}

