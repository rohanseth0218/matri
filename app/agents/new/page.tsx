'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from '@/lib/supabase/client'

export default function NewAgentPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  
  async function handleSubmit(formData: FormData) {
    setLoading(true)
    const supabase = createClient()
    
    const data = {
      name: formData.get('name') as string,
      role: formData.get('role') as string,
      goal: formData.get('goal') as string,
      status: 'idle'
    }

    const { error } = await supabase.from('agents').insert(data)

    if (error) {
      alert('Error creating agent')
      console.error(error)
    } else {
      router.push('/agents')
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="container mx-auto py-8 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Deploy New Agent</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Agent Name</Label>
              <Input id="name" name="name" placeholder="e.g. Frontend Specialist" required />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select name="role" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="engineer">Software Engineer</SelectItem>
                  <SelectItem value="pm">Product Manager</SelectItem>
                  <SelectItem value="qa">QA Engineer</SelectItem>
                  <SelectItem value="designer">UI/UX Designer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="goal">Primary Goal</Label>
              <Textarea 
                id="goal" 
                name="goal" 
                placeholder="Describe what this agent should focus on..." 
                required 
              />
            </div>

            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Deploying...' : 'Deploy Agent'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
