import { useState } from "react";
import { useListTasks, ListTasksStatus, ListTasksPriority, ListTasksSortBy, ListTasksSortOrder, getListTasksQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TaskCard } from "@/components/task-card";
import { Plus, Search, FilterX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";

export default function Tasks() {
  const [status, setStatus] = useState<ListTasksStatus | "all">("all");
  const [priority, setPriority] = useState<ListTasksPriority | "all">("all");
  const [sortBy, setSortBy] = useState<ListTasksSortBy>("createdAt");
  const [sortOrder, setSortOrder] = useState<ListTasksSortOrder>("desc");
  const [search, setSearch] = useState("");

  const queryParams = {
    ...(status !== "all" && { status }),
    ...(priority !== "all" && { priority }),
    sortBy,
    sortOrder,
  };

  const { data: tasks, isLoading } = useListTasks(queryParams, {
    query: { queryKey: getListTasksQueryKey(queryParams) }
  });

  const resetFilters = () => {
    setStatus("all");
    setPriority("all");
    setSortBy("createdAt");
    setSortOrder("desc");
    setSearch("");
  };

  const filteredTasks = tasks?.filter(task => 
    task.title.toLowerCase().includes(search.toLowerCase()) || 
    (task.description?.toLowerCase() || "").includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Все задачи</h1>
          <p className="text-muted-foreground mt-1">Управляйте своим списком дел.</p>
        </div>
        <Link href="/tasks/new">
          <Button className="gap-2 w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            Новая задача
          </Button>
        </Link>
      </div>

      <div className="bg-card border rounded-xl p-4 flex flex-col md:flex-row gap-4 items-end md:items-center shadow-sm">
        <div className="w-full md:w-64 space-y-1.5">
          <Label className="text-xs text-muted-foreground">Поиск</Label>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Найти задачу..." 
              className="pl-9"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="w-full md:w-40 space-y-1.5">
          <Label className="text-xs text-muted-foreground">Статус</Label>
          <Select value={status} onValueChange={(val: any) => setStatus(val)}>
            <SelectTrigger>
              <SelectValue placeholder="Статус" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все статусы</SelectItem>
              <SelectItem value="todo">К выполнению</SelectItem>
              <SelectItem value="in_progress">В процессе</SelectItem>
              <SelectItem value="done">Готово</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-full md:w-40 space-y-1.5">
          <Label className="text-xs text-muted-foreground">Приоритет</Label>
          <Select value={priority} onValueChange={(val: any) => setPriority(val)}>
            <SelectTrigger>
              <SelectValue placeholder="Приоритет" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все приоритеты</SelectItem>
              <SelectItem value="low">Низкий</SelectItem>
              <SelectItem value="medium">Средний</SelectItem>
              <SelectItem value="high">Высокий</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-full md:w-40 space-y-1.5">
          <Label className="text-xs text-muted-foreground">Сортировка</Label>
          <Select value={sortBy} onValueChange={(val: any) => setSortBy(val)}>
            <SelectTrigger>
              <SelectValue placeholder="Сортировка" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Дата создания</SelectItem>
              <SelectItem value="dueDate">Дедлайн</SelectItem>
              <SelectItem value="priority">Приоритет</SelectItem>
              <SelectItem value="title">Название</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="w-full md:w-40 space-y-1.5">
          <Label className="text-xs text-muted-foreground">Порядок</Label>
          <Select value={sortOrder} onValueChange={(val: any) => setSortOrder(val)}>
            <SelectTrigger>
              <SelectValue placeholder="Порядок" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">По убыванию</SelectItem>
              <SelectItem value="asc">По возрастанию</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button variant="ghost" size="icon" onClick={resetFilters} className="shrink-0" title="Сбросить фильтры">
          <FilterX className="w-4 h-4 text-muted-foreground" />
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : !filteredTasks?.length ? (
        <div className="text-center py-20 bg-muted/20 border-2 border-dashed rounded-xl">
          <h3 className="text-lg font-medium">Задачи не найдены</h3>
          <p className="text-muted-foreground mt-1 mb-4">Попробуйте изменить параметры фильтрации или создать новую задачу.</p>
          <Link href="/tasks/new">
            <Button>Создать задачу</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map(task => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
}
