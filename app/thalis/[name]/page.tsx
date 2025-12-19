import { createClient } from '@/lib/supabase/server'
import { ThaliCostCalculator } from '@/components/ThaliCostCalculator'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { notFound } from 'next/navigation'

export default async function ThaliDetailPage({
  params,
}: {
  params: Promise<{ name: string }>
}) {
  const { name } = await params
  const decodedName = decodeURIComponent(name)

  const supabase = await createClient()

  // Verify thali exists
  const { data: thalis } = await supabase
    .from('thalis')
    .select('name')
    .eq('name', decodedName)
    .limit(1)

  if (!thalis || thalis.length === 0) {
    notFound()
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2">{decodedName}</h1>
          <p className="text-muted-foreground">
            Calculate the cost for this thali
          </p>
        </div>
        <Link href="/thalis">
          <Button variant="outline">Back to Thalis</Button>
        </Link>
      </div>

      <ThaliCostCalculator thaliName={decodedName} />
    </div>
  )
}

