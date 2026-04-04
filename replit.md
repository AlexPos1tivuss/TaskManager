# Task Manager

## Overview

Full-stack task management web application built with React + Vite frontend and Express + PostgreSQL backend. Users can register, login, create/edit/delete tasks, filter and sort them, and view statistics.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite, Tailwind CSS, Wouter (routing), TanStack React Query, Sonner (toasts), next-themes
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: JWT (bcryptjs for password hashing, jsonwebtoken)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Architecture

- `lib/api-spec/openapi.yaml` — Single source of truth for API contracts
- `lib/api-client-react` — Generated React Query hooks (from codegen)
- `lib/api-zod` — Generated Zod schemas for server validation (from codegen)
- `lib/db` — Drizzle ORM schema and client
- `artifacts/api-server` — Express API server
- `artifacts/task-manager` — React + Vite frontend

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Schema

- `users` — id, name, email, password_hash, created_at, updated_at
- `tasks` — id, user_id, title, description, status (todo|in_progress|done), priority (low|medium|high), due_date, created_at, updated_at

## Auth Flow

- JWT tokens stored in `localStorage` under key `task_manager_token`
- `setAuthTokenGetter` from `@workspace/api-client-react` injects token into all API requests
- Token issued on register/login, cleared on logout

## API Endpoints

- `POST /api/auth/register` — register user, returns JWT
- `POST /api/auth/login` — login, returns JWT
- `GET /api/auth/me` — get current user
- `GET /api/tasks` — list tasks (filter by status/priority, sort)
- `POST /api/tasks` — create task
- `GET /api/tasks/:id` — get task
- `PATCH /api/tasks/:id` — update task
- `DELETE /api/tasks/:id` — delete task
- `GET /api/tasks/stats/summary` — task statistics
- `GET /api/tasks/recent` — recently updated tasks
- `GET /api/tasks/upcoming` — tasks due in next 7 days

## UI Language

All UI text is in Russian.
