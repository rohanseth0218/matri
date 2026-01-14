import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TaskCard } from "@/components/sprints/TaskCard"

export default async function SprintBoardPage() {
  const supabase = await createClient()
  
  // Fetch tasks with assigned agent details
  const { data: tasks } = await supabase
    .from('tasks')
    .select(`
      *,
      agents (
        name,
        role
      )
    `)
    .order('created_at', { ascending: false })

  const columns = {
    todo: tasks?.filter(t => t.status === 'todo') || [],
    in_progress: tasks?.filter(t => t.status === 'in_progress') || [],
    review: tasks?.filter(t => t.status === 'review') || [],
    done: tasks?.filter(t => t.status === 'done') || [],
  }

  return (
    <div className="container mx-auto py-8 h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Sprint Board</h1>
        <div className="flex space-x-2">
          {/* Add Sprint Controls here later */}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-4 gap-6 min-h-0 overflow-x-auto pb-4">
        {Object.entries(columns).map(([status, columnTasks]) => (
          <div key={status} className="flex flex-col bg-gray-50/50 rounded-lg border border-gray-200 h-full">
            <div className="p-4 border-b border-gray-200 bg-white/50 backdrop-blur-sm sticky top-0 rounded-t-lg z-10">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold capitalize text-gray-700">
                  {status.replace('_', ' ')}
                </h3>
                <Badge variant="secondary" className="bg-gray-100">
                  {columnTasks.length}
                </Badge>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {columnTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
              {columnTasks.length === 0 && (
                <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-md">
                  No tasks
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
