/**
 * Database schema (Drizzle ORM, PostgreSQL).
 *
 * Tag-like fields (style tags, colors, sizes in stock) are Postgres text arrays
 * with GIN indexes, so a stacked filter such as "baggy AND niche AND graphic"
 * is a single indexed `@>` (array contains) check.
 *
 * Vocabularies (categories, tags, colors…) live in @fitroom/shared and are
 * stored as plain text, so adding a new tag never needs a migration.
 */
import { sql } from 'drizzle-orm';
import {
  boolean,
  customType,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import type { Avatar, ItemAttributes, PieceStyling } from '@fitroom/shared';

/** Raw bytes (used for encrypted avatar data). */
const bytea = customType<{ data: Buffer }>({ dataType: () => 'bytea' });

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
};

// ---------------------------------------------------------------------------
// Users (single local user until Phase 4 adds sign-up/login)
// ---------------------------------------------------------------------------

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').unique(),
  passwordHash: text('password_hash'),
  ...timestamps,
});

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------

export const brands = pgTable('brands', {
  id: text('id').primaryKey(), // slug
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  country: text('country').notNull(),
  foundedYear: integer('founded_year').notNull(),
  tier: text('tier').notNull(),
  priceTier: text('price_tier').notNull(),
  styleTags: text('style_tags').array().notNull().default(sql`'{}'::text[]`),
  website: text('website').notNull(),
  ...timestamps,
});

/** Label/group metadata for style tags, synced from @fitroom/shared on seed. */
export const styleTags = pgTable('style_tags', {
  slug: text('slug').primaryKey(),
  label: text('label').notNull(),
  groupName: text('group_name').notNull(),
});

export const items = pgTable(
  'items',
  {
    id: text('id').primaryKey(),
    brandId: text('brand_id')
      .notNull()
      .references(() => brands.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    category: text('category').notNull(),
    subcategory: text('subcategory').notNull(),
    description: text('description').notNull().default(''),
    priceCents: integer('price_cents').notNull(),
    currency: text('currency').notNull().default('USD'),
    fitType: text('fit_type').notNull(),
    sizeSystem: text('size_system').notNull(),
    styleTags: text('style_tags').array().notNull().default(sql`'{}'::text[]`),
    occasionTags: text('occasion_tags').array().notNull().default(sql`'{}'::text[]`),
    seasonTags: text('season_tags').array().notNull().default(sql`'{}'::text[]`),
    materials: text('materials').array().notNull().default(sql`'{}'::text[]`),
    buyUrl: text('buy_url').notNull(),
    modelUrl: text('model_url'),
    templateKey: text('template_key').notNull(),
    popularity: integer('popularity').notNull().default(0),
    releaseDate: date('release_date').notNull(),
    attributes: jsonb('attributes').$type<ItemAttributes>().notNull().default({}),
    /** Denormalized from variants for fast filtering. */
    colorFamilies: text('color_families').array().notNull().default(sql`'{}'::text[]`),
    /** Denormalized: every size in stock in at least one variant. */
    sizesInStock: text('sizes_in_stock').array().notNull().default(sql`'{}'::text[]`),
    /** Where the item came from: "seed" or an importer feed name. */
    source: text('source').notNull().default('seed'),
    /** Kept (not deleted) when a feed drops an item, so saved fits don't break. */
    discontinued: boolean('discontinued').notNull().default(false),
    ...timestamps,
  },
  (t) => [
    index('items_brand_idx').on(t.brandId),
    index('items_category_idx').on(t.category, t.subcategory),
    index('items_price_idx').on(t.priceCents),
    index('items_popularity_idx').on(t.popularity),
    index('items_release_idx').on(t.releaseDate),
    index('items_style_tags_gin').using('gin', t.styleTags),
    index('items_occasion_tags_gin').using('gin', t.occasionTags),
    index('items_color_families_gin').using('gin', t.colorFamilies),
    index('items_sizes_in_stock_gin').using('gin', t.sizesInStock),
  ],
);

export const itemVariants = pgTable(
  'item_variants',
  {
    id: text('id').primaryKey(),
    itemId: text('item_id')
      .notNull()
      .references(() => items.id, { onDelete: 'cascade' }),
    position: integer('position').notNull().default(0),
    colorName: text('color_name').notNull(),
    colorHex: text('color_hex').notNull(),
    accentHex: text('accent_hex'),
    colorFamily: text('color_family').notNull(),
    images: text('images').array().notNull().default(sql`'{}'::text[]`),
    /** [{ size, inStock }] */
    sizes: jsonb('sizes').$type<{ size: string; inStock: boolean }[]>().notNull(),
  },
  (t) => [index('variants_item_idx').on(t.itemId)],
);

// ---------------------------------------------------------------------------
// Fits
// ---------------------------------------------------------------------------

export const fits = pgTable(
  'fits',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    ...timestamps,
  },
  (t) => [index('fits_user_idx').on(t.userId)],
);

export const fitPieces = pgTable(
  'fit_pieces',
  {
    id: serial('id').primaryKey(),
    fitId: uuid('fit_id')
      .notNull()
      .references(() => fits.id, { onDelete: 'cascade' }),
    position: integer('position').notNull().default(0),
    itemId: text('item_id')
      .notNull()
      .references(() => items.id, { onDelete: 'cascade' }),
    variantId: text('variant_id')
      .notNull()
      .references(() => itemVariants.id, { onDelete: 'cascade' }),
    slot: text('slot').notNull(),
    size: text('size').notNull(),
    /** Null = use the item's own fit type. */
    fitStyle: text('fit_style'),
    styling: jsonb('styling').$type<PieceStyling>().notNull().default({}),
  },
  (t) => [index('fit_pieces_fit_idx').on(t.fitId)],
);

// ---------------------------------------------------------------------------
// Avatar
// ---------------------------------------------------------------------------

/**
 * One avatar per user. `data` holds measurements, slider values and appearance
 * (no photos). Raw photos are never stored: they are processed on the device.
 * An optional face texture is stored AES-GCM encrypted (Phase 5).
 */
export const avatars = pgTable('avatars', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  data: jsonb('data').$type<Avatar>().notNull(),
  faceTextureEnc: bytea('face_texture_enc'),
  faceTextureIv: bytea('face_texture_iv'),
  ...timestamps,
});
