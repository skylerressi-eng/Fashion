/**
 * Applies SQL migrations from ./drizzle to the database.
 * Run with: pnpm db:migrate
 */
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { fileURLToPath } from 'node:url';
import { db, sql } from '../db/client.js';

const migrationsFolder = fileURLToPath(new URL('../../drizzle', import.meta.url));

try {
  await migrate(db, { migrationsFolder });
  console.log('✔ migrations applied');
} catch (err) {
  console.error('✘ migration failed:', err);
  process.exitCode = 1;
} finally {
  await sql.end();
}
