/**
 * Writes validated brands and items into the database with upserts.
 * Used by the seed script now and by the catalog importer in Phase 7.
 * Re-running with the same IDs updates rows in place (saved fits stay valid).
 */
import { sql as rawSql } from 'drizzle-orm';
import { STYLE_TAGS, type Brand, type Item } from '@fitroom/shared';
import type { Db } from './client.js';
import { brands, itemVariants, items, styleTags } from './schema.js';

const BATCH = 500;

function chunks<T>(rows: T[], size = BATCH): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
}

/** `excluded.<col>` for every column, so ON CONFLICT updates everything. */
function excludedSet(columns: string[]) {
  return Object.fromEntries(columns.map((c) => [c, rawSql.raw(`excluded.${c}`)]));
}

/** Map a shared `Item` to an `items` row, computing the denormalized filter columns. */
export function itemToRow(item: Item, source: string) {
  const colorFamilies = [...new Set(item.variants.map((v) => v.colorFamily))];
  const sizesInStock = [
    ...new Set(item.variants.flatMap((v) => v.sizes.filter((s) => s.inStock).map((s) => s.size))),
  ];
  return {
    id: item.id,
    brandId: item.brandId,
    name: item.name,
    category: item.category,
    subcategory: item.subcategory,
    description: item.description,
    priceCents: item.priceCents,
    currency: item.currency,
    fitType: item.fitType,
    sizeSystem: item.sizeSystem,
    styleTags: item.styleTags,
    occasionTags: item.occasionTags,
    seasonTags: item.seasonTags,
    materials: item.materials,
    buyUrl: item.buyUrl,
    modelUrl: item.modelUrl,
    templateKey: item.templateKey,
    popularity: item.popularity,
    releaseDate: item.releaseDate,
    attributes: item.attributes,
    colorFamilies,
    sizesInStock,
    source,
    discontinued: false,
    updatedAt: new Date(),
  };
}

export async function syncStyleTags(db: Db): Promise<void> {
  await db
    .insert(styleTags)
    .values(STYLE_TAGS.map((t) => ({ slug: t.slug, label: t.label, groupName: t.group })))
    .onConflictDoUpdate({
      target: styleTags.slug,
      set: { label: rawSql`excluded.label`, groupName: rawSql`excluded.group_name` },
    });
}

export async function upsertBrands(db: Db, rows: Brand[]): Promise<void> {
  for (const batch of chunks(rows)) {
    await db
      .insert(brands)
      .values(batch.map((b) => ({ ...b, updatedAt: new Date() })))
      .onConflictDoUpdate({
        target: brands.id,
        set: excludedSet([
          'name', 'description', 'country', 'founded_year', 'tier', 'price_tier', 'style_tags', 'website', 'updated_at',
        ]),
      });
  }
}

export async function upsertItems(db: Db, rows: Item[], source: string): Promise<void> {
  const itemColumns = [
    'brand_id', 'name', 'category', 'subcategory', 'description', 'price_cents', 'currency', 'fit_type',
    'size_system', 'style_tags', 'occasion_tags', 'season_tags', 'materials', 'buy_url', 'model_url',
    'template_key', 'popularity', 'release_date', 'attributes', 'color_families', 'sizes_in_stock',
    'source', 'discontinued', 'updated_at',
  ];
  const variantColumns = ['item_id', 'position', 'color_name', 'color_hex', 'accent_hex', 'color_family', 'images', 'sizes'];

  // Smaller batches for items: they have many columns (Postgres caps bind params at 65535).
  for (const batch of chunks(rows, 400)) {
    await db.transaction(async (tx) => {
      await tx
        .insert(items)
        .values(batch.map((i) => itemToRow(i, source)))
        .onConflictDoUpdate({ target: items.id, set: excludedSet(itemColumns) });

      const variantRows = batch.flatMap((item) =>
        item.variants.map((v, position) => ({
          id: v.id,
          itemId: item.id,
          position,
          colorName: v.colorName,
          colorHex: v.colorHex,
          accentHex: v.accentHex,
          colorFamily: v.colorFamily,
          images: v.images,
          sizes: v.sizes,
        })),
      );
      for (const vBatch of chunks(variantRows)) {
        await tx
          .insert(itemVariants)
          .values(vBatch)
          .onConflictDoUpdate({ target: itemVariants.id, set: excludedSet(variantColumns) });
      }
    });
  }
}
