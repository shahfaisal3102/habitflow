import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { swaggerSpec } from './docs/swagger';
import { apiRateLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware';
import healthRoutes from './modules/health/health.routes';
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import categoriesRoutes from './modules/categories/categories.routes';
import habitsRoutes from './modules/habits/habits.routes';
import checkinsRoutes from './modules/checkins/checkins.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import calendarRoutes from './modules/calendar/calendar.routes';
import analyticsRoutes from './modules/analytics/analytics.routes';
import goalsRoutes from './modules/goals/goals.routes';
import achievementsRoutes from './modules/achievements/achievements.routes';
import remindersRoutes from './modules/reminders/reminders.routes';
import notificationsRoutes from './modules/notifications/notifications.routes';

export const createApp = (): Application => {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  if (env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));
  app.use('/api/v1', apiRateLimiter);

  app.use('/api/v1/health', healthRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', usersRoutes);
  app.use('/api/v1/categories', categoriesRoutes);
  app.use('/api/v1/habits', habitsRoutes);
  app.use('/api/v1', checkinsRoutes);
  app.use('/api/v1/dashboard', dashboardRoutes);
  app.use('/api/v1/calendar', calendarRoutes);
  app.use('/api/v1/analytics', analyticsRoutes);
  app.use('/api/v1/goals', goalsRoutes);
  app.use('/api/v1/achievements', achievementsRoutes);
  app.use('/api/v1/reminders', remindersRoutes);
  app.use('/api/v1/notifications', notificationsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
