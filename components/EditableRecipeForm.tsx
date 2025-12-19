'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Recipe } from '@/types/database'
import { updateRecipe } from '@/app/recipes/[id]/actions'

interface EditableRecipeFormProps {
  recipe: Recipe
}

export function EditableRecipeForm({ recipe }: EditableRecipeFormProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: recipe.name,
    category: recipe.category,
    prep_time_minutes: recipe.prep_time_minutes || '',
    source: recipe.source || '',
    output_quantity: recipe.output_quantity,
    output_unit: recipe.output_unit,
  })

  const handleSave = async () => {
    setLoading(true)
    try {
      await updateRecipe(recipe.id, {
        name: formData.name,
        category: formData.category,
        prep_time_minutes: formData.prep_time_minutes
          ? parseInt(formData.prep_time_minutes.toString())
          : null,
        source: formData.source || null,
        output_quantity: formData.output_quantity,
        output_unit: formData.output_unit,
      })
      setIsEditing(false)
    } catch (error) {
      console.error('Failed to update recipe:', error)
      alert('Failed to update recipe')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      name: recipe.name,
      category: recipe.category,
      prep_time_minutes: recipe.prep_time_minutes || '',
      source: recipe.source || '',
      output_quantity: recipe.output_quantity,
      output_unit: recipe.output_unit,
    })
    setIsEditing(false)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Recipe Information</CardTitle>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isEditing ? (
          <>
            <div>
              <Label htmlFor="name">Recipe Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData({ ...formData, category: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="main">Main</SelectItem>
                  <SelectItem value="side">Side</SelectItem>
                  <SelectItem value="soup">Soup</SelectItem>
                  <SelectItem value="bread">Bread</SelectItem>
                  <SelectItem value="dessert">Dessert</SelectItem>
                  <SelectItem value="drink">Drink</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="prep_time">Prep Time (minutes)</Label>
              <Input
                id="prep_time"
                type="number"
                value={formData.prep_time_minutes}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    prep_time_minutes: e.target.value ? parseInt(e.target.value) : '',
                  })
                }
              />
            </div>
            <div>
              <Label htmlFor="source">Source</Label>
              <Input
                id="source"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="output_quantity">Output Quantity</Label>
                <Input
                  id="output_quantity"
                  type="number"
                  value={formData.output_quantity}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      output_quantity: parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="output_unit">Output Unit</Label>
                <Select
                  value={formData.output_unit}
                  onValueChange={(value) =>
                    setFormData({ ...formData, output_unit: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="g">Grams (g)</SelectItem>
                    <SelectItem value="ml">Milliliters (ml)</SelectItem>
                    <SelectItem value="number">Number</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={loading}>
                {loading ? 'Saving...' : 'Save'}
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <div>
              <span className="text-muted-foreground">Category:</span>{' '}
              <span className="capitalize">{recipe.category}</span>
            </div>
            {recipe.prep_time_minutes && (
              <div>
                <span className="text-muted-foreground">Prep Time:</span>{' '}
                {recipe.prep_time_minutes} minutes
              </div>
            )}
            {recipe.source && (
              <div>
                <span className="text-muted-foreground">Source:</span>{' '}
                {recipe.source}
              </div>
            )}
            <div>
              <span className="text-muted-foreground">Output:</span>{' '}
              {recipe.output_quantity} {recipe.output_unit}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

