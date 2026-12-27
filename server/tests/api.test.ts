import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { authRepository } from '../src/modules/auth/auth.repository';
import { signAccessToken } from '../src/utils/jwt';

describe('HabitFlow API Security, Validation & Auth Integration', () => {
  const app = createApp();

  it('rejects protected routes without Bearer token with 401', async () => {
    const res = await request(app).get('/api/v1/habits');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects invalid registration payload with 400 validation errors', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'not-an-email',
      password: 'weak',
      fullName: '',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Validation failed');
  });

  it('registers a new user and never exposes passwordHash', async () => {
    vi.spyOn(authRepository, 'findUserByEmail').mockResolvedValue(null);
    vi.spyOn(authRepository, 'createUser').mockResolvedValue({
      id: '11111111-1111-4111-8111-111111111111',
      email: 'alex@habitflow.app',
      passwordHash: '$2a$12$hiddenhash',
      fullName: 'Alex Rivera',
      avatarUrl: null,
      role: 'USER',
      isActive: true,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
      deletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      settings: {
        id: '22222222-2222-4222-8222-222222222222',
        userId: '11111111-1111-4111-8111-111111111111',
        theme: 'DARK',
        timezone: 'UTC',
        emailNotifications: true,
        inAppNotifications: true,
        weeklySummaryEnabled: true,
        weekStartsOn: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    vi.spyOn(authRepository, 'saveRefreshToken').mockResolvedValue({} as never);

    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'alex@habitflow.app',
      password: 'StrongPassword1',
      fullName: 'Alex Rivera',
      timezone: 'UTC',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.refreshToken).toBeTruthy();
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.user.email).toBe('alex@habitflow.app');
  });

  it('validates habit creation payload when authenticated', async () => {
    const token = signAccessToken({
      sub: '11111111-1111-4111-8111-111111111111',
      email: 'alex@habitflow.app',
      role: 'USER',
    });

    const res = await request(app)
      .post('/api/v1/habits')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: '',
        type: 'INVALID_TYPE',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('serves Swagger UI at /api-docs/', async () => {
    const res = await request(app).get('/api-docs/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Swagger UI');
  });
});
