import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function NewRecipePage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2">New Recipe</h1>
          <p className="text-muted-foreground">
            Create a new recipe manually
          </p>
        </div>
        <Link href="/recipes">
          <Button variant="outline">Back to Recipes</Button>
        </Link>
      </div>

      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">
              Manual recipe creation form coming soon. For now, please use the
              Upload Recipe feature.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

