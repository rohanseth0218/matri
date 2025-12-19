export type Ingredient = {
  id: string
  name: string
  unit: string
  quantity: number
  cost: number
  created_at: string
}

export type Recipe = {
  id: string
  name: string
  category: string
  prep_time_minutes: number | null
  source: string | null
  output_quantity: number
  output_unit: string
  created_at: string
}

export type RecipeIngredient = {
  id: string
  recipe_id: string
  ingredient_id: string
  quantity: number
  unit: string
  created_at: string
}

export type RecipeStep = {
  id: string
  recipe_id: string
  step_number: number
  instruction: string
  created_at: string
}

export type Thali = {
  id: string
  name: string
  recipe_id: string
  created_at: string
}

export type RecipeWithDetails = Recipe & {
  ingredients: (RecipeIngredient & { ingredient: Ingredient })[]
  steps: RecipeStep[]
}

export type ThaliWithRecipes = {
  name: string
  recipes: RecipeWithDetails[]
}

export type CostBreakdown = {
  recipe_id: string
  recipe_name: string
  cost: number
  ingredients: {
    ingredient_id: string
    ingredient_name: string
    quantity_needed: number
    unit: string
    cost: number
  }[]
}

export type ThaliCostResult = {
  thali_name: string
  num_plates: number
  recipes: CostBreakdown[]
  total_ingredients: {
    ingredient_id: string
    ingredient_name: string
    total_quantity: number
    unit: string
  }[]
  total_cost: number
  cost_per_plate: number
}

