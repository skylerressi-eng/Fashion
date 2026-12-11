/**
 * Catalog read endpoints (Phase 1: browse by category with paging).
 * Phase 2 extends GET /api/items with stacked filters and sorting.
 */
import type { FastifyInstance } from 'fastify';
import { and, asc, count, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  COLOR_FAMILIES,
  FIT_SLOTS,
  FIT_TYPES,
  OCCASION_TAGS,
  SEASON_TAGS,
  SHOE_SOLES,
  SIZES_BY_SYSTEM,
  SUBCATEGORIES,
} from '@fitroom/shared';
import type { Db } from '../db/client.js';
import { brands, itemVariants, items, styleTags } from '../db/schema.js';

type ItemRow = typeof items.$inferSelect;

/** Attach variants and brand name to item rows (two extra queries, no N+1). */
async function hydrateItems(db: Db, rows: ItemRow[]) {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const variants = await db
    .select()
    .from(itemVariants)
    .where(inArray(itemVariants.itemId, ids))
    .orderBy(asc(itemVariants.position));
  const brandRows = await db
    .select({ id: brands.id, name: brands.name })
    .from(brands)
    .where(inArray(brands.id, [...new Set(rows.map((r) => r.brandId))]));
  const brandName = new Map(brandRows.map((b) => [b.id, b.name]));

  return rows.map((r) => ({
    id: r.id,
    brandId: r.brandId,
    brandName: brandName.get(r.brandId) ?? r.brandId,
    name: r.name,
    category: r.category,
    subcategory: r.subcategory,
    description: r.description,
    priceCents: r.priceCents,
    currency: r.currency,
    fitType: r.fitType,
    sizeSystem: r.sizeSystem,
    styleTags: r.styleTags,
    occasionTags: r.occasionTags,
    seasonTags: r.seasonTags,
    materials: r.materials,
    buyUrl: r.buyUrl,
    modelUrl: r.modelUrl,
    templateKey: r.templateKey,
    popularity: r.popularity,
    releaseDate: r.releaseDate,
    attributes: r.attributes,
    variants: variants
      .filter((v) => v.itemId === r.id)
      .map(({ itemId: _itemId, position: _position, ...v }) => v),
  }));
}

const ListQuery = z.object({
  category: z.enum(CATEGORIES).optional(),
  brand: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(24),
  offset: z.coerce.number().int().min(0).default(0),
});

export async function catalogRoutes(app: FastifyInstance, opts: { db: Db }) {
  const { db } = opts;

  /** Vocabularies for building filter UIs. */
  app.get('/api/meta', async () => {
    const tags = await db.select().from(styleTags);
    return {
      categories: CATEGORIES.map((c) => ({ slug: c, label: CATEGORY_LABELS[c], subcategories: SUBCATEGORIES[c] })),
      styleTags: tags.map((t) => ({ slug: t.slug, label: t.label, group: t.groupName })),
      fitTypes: FIT_TYPES,
      fitSlots: FIT_SLOTS,
      occasionTags: OCCASION_TAGS,
      seasonTags: SEASON_TAGS,
      colorFamilies: COLOR_FAMILIES,
      sizes: SIZES_BY_SYSTEM,
      shoeSoles: SHOE_SOLES,
    };
  });

  app.get('/api/brands', async () => {
    const rows = await db
      .select({
        id: brands.id,
        name: brands.name,
        tier: brands.tier,
        priceTier: brands.priceTier,
        country: brands.country,
        styleTags: brands.styleTags,
        itemCount: count(items.id),
      })
      .from(brands)
      .leftJoin(items, eq(items.brandId, brands.id))
      .groupBy(brands.id)
      .orderBy(asc(brands.name));
    return { brands: rows };
  });

  app.get<{ Params: { id: string } }>('/api/brands/:id', async (req, reply) => {
    const [brand] = await db.select().from(brands).where(eq(brands.id, req.params.id));
    if (!brand) return reply.code(404).send({ error: 'brand not found' });
    return { brand };
  });

  app.get('/api/items', async (req, reply) => {
    const parsed = ListQuery.safeParse(req.query);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { category, brand, limit, offset } = parsed.data;

    const where = and(
      eq(items.discontinued, false),
      category ? eq(items.category, category) : undefined,
      brand ? eq(items.brandId, brand) : undefined,
    );
    const [rows, [{ total } = { total: 0 }]] = await Promise.all([
      db.select().from(items).where(where).orderBy(desc(items.popularity), asc(items.id)).limit(limit).offset(offset),
      db.select({ total: count() }).from(items).where(where),
    ]);
    return { items: await hydrateItems(db, rows), total, limit, offset };
  });

  app.get<{ Params: { id: string } }>('/api/items/:id', async (req, reply) => {
    const rows = await db.select().from(items).where(eq(items.id, req.params.id));
    if (rows.length === 0) return reply.code(404).send({ error: 'item not found' });
    const [item] = await hydrateItems(db, rows);
    return { item };
  });
}
