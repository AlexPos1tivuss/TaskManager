import { useGetTaskStats, useGetRecentTasks, useGetUpcomingTasks, getGetTaskStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TaskCard } from "@/components/task-card";
import { CheckCircle2, Clock, AlertCircle, ListTodo, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading: isStatsLoading } = useGetTaskStats({
    query: { queryKey: getGetTaskStatsQueryKey() }
  });
  
  const { data: recentTasks, isLoading: isRecentLoading } = useGetRecentTasks();
  const { data: upcomingTasks, isLoading: isUpcomingLoading } = useGetUpcomingTasks();

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Дашборд</h1>
        <p className="text-muted-foreground mt-1">Обзор вашей активности и задач.</p>
      </div>

      {isStatsLoading || !stats ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-blue-500 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Всего задач</CardTitle>
              <ListTodo className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Выполнено</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.done}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0}% от всех
              </p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-orange-500 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">В процессе</CardTitle>
              <Loader2 className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.inProgress}</div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-red-500 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Просрочено</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">{stats.overdue}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">Недавно обновленные</h2>
          </div>
          {isRecentLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
            </div>
          ) : !recentTasks?.length ? (
            <Card className="border-dashed bg-muted/30">
              <CardContent className="p-8 text-center text-muted-foreground">
                Нет недавних задач
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {recentTasks.map(task => <TaskCard key={task.id} task={task} />)}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-500" />
            <h2 className="text-xl font-semibold">Ближайшие дедлайны</h2>
          </div>
          {isUpcomingLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
            </div>
          ) : !upcomingTasks?.length ? (
            <Card className="border-dashed bg-muted/30">
              <CardContent className="p-8 text-center text-muted-foreground">
                Нет задач с близким дедлайном
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {upcomingTasks.map(task => <TaskCard key={task.id} task={task} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
