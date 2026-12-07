import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('REST API shell', () => {
  it('reports process health without requiring a database connection', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ success: true, data: { status: 'ok' } });
  });

  it('validates registration before attempting database access', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({ email: 'not-an-email' });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errors.length).toBeGreaterThan(0);
  });

  it('rejects unknown sign-in account types before attempting database access', async () => {
    const response = await request(app).post('/api/v1/auth/login').send({
      email: 'user@example.com',
      password: 'password',
      portal: 'company'
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it('validates placement cell access requests before attempting database access', async () => {
    const response = await request(app).post('/api/v1/placement-requests').send({
      name: 'Placement Officer',
      email: 'officer@example.edu'
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errors.length).toBeGreaterThan(0);
  });

  it('returns an anonymous session instead of an auth error when signed out', async () => {
    const response = await request(app).get('/api/v1/auth/me');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ success: true, data: { user: null } });
  });

  it('returns a consistent not-found response', async () => {
    const response = await request(app).get('/api/v1/no-such-route');
    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ success: false });
  });
});
