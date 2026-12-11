/**
 * Seeds the database with the generated sample catalog (made-up brands).
 * Safe to run repeatedly: rows are upserted by their stable ids.
 * Run with: pnpm db:seed
 */
import { generateSeedCatalog } from '@fitroom/catalog';
import { db, sql } from '../db/client.js';
import { syncStyleTags, upsertBrands, upsertItems } from '../db/catalog-writer.js';
import { ensureLocalUser } from '../db/local-user.js';

const started = Date.now();
try {
  const { brands, items } = generateSeedCatalog();
  console.log(`Generated ${brands.length} brands and ${items.length} items.`);

  await syncStyleTags(db);
  await ensureLocalUser(db);
  await upsertBrands(db, brands);
  await upsertItems(db, items, 'seed');

  const variantCount = items.reduce((n, i) => n + i.variants.length, 0);
  console.log(`✔ seeded ${brands.length} brands, ${items.length} items, ${variantCount} variants in ${Date.now() - started} ms`);
} catch (err) {
  console.error('✘ seed failed:', err);
  process.exitCode = 1;
} finally {
  await sql.end();
}
