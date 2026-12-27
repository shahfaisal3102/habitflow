import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './database/prisma';
import { startReminderScheduler, stopReminderScheduler } from './modules/reminders/reminders.scheduler';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`🚀 HabitFlow API running on http://localhost:${env.PORT}`);
  console.log(`📚 Swagger UI available at http://localhost:${env.PORT}/api-docs`);
  startReminderScheduler();
});

const shutdown = async (signal: string) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  stopReminderScheduler();
  await prisma.$disconnect();
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
