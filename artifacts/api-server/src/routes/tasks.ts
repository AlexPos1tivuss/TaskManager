import { Router, type IRouter } from "express";
import { db, tasksTable } from "@workspace/db";
import { eq, and, desc, asc, ilike, or, sql } from "drizzle-orm";
import {
  ListTasksQueryParams,
  CreateTaskBody,
  GetTaskParams,
  UpdateTaskParams,
  UpdateTaskBody,
  DeleteTaskParams,
} from "@workspace/api-zod";
import { authMiddleware, type AuthenticatedRequest } from "../lib/auth";

const router: IRouter = Router();

function getUserId(req: Parameters<Parameters<IRouter["get"]>[1]>[0]): number {
  return (req as AuthenticatedRequest).userId;
}

router.get("/tasks/stats/summary", authMiddleware, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const now = new Date();

  const [stats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      todo: sql<number>`count(*) filter (where status = 'todo')::int`,
      inProgress: sql<number>`count(*) filter (where status = 'in_progress')::int`,
      done: sql<number>`count(*) filter (where status = 'done')::int`,
      overdue: sql<number>`count(*) filter (where due_date < ${now} and status != 'done')::int`,
      highPriority: sql<number>`count(*) filter (where priority = 'high' and status != 'done')::int`,
    })
    .from(tasksTable)
    .where(eq(tasksTable.userId, userId));

  res.json(stats);
});

router.get("/tasks/recent", authMiddleware, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const tasks = await db
    .select()
    .from(tasksTable)
    .where(eq(tasksTable.userId, userId))
    .orderBy(desc(tasksTable.updatedAt))
    .limit(5);
  res.json(tasks);
});

router.get("/tasks/upcoming", authMiddleware, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(
      and(
        eq(tasksTable.userId, userId),
        sql`due_date >= ${now}`,
        sql`due_date <= ${in7Days}`,
        sql`status != 'done'`
      )
    )
    .orderBy(asc(tasksTable.dueDate))
    .limit(10);
  res.json(tasks);
});

router.get("/tasks", authMiddleware, async (req, res): Promise<void> => {
  const userId = getUserId(req);

  const params = ListTasksQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { status, priority, sortBy = "createdAt", sortOrder = "desc", search } = params.data;

  const conditions = [eq(tasksTable.userId, userId)];
  if (status) conditions.push(eq(tasksTable.status, status));
  if (priority) conditions.push(eq(tasksTable.priority, priority));

  // Server-side full-text search across title and description
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      or(
        ilike(tasksTable.title, term),
        ilike(tasksTable.description, term)
      )!
    );
  }

  const orderCol = (() => {
    switch (sortBy) {
      case "dueDate": return tasksTable.dueDate;
      case "priority": return tasksTable.priority;
      case "title": return tasksTable.title;
      default: return tasksTable.createdAt;
    }
  })();

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(and(...conditions))
    .orderBy(sortOrder === "asc" ? asc(orderCol) : desc(orderCol));

  res.json(tasks);
});

router.post("/tasks", authMiddleware, async (req, res): Promise<void> => {
  const userId = getUserId(req);

  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { title, description, status, priority, dueDate } = parsed.data;

  const [task] = await db
    .insert(tasksTable)
    .values({
      userId,
      title,
      description: description ?? null,
      status: status ?? "todo",
      priority: priority ?? "medium",
      dueDate: dueDate ? new Date(dueDate) : null,
    })
    .returning();

  res.status(201).json(task);
});

router.get("/tasks/:id", authMiddleware, async (req, res): Promise<void> => {
  const userId = getUserId(req);

  const params = GetTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db
    .select()
    .from(tasksTable)
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, userId)));

  if (!task) {
    res.status(404).json({ error: "Задача не найдена" });
    return;
  }

  res.json(task);
});

router.patch("/tasks/:id", authMiddleware, async (req, res): Promise<void> => {
  const userId = getUserId(req);

  const params = UpdateTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.description !== undefined) updates.description = parsed.data.description;
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.priority !== undefined) updates.priority = parsed.data.priority;
  if (parsed.data.dueDate !== undefined) {
    updates.dueDate = parsed.data.dueDate ? new Date(parsed.data.dueDate) : null;
  }

  const [task] = await db
    .update(tasksTable)
    .set(updates)
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, userId)))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Задача не найдена" });
    return;
  }

  res.json(task);
});

router.delete("/tasks/:id", authMiddleware, async (req, res): Promise<void> => {
  const userId = getUserId(req);

  const params = DeleteTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db
    .delete(tasksTable)
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, userId)))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Задача не найдена" });
    return;
  }

  res.sendStatus(204);
});

export default router;
