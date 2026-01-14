import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default async function AgentsPage() {
  const supabase = await createClient()
  
  const { data: agents } = await supabase
    .from('agents')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">AI Agents</h1>
          <p className="text-gray-500 mt-2">Manage your autonomous engineering agents</p>
        </div>
        <Link href="/agents/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Deploy New Agent
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents?.map((agent) => (
          <Card key={agent.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle>{agent.name}</CardTitle>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  agent.status === 'working' ? 'bg-green-100 text-green-800' :
                  agent.status === 'paused' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {agent.status}
                </span>
              </div>
              <CardDescription>{agent.role}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">{agent.goal}</p>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" size="sm">Logs</Button>
                <Button variant="outline" size="sm">Settings</Button>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {(!agents || agents.length === 0) && (
          <div className="col-span-full text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">No agents deployed</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by deploying your first AI agent.</p>
          </div>
        )}
      </div>
    </div>
  )
}
