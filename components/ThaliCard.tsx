'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface ThaliCardProps {
  name: string
  recipeCount: number
}

export function ThaliCard({ name, recipeCount }: ThaliCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          {recipeCount} {recipeCount === 1 ? 'recipe' : 'recipes'}
        </p>
        <Link href={`/thalis/${encodeURIComponent(name)}`}>
          <Button className="w-full">View & Calculate Cost</Button>
        </Link>
      </CardContent>
    </Card>
  )
}

