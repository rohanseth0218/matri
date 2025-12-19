'use client'

import { useState, useEffect } from 'react'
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  updateRecipeIngredient,
  deleteRecipeIngredient,
  addRecipeIngredient,
} from '@/app/recipes/[id]/actions'
import { createClient } from '@/lib/supabase/client'
import type { Ingredient } from '@/types/database'

interface RecipeIngredient {
  id: string
  recipe_id: string
  ingredient_id: string
  quantity: number
  unit: string
  ingredients: Ingredient
}

interface EditableIngredientsListProps {
  recipeId: string
  ingredients: RecipeIngredient[]
}

export function EditableIngredientsList({
  recipeId,
  ingredients: initialIngredients,
}: EditableIngredientsListProps) {
  const [ingredients, setIngredients] = useState(initialIngredients)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<{
    quantity: number
    unit: string
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([])
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [newIngredient, setNewIngredient] = useState({
    ingredient_id: '',
    quantity: 0,
    unit: 'g',
  })

  useEffect(() => {
    async function fetchAllIngredients() {
      const supabase = createClient()
      const { data } = await supabase.from('ingredients').select('*').order('name')
      if (data) setAllIngredients(data)
    }
    fetchAllIngredients()
  }, [])

  const handleEdit = (ing: RecipeIngredient) => {
    setEditingId(ing.id)
    setEditValues({ quantity: ing.quantity, unit: ing.unit })
  }

  const handleSave = async (ing: RecipeIngredient) => {
    if (!editValues) return
    setLoading(true)
    try {
      await updateRecipeIngredient(ing.id, {
        quantity: editValues.quantity,
        unit: editValues.unit,
      })
      setIngredients(
        ingredients.map((i) =>
          i.id === ing.id
            ? { ...i, quantity: editValues.quantity, unit: editValues.unit }
            : i
        )
      )
      setEditingId(null)
      setEditValues(null)
    } catch (error) {
      console.error('Failed to update ingredient:', error)
      alert('Failed to update ingredient')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this ingredient?')) return
    setLoading(true)
    try {
      await deleteRecipeIngredient(id)
      setIngredients(ingredients.filter((i) => i.id !== id))
    } catch (error) {
      console.error('Failed to delete ingredient:', error)
      alert('Failed to delete ingredient')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async () => {
    if (!newIngredient.ingredient_id || newIngredient.quantity <= 0) {
      alert('Please fill in all fields')
      return
    }
    setLoading(true)
    try {
      await addRecipeIngredient(
        recipeId,
        newIngredient.ingredient_id,
        newIngredient.quantity,
        newIngredient.unit
      )
      // Refresh the page to get updated data
      window.location.reload()
    } catch (error) {
      console.error('Failed to add ingredient:', error)
      alert('Failed to add ingredient')
    } finally {
      setLoading(false)
      setShowAddDialog(false)
      setNewIngredient({ ingredient_id: '', quantity: 0, unit: 'g' })
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Ingredients</CardTitle>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                Add Ingredient
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Ingredient</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Ingredient</Label>
                  <Select
                    value={newIngredient.ingredient_id}
                    onValueChange={(value) =>
                      setNewIngredient({ ...newIngredient, ingredient_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select ingredient" />
                    </SelectTrigger>
                    <SelectContent>
                      {allIngredients.map((ing) => (
                        <SelectItem key={ing.id} value={ing.id}>
                          {ing.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Quantity</Label>
                    <Input
                      type="number"
                      value={newIngredient.quantity || ''}
                      onChange={(e) =>
                        setNewIngredient({
                          ...newIngredient,
                          quantity: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Unit</Label>
                    <Select
                      value={newIngredient.unit}
                      onValueChange={(value) =>
                        setNewIngredient({ ...newIngredient, unit: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="g">g</SelectItem>
                        <SelectItem value="ml">ml</SelectItem>
                        <SelectItem value="number">number</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button onClick={handleAdd} disabled={loading} className="w-full">
                  {loading ? 'Adding...' : 'Add'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {ingredients.map((ri) => {
            const isEditing = editingId === ri.id
            return (
              <li key={ri.id} className="flex items-center justify-between gap-2 p-2 border rounded">
                {isEditing ? (
                  <>
                    <div className="flex-1 grid grid-cols-3 gap-2">
                      <span className="text-sm">{ri.ingredients.name}</span>
                      <Input
                        type="number"
                        value={editValues?.quantity || ri.quantity}
                        onChange={(e) =>
                          setEditValues({
                            ...editValues!,
                            quantity: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-20"
                      />
                      <Select
                        value={editValues?.unit || ri.unit}
                        onValueChange={(value) =>
                          setEditValues({ ...editValues!, unit: value })
                        }
                      >
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="g">g</SelectItem>
                          <SelectItem value="ml">ml</SelectItem>
                          <SelectItem value="number">number</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleSave(ri)}
                        disabled={loading}
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingId(null)
                          setEditValues(null)
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="flex-1">
                      {ri.ingredients.name}: {ri.quantity} {ri.unit}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(ri)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(ri.id)}
                        disabled={loading}
                      >
                        Delete
                      </Button>
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

