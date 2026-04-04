import { Task, TaskStatus, TaskPriority } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Clock } from "lucide-react";
import { format, isPast } from "date-fns";
import { ru } from "date-fns/locale";
import { Link } from "wouter";

interface TaskCardProps {
  task: Task;
}

const statusMap: Record<TaskStatus, { label: string; color: string }> = {
  todo: { label: "К выполнению", color: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300" },
  in_progress: { label: "В процессе", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  done: { label: "Готово", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
};

const priorityMap: Record<TaskPriority, { label: string; color: string }> = {
  low: { label: "Низкий", color: "text-slate-500 border-slate-200" },
  medium: { label: "Средний", color: "text-orange-500 border-orange-200" },
  high: { label: "Высокий", color: "text-red-500 border-red-200" },
};

export function TaskCard({ task }: TaskCardProps) {
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== "done";

  return (
    <Link href={`/tasks/${task.id}`}>
      <Card className={`cursor-pointer transition-all hover:shadow-md hover-elevate ${task.status === "done" ? "opacity-75" : ""}`}>
        <CardHeader className="p-4 pb-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-semibold line-clamp-2 ${task.status === "done" ? "line-through text-muted-foreground" : ""}`}>
              {task.title}
            </h3>
            <Badge variant="outline" className={`${statusMap[task.status].color} border-none whitespace-nowrap`}>
              {statusMap[task.status].label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0 pb-2">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {task.description || "Нет описания"}
          </p>
        </CardContent>
        <CardFooter className="p-4 pt-2 flex items-center justify-between text-xs">
          <Badge variant="outline" className={priorityMap[task.priority].color}>
            {priorityMap[task.priority].label}
          </Badge>
          
          {task.dueDate && (
            <div className={`flex items-center gap-1 ${isOverdue ? "text-destructive font-medium" : "text-muted-foreground"}`}>
              {isOverdue ? <Clock className="w-3 h-3" /> : <CalendarIcon className="w-3 h-3" />}
              <span>{format(new Date(task.dueDate), "d MMM yyyy", { locale: ru })}</span>
            </div>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
}
