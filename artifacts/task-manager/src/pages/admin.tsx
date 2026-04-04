import { useState } from "react";
import {
  useAdminListUsers,
  useAdminDeleteUser,
  useAdminUpdateUserRole,
  useAdminListTasks,
  useAdminGetStats,
  getAdminListUsersQueryKey,
  getAdminGetStatsQueryKey,
  getAdminListTasksQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Users,
  ListTodo,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Shield,
  ShieldOff,
  Trash2,
  Search,
  TrendingUp,
  UserPlus,
} from "lucide-react";

function statusLabel(status: string) {
  switch (status) {
    case "todo": return "К выполнению";
    case "in_progress": return "В процессе";
    case "done": return "Готово";
    default: return status;
  }
}

function statusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "done": return "default";
    case "in_progress": return "secondary";
    default: return "outline";
  }
}

function priorityLabel(p: string) {
  switch (p) {
    case "high": return "Высокий";
    case "medium": return "Средний";
    case "low": return "Низкий";
    default: return p;
  }
}

function priorityVariant(p: string): "default" | "secondary" | "destructive" | "outline" {
  switch (p) {
    case "high": return "destructive";
    case "medium": return "secondary";
    default: return "outline";
  }
}

export default function Admin() {
  const [taskSearch, setTaskSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const queryClient = useQueryClient();

  const { data: stats, isLoading: isStatsLoading } = useAdminGetStats({
    query: { queryKey: getAdminGetStatsQueryKey() },
  });

  const { data: users, isLoading: isUsersLoading } = useAdminListUsers({
    query: { queryKey: getAdminListUsersQueryKey() },
  });

  const taskParams = debouncedSearch ? { search: debouncedSearch } : {};
  const { data: tasks, isLoading: isTasksLoading } = useAdminListTasks(taskParams, {
    query: { queryKey: getAdminListTasksQueryKey(taskParams) },
  });

  const deleteUser = useAdminDeleteUser({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListUsersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getAdminGetStatsQueryKey() });
        toast.success("Пользователь удален");
      },
      onError: (err: unknown) => {
        const msg = (err as { data?: { error?: string } })?.data?.error ?? "Ошибка удаления";
        toast.error(msg);
      },
    },
  });

  const updateRole = useAdminUpdateUserRole({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListUsersQueryKey() });
        toast.success("Роль обновлена");
      },
      onError: () => toast.error("Ошибка обновления роли"),
    },
  });

  const handleSearch = (val: string) => {
    setTaskSearch(val);
    clearTimeout((window as unknown as Record<string, ReturnType<typeof setTimeout>>)._searchTimer);
    (window as unknown as Record<string, ReturnType<typeof setTimeout>>)._searchTimer = setTimeout(() => {
      setDebouncedSearch(val);
    }, 400);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Панель администратора</h1>
        <p className="text-muted-foreground mt-1">Управление пользователями и задачами системы.</p>
      </div>

      {isStatsLoading ? (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : stats && (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-3">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-sm text-muted-foreground">Пользователей</CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalUsers}</div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-violet-500">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-sm text-muted-foreground">Всего задач</CardTitle>
              <ListTodo className="h-4 w-4 text-violet-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalTasks}</div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-sm text-muted-foreground">Выполнено</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.tasksDone}</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalTasks > 0 ? Math.round((stats.tasksDone / stats.totalTasks) * 100) : 0}%
              </p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-orange-500">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-sm text-muted-foreground">В процессе</CardTitle>
              <Loader2 className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.tasksInProgress}</div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-sm text-muted-foreground">Просрочено</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-500">{stats.tasksOverdue}</div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-teal-500">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-sm text-muted-foreground">Новых за неделю</CardTitle>
              <UserPlus className="h-4 w-4 text-teal-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-teal-600">{stats.newUsersThisWeek}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Пользователи</TabsTrigger>
          <TabsTrigger value="tasks">Все задачи</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          {isUsersLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}
            </div>
          ) : (
            <div className="rounded-xl border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3 font-medium text-muted-foreground">Пользователь</th>
                    <th className="text-left p-3 font-medium text-muted-foreground hidden sm:table-cell">Email</th>
                    <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Задачи</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Роль</th>
                    <th className="text-right p-3 font-medium text-muted-foreground">Действия</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users?.map(user => (
                    <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-3 font-medium">{user.name}</td>
                      <td className="p-3 text-muted-foreground hidden sm:table-cell">{user.email}</td>
                      <td className="p-3 text-muted-foreground hidden md:table-cell">{user.taskCount}</td>
                      <td className="p-3">
                        {user.isAdmin ? (
                          <Badge variant="default" className="gap-1 bg-violet-600">
                            <Shield className="w-3 h-3" /> Админ
                          </Badge>
                        ) : (
                          <Badge variant="outline">Пользователь</Badge>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs"
                            disabled={updateRole.isPending}
                            onClick={() =>
                              updateRole.mutate({ id: user.id, data: { isAdmin: !user.isAdmin } })
                            }
                            title={user.isAdmin ? "Снять права администратора" : "Назначить администратором"}
                          >
                            {user.isAdmin ? (
                              <ShieldOff className="w-3.5 h-3.5 text-muted-foreground" />
                            ) : (
                              <Shield className="w-3.5 h-3.5 text-violet-500" />
                            )}
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-destructive hover:text-destructive">
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Удалить пользователя?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Пользователь <strong>{user.name}</strong> и все его задачи будут удалены. Это действие необратимо.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Отмена</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive hover:bg-destructive/90"
                                  onClick={() => deleteUser.mutate({ id: user.id })}
                                >
                                  Удалить
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="tasks" className="mt-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Поиск задач по тексту..."
              className="pl-9"
              value={taskSearch}
              onChange={e => handleSearch(e.target.value)}
            />
          </div>

          {isTasksLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-14 rounded-xl" />)}
            </div>
          ) : (
            <div className="rounded-xl border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3 font-medium text-muted-foreground">Задача</th>
                    <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Пользователь</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Статус</th>
                    <th className="text-left p-3 font-medium text-muted-foreground hidden sm:table-cell">Приоритет</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {tasks?.map(task => (
                    <tr key={task.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-3">
                        <div className="font-medium">{task.title}</div>
                        {task.description && (
                          <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{task.description}</div>
                        )}
                      </td>
                      <td className="p-3 text-muted-foreground hidden md:table-cell">
                        <div className="text-xs">{task.userName}</div>
                        <div className="text-xs text-muted-foreground/70">{task.userEmail}</div>
                      </td>
                      <td className="p-3">
                        <Badge variant={statusVariant(task.status)} className="text-xs">
                          {statusLabel(task.status)}
                        </Badge>
                      </td>
                      <td className="p-3 hidden sm:table-cell">
                        <Badge variant={priorityVariant(task.priority)} className="text-xs">
                          {priorityLabel(task.priority)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {tasks?.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                  {debouncedSearch ? "По вашему запросу ничего не найдено" : "Задач пока нет"}
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
