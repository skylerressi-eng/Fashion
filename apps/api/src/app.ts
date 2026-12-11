/**
 * Builds the Fastify app. Kept separate from server.ts so tests can create an
 * app instance without opening a port.
 */
import Fastify from 'fastify';
import cors from '@fastify/cors';
import type { Db } from './db/client.js';
import { catalogRoutes } from './routes/catalog.js';
import { placeholderRoutes } from './routes/placeholder.js';

export async function buildApp(db: Db, opts: { logger?: boolean } = {}) {
  const app = Fastify({ logger: opts.logger ?? false });
  // The web app (Phase 2) runs on a different port in development.
  await app.register(cors, { origin: true });

  app.get('/api/health', async () => ({ ok: true }));
  await app.register(catalogRoutes, { db });
  await app.register(placeholderRoutes);
  return app;
}
