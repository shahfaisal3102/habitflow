import swaggerJsdoc from 'swagger-jsdoc';
import { env } from '../config/env';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'HabitFlow API',
      version: '1.0.0',
      description:
        'Production-grade REST API for HabitFlow – Advanced Habit Tracker SaaS. Includes JWT authentication, habit management, check-ins, streak engine, analytics, goals, and reminders.',
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}/api/v1`,
        description: 'Local Development Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        StandardResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Operation completed successfully' },
            data: { type: 'object', nullable: true },
            meta: { type: 'object', nullable: true },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Validation failed' },
            data: { type: 'object', nullable: true },
            meta: { type: 'object', nullable: true },
          },
        },
      },
    },
    tags: [
      { name: 'Health', description: 'Service health and readiness checks' },
      { name: 'Auth', description: 'Authentication and session management' },
      { name: 'Habits', description: 'Habit CRUD and management' },
      { name: 'Check-ins', description: 'Habit completion and progress tracking' },
      { name: 'Dashboard', description: 'Dashboard summaries and widgets' },
      { name: 'Analytics', description: 'Performance analytics and insights' },
      { name: 'Calendar', description: 'Monthly and yearly activity calendars' },
      { name: 'Goals', description: 'Personal goals and milestones' },
      { name: 'Reminders', description: 'Habit reminder scheduling' },
      { name: 'Notifications', description: 'In-app notification center' },
    ],
  },
  apis: ['./src/modules/**/*.ts', './src/docs/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
