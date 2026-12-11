/**
 * Shared database connection. Import `db` anywhere in the API.
 */
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js';

export const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgres://fitroom:fitroom@localhost:5432/fitroom';

/** Low-level postgres.js client (close it in scripts with `sql.end()`). */
export const sql = postgres(DATABASE_URL, { max: 10, onnotice: () => {} });

export const db = drizzle(sql, { schema });
export type Db = typeof db;
export { schema };
