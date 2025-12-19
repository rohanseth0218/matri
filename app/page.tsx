import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { ThaliCard } from '@/components/ThaliCard'

export default async function HomePage() {
  const supabase = await createClient()

  // Get unique thali names
  const { data: thalis } = await supabase
    .from('thalis')
    .select('name')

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
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Matri</h1>
        <p className="text-muted-foreground">
          Indian Recipe Cost Management System
        </p>
      </div>

      <div className="flex gap-4 mb-8">
        <Link href="/thalis">
          <Button>View All Thalis</Button>
        </Link>
        <Link href="/recipes">
          <Button variant="outline">Browse Recipes</Button>
        </Link>
        <Link href="/ingredients">
          <Button variant="outline">Manage Ingredients</Button>
        </Link>
      </div>

      <div className="mb-6">
        <h2 className="text-2xl font-semibold mb-4">Featured Thalis</h2>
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
    </div>
  )
}
