import { defineConfig } from 'drizzle-kit';

// Used by `pnpm db:generate` to diff src/db/schema.ts into SQL migrations.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? 'postgres://fitroom:fitroom@localhost:5432/fitroom',
  },
});
