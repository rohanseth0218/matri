'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import type { Recipe } from '@/types/database'

interface RecipeCardProps {
  recipe: Recipe
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{recipe.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Category:</span>
            <span className="capitalize">{recipe.category}</span>
          </div>
          {recipe.prep_time_minutes && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Prep Time:</span>
              <span>{recipe.prep_time_minutes} minutes</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Output:</span>
            <span>
              {recipe.output_quantity} {recipe.output_unit}
            </span>
          </div>
        </div>
        <Link href={`/recipes/${recipe.id}`}>
          <Button variant="outline" className="w-full">
            View Details
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}

