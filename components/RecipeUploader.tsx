'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { ParsedRecipe } from '@/lib/gemini'

interface RecipeUploaderProps {
  onRecipeParsed: (recipe: ParsedRecipe) => void
}

export function RecipeUploader({ onRecipeParsed }: RecipeUploaderProps) {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [parsedRecipe, setParsedRecipe] = useState<ParsedRecipe | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setParsedRecipe(null)
    setLoadingStep(null)

    try {
      // Detect URL type
      const isYouTube = url.includes('youtube.com') || url.includes('youtu.be')
      const isBlog = !isYouTube && (url.includes('http://') || url.includes('https://'))
      
      if (isYouTube) {
        setLoadingStep('Checking video description...')
      } else if (isBlog) {
        setLoadingStep('Scraping blog content...')
      }
      
      // Use different endpoint for YouTube videos vs blog scraping
      const endpoint = isYouTube ? '/api/process-youtube' : '/api/parse-recipe'
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to parse recipe')
      }

      const recipe = await response.json()
      
      setParsedRecipe(recipe)
      onRecipeParsed(recipe)
      setLoadingStep(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setLoadingStep(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Recipe from URL</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="url">Recipe URL (YouTube or Blog)</Label>
            <Input
              id="url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=... or https://blog.com/recipe"
              required
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (loadingStep || 'Processing...') : 'Parse Recipe'}
          </Button>
          {error && (
            <div className="text-sm text-destructive bg-destructive/10 p-3 rounded">
              {error}
            </div>
          )}
          {parsedRecipe && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <h3 className="font-semibold mb-2">Parsed Recipe:</h3>
              <p className="text-sm">
                <strong>Name:</strong> {parsedRecipe.name}
              </p>
              <p className="text-sm">
                <strong>Category:</strong> {parsedRecipe.category}
              </p>
              <p className="text-sm">
                <strong>Ingredients:</strong> {parsedRecipe.ingredients?.length || 0}
              </p>
              <p className="text-sm">
                <strong>Steps:</strong> {parsedRecipe.steps?.length || 0}
              </p>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}

