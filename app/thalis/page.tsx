import { createClient } from '@/lib/supabase/server'
import { ThaliCard } from '@/components/ThaliCard'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function ThalisPage() {
  const supabase = await createClient()

  const { data: thalis } = await supabase.from('thalis').select('name')

  const uniqueThalis = new Map<string, number>()
  thalis?.forEach((thali) => {
    const count = uniqueThalis.get(thali.name) || 0
    uniqueThalis.set(thali.name, count + 1)
  })

  const thaliList = Array.from(uniqueThalis.entries()).map(([name, count]) => ({
    name,
    recipeCount: count,
  }))

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2">Thalis</h1>
          <p className="text-muted-foreground">
            Select a thali to calculate costs
          </p>
        </div>
        <Link href="/">
          <Button variant="outline">Back to Home</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {thaliList.map((thali) => (
          <ThaliCard
            key={thali.name}
            name={thali.name}
            recipeCount={thali.recipeCount}
          />
        ))}
      </div>
    </div>
  )
}

