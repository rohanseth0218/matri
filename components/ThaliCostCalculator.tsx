'use client'

import { useState } from 'react'
import { PlatesInput } from './PlatesInput'
import { CostBreakdown } from './CostBreakdown'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { ThaliCostResult } from '@/types/database'

interface ThaliCostCalculatorProps {
  thaliName: string
}

export function ThaliCostCalculator({ thaliName }: ThaliCostCalculatorProps) {
  const [numPlates, setNumPlates] = useState(1)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ThaliCostResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleCalculate = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/calculate-cost', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thaliName, numPlates }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to calculate cost')
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Number of Plates
              </label>
              <PlatesInput value={numPlates} onChange={setNumPlates} />
            </div>
            <div className="flex-1" />
            <Button onClick={handleCalculate} disabled={loading}>
              {loading ? 'Calculating...' : 'Calculate Cost'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {result && <CostBreakdown result={result} />}
    </div>
  )
}

