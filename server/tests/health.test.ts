import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

describe('Health API', () => {
  const app = createApp();

  it('GET /api/v1/health returns 200 and standard success payload', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('HabitFlow API is healthy');
    expect(res.body.data).toMatchObject({
      status: 'ok',
      service: 'habitflow-api',
    });
    expect(res.body.meta).toBeNull();
  });

  it('GET /api/v1/unknown-route returns 404 with standard error payload', async () => {
    const res = await request(app).get('/api/v1/unknown-route');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.meta).toBeNull();
  });
});
