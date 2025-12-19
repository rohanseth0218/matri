'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { ThaliCostResult } from '@/types/database'

interface CostBreakdownProps {
  result: ThaliCostResult
}

export function CostBreakdown({ result }: CostBreakdownProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Cost Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {result.recipes.map((recipe) => (
            <div key={recipe.recipe_id} className="border-b pb-4 last:border-0">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold">{recipe.recipe_name}</h3>
                <span className="text-lg font-bold">₹{recipe.cost.toFixed(2)}</span>
              </div>
              <div className="text-sm text-muted-foreground ml-4">
                {recipe.ingredients.slice(0, 3).map((ing) => (
                  <div key={ing.ingredient_id}>
                    {ing.ingredient_name}: {ing.quantity_needed.toFixed(1)}
                    {ing.unit}
                  </div>
                ))}
                {recipe.ingredients.length > 3 && (
                  <div>...and {recipe.ingredients.length - 3} more</div>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Total Ingredients Needed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {result.total_ingredients.map((ing, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-muted rounded-md text-sm"
              >
                {ing.ingredient_name}: {ing.total_quantity.toFixed(1)}
                {ing.unit}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-primary text-primary-foreground">
        <CardContent className="pt-6">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm opacity-90">Total Cost</div>
              <div className="text-3xl font-bold">₹{result.total_cost.toFixed(2)}</div>
            </div>
            <div className="text-right">
              <div className="text-sm opacity-90">Per Plate</div>
              <div className="text-2xl font-bold">₹{result.cost_per_plate.toFixed(2)}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

