'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Ingredient } from '@/types/database'
import { updateIngredient, deleteIngredient } from '@/app/ingredients/actions'

interface IngredientTableProps {
  ingredients: Ingredient[]
}

export function IngredientTable({ ingredients }: IngredientTableProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<{ cost: number } | null>(null)

  const handleEdit = (ingredient: Ingredient) => {
    setEditingId(ingredient.id)
    setEditValues({ cost: ingredient.cost })
  }

  const handleSave = async (ingredient: Ingredient) => {
    if (!editValues) return

    startTransition(async () => {
      try {
        await updateIngredient({ ...ingredient, cost: editValues.cost })
        setEditingId(null)
        setEditValues(null)
        router.refresh()
      } catch (error) {
        console.error('Failed to update ingredient:', error)
      }
    })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ingredient?')) return

    startTransition(async () => {
      try {
        await deleteIngredient(id)
        router.refresh()
      } catch (error) {
        console.error('Failed to delete ingredient:', error)
      }
    })
  }

  const handleCancel = () => {
    setEditingId(null)
    setEditValues(null)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ingredients</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Unit</th>
                <th className="text-left p-2">Quantity</th>
                <th className="text-left p-2">Cost</th>
                <th className="text-left p-2">Cost/Unit</th>
                <th className="text-left p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {ingredients.map((ingredient) => {
                const costPerUnit = ingredient.cost / ingredient.quantity
                const isEditing = editingId === ingredient.id

                return (
                  <tr key={ingredient.id} className="border-b">
                    <td className="p-2">{ingredient.name}</td>
                    <td className="p-2">{ingredient.unit}</td>
                    <td className="p-2">{ingredient.quantity}</td>
                    <td className="p-2">
                      {isEditing ? (
                        <Input
                          type="number"
                          value={editValues?.cost || ingredient.cost}
                          onChange={(e) =>
                            setEditValues({
                              cost: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-24"
                        />
                      ) : (
                        `₹${ingredient.cost.toFixed(2)}`
                      )}
                    </td>
                    <td className="p-2">₹{costPerUnit.toFixed(4)}</td>
                    <td className="p-2">
                      {isEditing ? (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleSave(ingredient)}
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancel}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(ingredient)}
                            disabled={isPending}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(ingredient.id)}
                            disabled={isPending}
                          >
                            Delete
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

