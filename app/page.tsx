import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Layout, Zap, Plus } from "lucide-react"

export default function Home() {
  return (
    <main className="container mx-auto py-12 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
          Matri Engineering Platform
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Manage your autonomous engineering agents, sprint boards, and development tasks in one place.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <Link href="/agents" className="block group">
          <Card className="h-full transition-all group-hover:shadow-lg group-hover:-translate-y-1">
            <CardHeader>
              <Users className="w-10 h-10 text-blue-500 mb-2" />
              <CardTitle>Agents Dashboard</CardTitle>
              <CardDescription>Manage and monitor your AI workforce</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside text-sm text-gray-500 space-y-1">
                <li>Deploy new agents</li>
                <li>Monitor status</li>
                <li>View performance logs</li>
              </ul>
            </CardContent>
          </Card>
        </Link>

        <Link href="/sprints" className="block group">
          <Card className="h-full transition-all group-hover:shadow-lg group-hover:-translate-y-1">
            <CardHeader>
              <Layout className="w-10 h-10 text-purple-500 mb-2" />
              <CardTitle>Sprint Board</CardTitle>
              <CardDescription>Kanban board for task management</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside text-sm text-gray-500 space-y-1">
                <li>Drag & drop tasks</li>
                <li>Assign to agents</li>
                <li>Track progress</li>
              </ul>
            </CardContent>
          </Card>
        </Link>

        <Link href="/tasks/new" className="block group">
          <Card className="h-full transition-all group-hover:shadow-lg group-hover:-translate-y-1">
            <CardHeader>
              <Zap className="w-10 h-10 text-amber-500 mb-2" />
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Rapidly create tasks and goals</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full mt-2" variant="outline">
                <Plus className="w-4 h-4 mr-2" /> Create Task
              </Button>
            </CardContent>
          </Card>
        </Link>
      </div>
    </main>
  )
}
