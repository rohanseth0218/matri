'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { RecipeUploader } from '@/components/RecipeUploader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ParsedRecipe } from '@/lib/gemini'
import { saveParsedRecipe } from '../actions'

export default function UploadRecipePage() {
  const router = useRouter()
  const [parsedRecipe, setParsedRecipe] = useState<ParsedRecipe | null>(null)
  const [sourceUrl, setSourceUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleRecipeParsed = (recipe: ParsedRecipe) => {
    setParsedRecipe(recipe)
  }

  const handleSave = async () => {
    if (!parsedRecipe) return

    setSaving(true)
    setError(null)

    try {
      const recipeId = await saveParsedRecipe(parsedRecipe, sourceUrl || undefined)
      router.push(`/recipes/${recipeId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save recipe')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2">Upload Recipe</h1>
          <p className="text-muted-foreground">
            Upload a recipe from YouTube or a blog
          </p>
        </div>
        <Link href="/recipes">
          <Button variant="outline">Back to Recipes</Button>
        </Link>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        <RecipeUploader onRecipeParsed={handleRecipeParsed} />

        <Card>
          <CardHeader>
            <CardTitle>Source URL (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
            />
          </CardContent>
        </Card>

        {parsedRecipe && (
          <Card>
            <CardHeader>
              <CardTitle>Review Parsed Recipe</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Recipe Name</Label>
                <Input value={parsedRecipe.name} readOnly />
              </div>
              <div>
                <Label>Category</Label>
                <Input value={parsedRecipe.category} readOnly />
              </div>
              <div>
                <Label>Prep Time (minutes)</Label>
                <Input
                  type="number"
                  value={parsedRecipe.prep_time_minutes}
                  readOnly
                />
              </div>
              <div>
                <Label>Output Quantity</Label>
                <Input
                  type="number"
                  value={parsedRecipe.output_quantity}
                  readOnly
                />
              </div>
              <div>
                <Label>Output Unit</Label>
                <Input value={parsedRecipe.output_unit} readOnly />
              </div>

              <div>
                <Label>Ingredients ({parsedRecipe.ingredients?.length || 0})</Label>
                {parsedRecipe.ingredients && parsedRecipe.ingredients.length > 0 ? (
                  <div className="mt-2 space-y-1">
                    {parsedRecipe.ingredients.map((ing, idx) => (
                      <div key={idx} className="text-sm">
                        {ing.name}: {ing.quantity} {ing.unit}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-2 text-sm text-muted-foreground">No ingredients found</div>
                )}
              </div>

              <div>
                <Label>Steps ({parsedRecipe.steps?.length || 0})</Label>
                {parsedRecipe.steps && parsedRecipe.steps.length > 0 ? (
                  <ol className="mt-2 space-y-1">
                    {parsedRecipe.steps.map((step, idx) => (
                      <li key={idx} className="text-sm">
                        {step.step_number}. {step.instruction}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="mt-2 text-sm text-muted-foreground">No steps found</div>
                )}
              </div>

              {error && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded">
                  {error}
                </div>
              )}

              <Button onClick={handleSave} disabled={saving} className="w-full">
                {saving ? 'Saving...' : 'Save Recipe'}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

