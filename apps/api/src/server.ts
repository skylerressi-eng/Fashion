/**
 * API entry point. Run with `pnpm dev` from the repo root.
 */
import { buildApp } from './app.js';
import { db } from './db/client.js';

const port = Number(process.env.API_PORT ?? 4000);
const app = await buildApp(db, { logger: true });

try {
  await app.listen({ port, host: '0.0.0.0' });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
