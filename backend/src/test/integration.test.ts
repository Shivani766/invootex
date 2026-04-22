import { describe, expect, it } from 'vitest';

import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

function setTestEnv(overrides: Record<string, string> = {}) {
  process.env.NODE_ENV = 'test';
  process.env.PORT = '5001';
  process.env.MONGODB_URI = overrides.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/invootex_test';
  process.env.JWT_ACCESS_SECRET = overrides.JWT_ACCESS_SECRET ?? 'a'.repeat(64);
  process.env.JWT_REFRESH_SECRET = overrides.JWT_REFRESH_SECRET ?? 'b'.repeat(64);
  process.env.JWT_ACCESS_EXPIRES_IN = '15m';
  process.env.JWT_REFRESH_EXPIRES_IN = '7d';
  process.env.CLIENT_URL = 'http://localhost:3000';
  process.env.CORS_ORIGINS = 'http://localhost:3000';
  process.env.COOKIE_DOMAIN = '';
  process.env.SENTRY_DSN = '';
}

describe('Invootex API (integration)', async () => {
  const mongo = await MongoMemoryServer.create();
  setTestEnv({ MONGODB_URI: mongo.getUri() });

  const { connectDb, disconnectDb } = await import('../config/db');
  const { seedTemplatesIfEmpty } = await import('../modules/templates/template.service');
  const { createApp } = await import('../app');

  await connectDb();
  await seedTemplatesIfEmpty();
  const app = createApp();

  it('registers, logs in, refreshes, and creates invoice', async () => {
    const agent = request.agent(app);

    const reg = await agent.post('/api/v1/auth/register').send({
      name: 'Test',
      email: 'test@example.com',
      password: 'password123',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.success).toBe(true);
    expect(reg.body.data.accessToken).toBeTypeOf('string');

    const login = await agent.post('/api/v1/auth/login').send({
      email: 'test@example.com',
      password: 'password123',
    });
    expect(login.status).toBe(200);
    const accessToken = login.body.data.accessToken as string;

    const me = await agent.get('/api/v1/users/me').set('Authorization', `Bearer ${accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe('test@example.com');

    const refresh = await agent.post('/api/v1/auth/refresh');
    expect(refresh.status).toBe(200);
    expect(refresh.body.data.accessToken).toBeTypeOf('string');

    const createInvoice = await agent
      .post('/api/v1/invoices')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        from: { name: 'Me' },
        to: { name: 'Client' },
        lineItems: [{ description: 'Work', qty: 2, unitPrice: 50 }],
        currency: 'USD',
        taxPercent: 0,
        discount: { kind: 'flat', value: 0 },
      });
    expect(createInvoice.status).toBe(201);
    expect(createInvoice.body.data.invoiceNumber).toMatch(/^INV-\d{4}-\d{3}$/);
    expect(createInvoice.body.data.totals.grandTotal).toBe(100);

    const list = await agent.get('/api/v1/invoices?page=1&limit=20').set('Authorization', `Bearer ${accessToken}`);
    expect(list.status).toBe(200);
    expect(list.body.pagination.total).toBeGreaterThanOrEqual(1);
  });

  it('soft deletes to trash, restores, and permanently deletes', async () => {
    const agent = request.agent(app);

    await agent.post('/api/v1/auth/register').send({
      name: 'T2',
      email: 't2@example.com',
      password: 'password123',
    });
    const login = await agent.post('/api/v1/auth/login').send({
      email: 't2@example.com',
      password: 'password123',
    });
    const accessToken = login.body.data.accessToken as string;

    const created = await agent
      .post('/api/v1/invoices')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        from: { name: 'Me' },
        to: { name: 'Client' },
        lineItems: [{ description: 'Work', qty: 1, unitPrice: 10 }],
        currency: 'USD',
      });
    const invoiceId = created.body.data._id as string;

    const del = await agent.delete(`/api/v1/invoices/${invoiceId}`).set('Authorization', `Bearer ${accessToken}`);
    expect(del.status).toBe(200);
    expect(del.body.data.isDeleted).toBe(true);

    const trash = await agent.get('/api/v1/trash').set('Authorization', `Bearer ${accessToken}`);
    expect(trash.status).toBe(200);
    expect(trash.body.data.length).toBeGreaterThanOrEqual(1);

    const restore = await agent.post(`/api/v1/trash/${invoiceId}/restore`).set('Authorization', `Bearer ${accessToken}`);
    expect(restore.status).toBe(200);
    expect(restore.body.data.isDeleted).toBe(false);

    const delAgain = await agent.delete(`/api/v1/invoices/${invoiceId}`).set('Authorization', `Bearer ${accessToken}`);
    expect(delAgain.status).toBe(200);

    const perm = await agent
      .delete(`/api/v1/trash/${invoiceId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ confirmText: 'DELETE' });
    expect(perm.status).toBe(200);
  });

  it('enforces free-plan monthly invoice limit (5/month)', async () => {
    const agent = request.agent(app);

    await agent.post('/api/v1/auth/register').send({
      name: 'Limit',
      email: 'limit@example.com',
      password: 'password123',
    });
    const login = await agent.post('/api/v1/auth/login').send({
      email: 'limit@example.com',
      password: 'password123',
    });
    const accessToken = login.body.data.accessToken as string;

    for (let i = 0; i < 5; i++) {
      const r = await agent
        .post('/api/v1/invoices')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ from: { name: 'Me' }, to: { name: 'C' }, lineItems: [{ description: 'X', qty: 1, unitPrice: 1 }] });
      expect(r.status).toBe(201);
    }

    const sixth = await agent
      .post('/api/v1/invoices')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ from: { name: 'Me' }, to: { name: 'C' }, lineItems: [{ description: 'X', qty: 1, unitPrice: 1 }] });
    expect(sixth.status).toBe(403);
  });

  it('cleans up', async () => {
    await disconnectDb();
    await mongo.stop();
    expect(true).toBe(true);
  });
});

