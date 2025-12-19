'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  updateRecipeStep,
  deleteRecipeStep,
  addRecipeStep,
} from '@/app/recipes/[id]/actions'

interface RecipeStep {
  id: string
  recipe_id: string
  step_number: number
  instruction: string
}

interface EditableStepsListProps {
  recipeId: string
  steps: RecipeStep[]
}

export function EditableStepsList({
  recipeId,
  steps: initialSteps,
}: EditableStepsListProps) {
  const [steps, setSteps] = useState(initialSteps)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editInstruction, setEditInstruction] = useState('')
  const [loading, setLoading] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [newStep, setNewStep] = useState({
    step_number: steps.length + 1,
    instruction: '',
  })

  const handleEdit = (step: RecipeStep) => {
    setEditingId(step.id)
    setEditInstruction(step.instruction)
  }

  const handleSave = async (step: RecipeStep) => {
    if (!editInstruction.trim()) {
      alert('Instruction cannot be empty')
      return
    }
    setLoading(true)
    try {
      await updateRecipeStep(step.id, { instruction: editInstruction })
      setSteps(
        steps.map((s) =>
          s.id === step.id ? { ...s, instruction: editInstruction } : s
        )
      )
      setEditingId(null)
      setEditInstruction('')
    } catch (error) {
      console.error('Failed to update step:', error)
      alert('Failed to update step')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this step?')) return
    setLoading(true)
    try {
      await deleteRecipeStep(id)
      const deletedStep = steps.find((s) => s.id === id)
      setSteps(steps.filter((s) => s.id !== id))
      // Renumber remaining steps
      if (deletedStep) {
        const renumbered = steps
          .filter((s) => s.id !== id)
          .map((s, idx) => ({
            ...s,
            step_number: idx + 1,
          }))
        // Update step numbers in database
        for (const step of renumbered) {
          if (step.step_number !== steps.find((s) => s.id === step.id)?.step_number) {
            await updateRecipeStep(step.id, { step_number: step.step_number })
          }
        }
      }
      // Refresh to get updated step numbers
      window.location.reload()
    } catch (error) {
      console.error('Failed to delete step:', error)
      alert('Failed to delete step')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async () => {
    if (!newStep.instruction.trim()) {
      alert('Please enter an instruction')
      return
    }
    setLoading(true)
    try {
      await addRecipeStep(recipeId, newStep.step_number, newStep.instruction)
      window.location.reload()
    } catch (error) {
      console.error('Failed to add step:', error)
      alert('Failed to add step')
    } finally {
      setLoading(false)
      setShowAddDialog(false)
      setNewStep({ step_number: steps.length + 2, instruction: '' })
    }
  }

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Steps</CardTitle>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                Add Step
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Step</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Step Number</Label>
                  <input
                    type="number"
                    value={newStep.step_number}
                    onChange={(e) =>
                      setNewStep({
                        ...newStep,
                        step_number: parseInt(e.target.value) || 1,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-md"
                    min="1"
                  />
                </div>
                <div>
                  <Label>Instruction</Label>
                  <Textarea
                    value={newStep.instruction}
                    onChange={(e) =>
                      setNewStep({ ...newStep, instruction: e.target.value })
                    }
                    placeholder="Enter step instruction..."
                    rows={4}
                  />
                </div>
                <Button onClick={handleAdd} disabled={loading} className="w-full">
                  {loading ? 'Adding...' : 'Add Step'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3">
          {steps.map((step) => {
            const isEditing = editingId === step.id
            return (
              <li key={step.id} className="flex gap-3 p-2 border rounded">
                {isEditing ? (
                  <>
                    <span className="font-semibold">{step.step_number}.</span>
                    <div className="flex-1">
                      <Textarea
                        value={editInstruction}
                        onChange={(e) => setEditInstruction(e.target.value)}
                        rows={2}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleSave(step)}
                        disabled={loading}
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingId(null)
                          setEditInstruction('')
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="font-semibold">{step.step_number}.</span>
                    <span className="flex-1">{step.instruction}</span>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(step)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(step.id)}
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
        </ol>
      </CardContent>
    </Card>
  )
}

