-- HabitFlow Initial PostgreSQL Schema Migration
-- Matches server/prisma/schema.prisma (14 normalized tables)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');
CREATE TYPE "ThemeMode" AS ENUM ('DARK', 'LIGHT', 'SYSTEM');
CREATE TYPE "HabitType" AS ENUM ('BOOLEAN', 'NUMERIC', 'DURATION');
CREATE TYPE "HabitFrequency" AS ENUM ('DAILY', 'WEEKLY', 'CUSTOM');
CREATE TYPE "HabitStatus" AS ENUM ('ACTIVE', 'ARCHIVED', 'PAUSED');
CREATE TYPE "GoalStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'PAUSED', 'CANCELLED');
CREATE TYPE "NotificationType" AS ENUM ('REMINDER', 'ACHIEVEMENT', 'STREAK', 'SYSTEM');

CREATE TABLE "users" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "email" VARCHAR(255) NOT NULL,
  "password_hash" VARCHAR(255) NOT NULL,
  "full_name" VARCHAR(120) NOT NULL,
  "avatar_url" VARCHAR(500),
  "role" "UserRole" NOT NULL DEFAULT 'USER',
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "reset_token_hash" VARCHAR(255),
  "reset_token_expires_at" TIMESTAMP(3),
  "deleted_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE INDEX "users_email_idx" ON "users"("email");

CREATE TABLE "refresh_tokens" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "token_hash" VARCHAR(255) NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "revoked_at" TIMESTAMP(3),
  "replaced_by" UUID,
  "user_agent" VARCHAR(255),
  "ip_address" VARCHAR(64),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens"("user_id");
CREATE INDEX "refresh_tokens_expires_at_idx" ON "refresh_tokens"("expires_at");

CREATE TABLE "user_settings" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "theme" "ThemeMode" NOT NULL DEFAULT 'DARK',
  "timezone" VARCHAR(64) NOT NULL DEFAULT 'UTC',
  "email_notifications" BOOLEAN NOT NULL DEFAULT true,
  "in_app_notifications" BOOLEAN NOT NULL DEFAULT true,
  "weekly_summary_enabled" BOOLEAN NOT NULL DEFAULT true,
  "week_starts_on" INTEGER NOT NULL DEFAULT 1,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "user_settings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "user_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "user_settings_user_id_key" ON "user_settings"("user_id");

CREATE TABLE "habit_categories" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID,
  "name" VARCHAR(80) NOT NULL,
  "color" VARCHAR(20) NOT NULL DEFAULT '#818CF8',
  "icon" VARCHAR(50) NOT NULL DEFAULT 'sparkles',
  "is_default" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "habit_categories_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "habit_categories_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "habit_categories_user_id_name_key" ON "habit_categories"("user_id", "name");
CREATE INDEX "habit_categories_user_id_idx" ON "habit_categories"("user_id");

CREATE TABLE "habits" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "category_id" UUID,
  "name" VARCHAR(140) NOT NULL,
  "description" TEXT,
  "type" "HabitType" NOT NULL DEFAULT 'BOOLEAN',
  "icon" VARCHAR(50) NOT NULL DEFAULT 'check',
  "color" VARCHAR(20) NOT NULL DEFAULT '#818CF8',
  "frequency" "HabitFrequency" NOT NULL DEFAULT 'DAILY',
  "target_value" DOUBLE PRECISION NOT NULL DEFAULT 1,
  "unit" VARCHAR(40) NOT NULL DEFAULT 'times',
  "start_date" DATE NOT NULL,
  "end_date" DATE,
  "status" "HabitStatus" NOT NULL DEFAULT 'ACTIVE',
  "archived_at" TIMESTAMP(3),
  "deleted_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "habits_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "habits_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "habits_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "habit_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "habits_user_id_status_idx" ON "habits"("user_id", "status");
CREATE INDEX "habits_category_id_idx" ON "habits"("category_id");

CREATE TABLE "habit_schedules" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "habit_id" UUID NOT NULL,
  "days_of_week" INTEGER[] NOT NULL DEFAULT ARRAY[0,1,2,3,4,5,6],
  "times_per_day" INTEGER NOT NULL DEFAULT 1,
  "time_of_day" VARCHAR(10),
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "habit_schedules_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "habit_schedules_habit_id_fkey" FOREIGN KEY ("habit_id") REFERENCES "habits"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "habit_schedules_habit_id_idx" ON "habit_schedules"("habit_id");

CREATE TABLE "habit_entries" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "habit_id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "scheduled_date" DATE NOT NULL,
  "completed" BOOLEAN NOT NULL DEFAULT false,
  "value" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "notes" TEXT,
  "mood" SMALLINT,
  "energy" SMALLINT,
  "checked_in_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "habit_entries_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "habit_entries_habit_id_fkey" FOREIGN KEY ("habit_id") REFERENCES "habits"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "habit_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "habit_entries_habit_id_scheduled_date_key" ON "habit_entries"("habit_id", "scheduled_date");
CREATE INDEX "habit_entries_user_id_scheduled_date_idx" ON "habit_entries"("user_id", "scheduled_date");
CREATE INDEX "habit_entries_habit_id_completed_idx" ON "habit_entries"("habit_id", "completed");

CREATE TABLE "habit_streaks" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "habit_id" UUID NOT NULL,
  "current_streak" INTEGER NOT NULL DEFAULT 0,
  "longest_streak" INTEGER NOT NULL DEFAULT 0,
  "last_completed_date" DATE,
  "daily_consistency" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "weekly_consistency" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "recovery_credits_used" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "habit_streaks_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "habit_streaks_habit_id_fkey" FOREIGN KEY ("habit_id") REFERENCES "habits"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "habit_streaks_habit_id_key" ON "habit_streaks"("habit_id");

CREATE TABLE "goals" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "title" VARCHAR(140) NOT NULL,
  "description" TEXT,
  "target_days" INTEGER NOT NULL DEFAULT 30,
  "start_date" DATE NOT NULL,
  "end_date" DATE,
  "status" "GoalStatus" NOT NULL DEFAULT 'ACTIVE',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "goals_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "goals_user_id_status_idx" ON "goals"("user_id", "status");

CREATE TABLE "goal_habits" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "goal_id" UUID NOT NULL,
  "habit_id" UUID NOT NULL,
  "weight" DOUBLE PRECISION NOT NULL DEFAULT 1,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "goal_habits_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "goal_habits_goal_id_fkey" FOREIGN KEY ("goal_id") REFERENCES "goals"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "goal_habits_habit_id_fkey" FOREIGN KEY ("habit_id") REFERENCES "habits"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "goal_habits_goal_id_habit_id_key" ON "goal_habits"("goal_id", "habit_id");

CREATE TABLE "achievements" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "code" VARCHAR(64) NOT NULL,
  "name" VARCHAR(100) NOT NULL,
  "description" TEXT NOT NULL,
  "icon" VARCHAR(50) NOT NULL DEFAULT 'trophy',
  "badge_color" VARCHAR(20) NOT NULL DEFAULT '#818CF8',
  "target_value" INTEGER NOT NULL DEFAULT 1,
  "category" VARCHAR(40) NOT NULL DEFAULT 'STREAK',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "achievements_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "achievements_code_key" ON "achievements"("code");

CREATE TABLE "user_achievements" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "achievement_id" UUID NOT NULL,
  "progress" INTEGER NOT NULL DEFAULT 0,
  "unlocked_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "user_achievements_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "user_achievements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "user_achievements_achievement_id_fkey" FOREIGN KEY ("achievement_id") REFERENCES "achievements"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "user_achievements_user_id_achievement_id_key" ON "user_achievements"("user_id", "achievement_id");
CREATE INDEX "user_achievements_user_id_idx" ON "user_achievements"("user_id");

CREATE TABLE "reminders" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "habit_id" UUID NOT NULL,
  "title" VARCHAR(140) NOT NULL,
  "message" TEXT,
  "reminder_time" VARCHAR(5) NOT NULL,
  "days_of_week" INTEGER[] NOT NULL DEFAULT ARRAY[0,1,2,3,4,5,6],
  "timezone" VARCHAR(64) NOT NULL DEFAULT 'UTC',
  "is_enabled" BOOLEAN NOT NULL DEFAULT true,
  "last_triggered_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "reminders_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "reminders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "reminders_habit_id_fkey" FOREIGN KEY ("habit_id") REFERENCES "habits"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "reminders_user_id_is_enabled_idx" ON "reminders"("user_id", "is_enabled");
CREATE INDEX "reminders_habit_id_idx" ON "reminders"("habit_id");

CREATE TABLE "notifications" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "type" "NotificationType" NOT NULL DEFAULT 'SYSTEM',
  "title" VARCHAR(140) NOT NULL,
  "message" TEXT NOT NULL,
  "is_read" BOOLEAN NOT NULL DEFAULT false,
  "read_at" TIMESTAMP(3),
  "metadata" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "notifications_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "notifications_user_id_is_read_idx" ON "notifications"("user_id", "is_read");
CREATE INDEX "notifications_created_at_idx" ON "notifications"("created_at");
