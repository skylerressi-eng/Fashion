/**
 * API smoke tests. They need a migrated + seeded database (DATABASE_URL);
 * they are skipped automatically when no database is reachable.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.js';
import { db, sql } from '../src/db/client.js';

let app: FastifyInstance;
let dbAvailable = true;
try {
  await sql`select 1 from items limit 1`;
} catch {
  dbAvailable = false;
}

describe.skipIf(!dbAvailable)('API', () => {
  beforeAll(async () => {
    app = await buildApp(db);
  });
  afterAll(async () => {
    await app?.close();
    await sql.end();
  });

  it('GET /api/health', async () => {
    const res = await app.inject('/api/health');
    expect(res.json()).toEqual({ ok: true });
  });

  it('GET /api/items pages through the catalog', async () => {
    const res = await app.inject('/api/items?limit=5');
    const body = res.json();
    expect(res.statusCode).toBe(200);
    expect(body.items).toHaveLength(5);
    expect(body.total).toBeGreaterThanOrEqual(3000);
    expect(body.items[0].variants.length).toBeGreaterThan(0);
  });

  it('GET /api/items filters by category', async () => {
    const body = (await app.inject('/api/items?category=shoes&limit=50')).json();
    expect(body.items.every((i: { category: string }) => i.category === 'shoes')).toBe(true);
  });

  it('GET /api/items rejects bad params', async () => {
    expect((await app.inject('/api/items?category=spaceships')).statusCode).toBe(400);
  });

  it('GET /api/items/:id returns one item and 404s otherwise', async () => {
    const first = (await app.inject('/api/items?limit=1')).json().items[0];
    const res = await app.inject(`/api/items/${first.id}`);
    expect(res.json().item.id).toBe(first.id);
    expect((await app.inject('/api/items/nope')).statusCode).toBe(404);
  });

  it('GET /api/meta and /api/brands', async () => {
    const meta = (await app.inject('/api/meta')).json();
    expect(meta.styleTags.length).toBeGreaterThan(10);
    const brands = (await app.inject('/api/brands')).json().brands;
    expect(brands).toHaveLength(200);
  });

  it('serves placeholder images', async () => {
    const res = await app.inject('/placeholder/shoes/high-top/111111.svg?accent=b5864f');
    expect(res.headers['content-type']).toContain('image/svg+xml');
    expect(res.body).toContain('#b5864f');
  });
});
