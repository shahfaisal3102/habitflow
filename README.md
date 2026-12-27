# HabitFlow – Advanced Habit Tracker SaaS

HabitFlow is a full-stack, production-quality Habit Tracker SaaS built with React, TypeScript, Mantine UI, Node.js, Express, Prisma ORM, PostgreSQL, and Docker.

## Features Implemented (Phases 1–10)

- **Authentication & Security:** Registration, Login, Logout, Forgot/Reset Password, JWT access tokens, SHA-256 hashed refresh token rotation with reuse detection, bcrypt password hashing, Helmet, CORS, and rate limiting.
- **Database Architecture (14 Tables):** `users`, `refresh_tokens`, `user_settings`, `habit_categories`, `habits`, `habit_schedules`, `habit_entries`, `habit_streaks`, `goals`, `goal_habits`, `achievements`, `user_achievements`, `reminders`, and `notifications`.
- **Habit Management:** Yes/No, Numeric, and Duration habits with categories, custom schedules, search, filtering, sorting, pagination, archiving, and soft deletion.
- **Check-ins & Streak Engine:** Duplicate check-in prevention per `(habitId, scheduledDate)`, mood/energy/notes logging, undo support, and timezone- & schedule-aware streak calculation with 1-day recovery rules.
- **Dashboard, Calendar & Analytics:** Live summary stats, today's checklist, Recharts weekly/monthly/yearly visualizations, habit comparison, category stats, monthly calendar grid, and 365-day activity heatmap.
- **Goals, Achievements, Reminders & Notifications:** Personal goals, 7-day & 30-day challenges, achievement badges, consistency score, background `node-cron` reminder scheduler, and in-app notification center.
- **Swagger / OpenAPI Docs:** Interactive documentation at `http://localhost:5000/api-docs`.

## Quick Start

### 1. Environment Setup

```bash
cp .env.example .env
```

### 2. Run with Docker Compose

```bash
docker compose up --build
```

Then run Prisma migrations & seed inside the backend container:

```bash
docker compose exec server npx prisma migrate deploy
docker compose exec server npm run prisma:seed
```

### 3. Run Locally

```bash
# Backend
cd server
npm install
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev

# Frontend
cd client
npm install
npm run dev
```

### 4. Verification Commands

```bash
# Backend
cd server
npx prisma generate
npm run typecheck
npm test
npm run build

# Frontend
cd client
npm run typecheck
npm test
npm run build
```
