import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function TaskCard({ task }: { task: any }) {
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer bg-white">
      <CardHeader className="p-3 pb-0">
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-sm font-medium leading-tight">
            {task.title}
          </CardTitle>
          <Badge 
            variant={
              task.priority === 'high' ? 'destructive' : 
              task.priority === 'medium' ? 'default' : 
              'secondary'
            }
            className="text-[10px] px-1.5 py-0 h-5"
          >
            {task.priority}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-3 pt-2">
        {task.description && (
          <p className="text-xs text-gray-500 line-clamp-2 mb-3">
            {task.description}
          </p>
        )}
        
        <div className="flex justify-between items-center mt-2">
          <div className="flex items-center gap-1.5">
             {task.agents && (
              <div className="flex items-center gap-1.5" title={`Assigned to ${task.agents.name}`}>
                 <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-700">
                    {task.agents.name.substring(0, 2).toUpperCase()}
                 </div>
                 <span className="text-xs text-gray-600 truncate max-w-[80px]">
                   {task.agents.name}
                 </span>
              </div>
            )}
          </div>
          <span className="text-[10px] text-gray-400">
            {new Date(task.created_at).toLocaleDateString()}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
