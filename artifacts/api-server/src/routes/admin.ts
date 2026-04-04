import { Router, type IRouter } from "express";
import { db, usersTable, tasksTable } from "@workspace/db";
import { eq, and, ilike, or, sql } from "drizzle-orm";
import {
  AdminDeleteUserParams,
  AdminUpdateUserRoleParams,
  AdminUpdateUserRoleBody,
  AdminListTasksQueryParams,
} from "@workspace/api-zod";
import { authMiddleware, adminMiddleware, type AuthenticatedRequest } from "../lib/auth";

const router: IRouter = Router();

// All admin routes require auth + admin role
router.use("/admin", authMiddleware, adminMiddleware);

router.get("/admin/users", async (_req, res): Promise<void> => {
  const users = await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      isAdmin: usersTable.isAdmin,
      createdAt: usersTable.createdAt,
      taskCount: sql<number>`count(${tasksTable.id})::int`,
    })
    .from(usersTable)
    .leftJoin(tasksTable, eq(usersTable.id, tasksTable.userId))
    .groupBy(usersTable.id)
    .orderBy(usersTable.createdAt);

  res.json(users);
});

router.delete("/admin/users/:id", async (req, res): Promise<void> => {
  const params = AdminDeleteUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const selfId = (req as AuthenticatedRequest).userId;
  if (params.data.id === selfId) {
    res.status(400).json({ error: "Нельзя удалить собственный аккаунт" });
    return;
  }

  const [user] = await db.delete(usersTable).where(eq(usersTable.id, params.data.id)).returning();
  if (!user) {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/admin/users/:id/role", async (req, res): Promise<void> => {
  const params = AdminUpdateUserRoleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = AdminUpdateUserRoleBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const selfId = (req as AuthenticatedRequest).userId;
  if (params.data.id === selfId) {
    res.status(400).json({ error: "Нельзя изменить собственную роль" });
    return;
  }

  const [user] = await db
    .update(usersTable)
    .set({ isAdmin: body.data.isAdmin })
    .where(eq(usersTable.id, params.data.id))
    .returning();

  if (!user) {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }

  // Get task count for the updated user
  const [taskCountResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(tasksTable)
    .where(eq(tasksTable.userId, user.id));

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    isAdmin: user.isAdmin,
    taskCount: taskCountResult?.count ?? 0,
    createdAt: user.createdAt,
  });
});

router.get("/admin/tasks", async (req, res): Promise<void> => {
  const params = AdminListTasksQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { search, userId } = params.data;

  const conditions = [];
  if (userId) conditions.push(eq(tasksTable.userId, userId));
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      or(
        ilike(tasksTable.title, term),
        ilike(tasksTable.description, term)
      )!
    );
  }

  const tasks = await db
    .select({
      id: tasksTable.id,
      userId: tasksTable.userId,
      userName: usersTable.name,
      userEmail: usersTable.email,
      title: tasksTable.title,
      description: tasksTable.description,
      status: tasksTable.status,
      priority: tasksTable.priority,
      dueDate: tasksTable.dueDate,
      createdAt: tasksTable.createdAt,
      updatedAt: tasksTable.updatedAt,
    })
    .from(tasksTable)
    .leftJoin(usersTable, eq(tasksTable.userId, usersTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(sql`${tasksTable.createdAt} desc`);

  res.json(tasks);
});

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [stats] = await db
    .select({
      totalUsers: sql<number>`(select count(*) from users)::int`,
      totalTasks: sql<number>`count(*)::int`,
      tasksDone: sql<number>`count(*) filter (where ${tasksTable.status} = 'done')::int`,
      tasksOverdue: sql<number>`count(*) filter (where ${tasksTable.dueDate} < ${now} and ${tasksTable.status} != 'done')::int`,
      tasksInProgress: sql<number>`count(*) filter (where ${tasksTable.status} = 'in_progress')::int`,
    })
    .from(tasksTable);

  const [newUsers] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(usersTable)
    .where(sql`created_at >= ${weekAgo}`);

  res.json({
    totalUsers: stats?.totalUsers ?? 0,
    totalTasks: stats?.totalTasks ?? 0,
    tasksDone: stats?.tasksDone ?? 0,
    tasksOverdue: stats?.tasksOverdue ?? 0,
    tasksInProgress: stats?.tasksInProgress ?? 0,
    newUsersThisWeek: newUsers?.count ?? 0,
  });
});

export default router;
