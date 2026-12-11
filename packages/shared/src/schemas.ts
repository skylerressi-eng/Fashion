/**
 * Zod schemas for the core data models. These are the single source of truth
 * for the shape of brands, items, fits and avatars: the API validates with
 * them, the catalog importer validates feeds with them, and TS types are
 * inferred from them.
 */
import { z } from 'zod';
import {
  BRAND_TIERS,
  CATEGORIES,
  COLOR_FAMILY_SLUGS,
  FIT_SLOTS,
  FIT_TYPES,
  OCCASION_TAGS,
  PRICE_TIERS,
  SEASON_TAGS,
  SHOE_SIZING_NOTES,
  SHOE_SOLES,
  SHOE_WIDTHS,
  SIZE_SYSTEMS,
  SIZES_BY_SYSTEM,
  SUBCATEGORIES,
  type Category,
} from './constants.js';

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'expected a #rrggbb hex color');
/** Lowercase, dash-separated identifier, e.g. "static-bloom-tee". */
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'expected a lowercase-dash slug');

// ---------------------------------------------------------------------------
// Brand
// ---------------------------------------------------------------------------

export const BrandSchema = z.object({
  id: slug,
  name: z.string().min(1),
  description: z.string(),
  country: z.string().length(2), // ISO 3166-1 alpha-2
  foundedYear: z.number().int().min(1800).max(2100),
  tier: z.enum(BRAND_TIERS),
  priceTier: z.enum(PRICE_TIERS),
  /** Style tags that describe the brand as a whole. */
  styleTags: z.array(z.string()),
  website: z.string().url(),
});
export type Brand = z.infer<typeof BrandSchema>;

// ---------------------------------------------------------------------------
// Item + variants
// ---------------------------------------------------------------------------

/** Per-size stock for a single color variant. */
export const VariantSizeSchema = z.object({
  size: z.string().min(1),
  inStock: z.boolean(),
});

/** A color variant (a "colorway" for shoes). */
export const ItemVariantSchema = z.object({
  id: z.string().min(1),
  colorName: z.string().min(1),
  /** Main color of the variant, used to tint the 3D template mesh. */
  colorHex: hexColor,
  /** Optional secondary color (e.g. shoe sole, graphic print). */
  accentHex: hexColor.nullable(),
  colorFamily: z.enum(COLOR_FAMILY_SLUGS as [string, ...string[]]),
  images: z.array(z.string().min(1)).min(1),
  sizes: z.array(VariantSizeSchema).min(1),
});
export type ItemVariant = z.infer<typeof ItemVariantSchema>;

/** Extra attributes that only shoes have. */
export const ShoeAttributesSchema = z.object({
  sole: z.enum(SHOE_SOLES),
  sizingNote: z.enum(SHOE_SIZING_NOTES),
  widths: z.array(z.enum(SHOE_WIDTHS)).min(1),
  limited: z.boolean(),
});
export type ShoeAttributes = z.infer<typeof ShoeAttributesSchema>;

/** Category-specific attributes. Open-ended so new fields don't need a migration. */
export const ItemAttributesSchema = z
  .object({
    shoe: ShoeAttributesSchema.optional(),
  })
  .catchall(z.unknown());
export type ItemAttributes = z.infer<typeof ItemAttributesSchema>;

export const ItemSchema = z
  .object({
    id: z.string().min(1),
    brandId: slug,
    name: z.string().min(1),
    category: z.enum(CATEGORIES),
    /** Cut / silhouette, from SUBCATEGORIES[category]. */
    subcategory: z.string().min(1),
    description: z.string(),
    priceCents: z.number().int().nonnegative(),
    currency: z.string().length(3),
    fitType: z.enum(FIT_TYPES),
    sizeSystem: z.enum(SIZE_SYSTEMS),
    styleTags: z.array(z.string()),
    occasionTags: z.array(z.enum(OCCASION_TAGS)),
    seasonTags: z.array(z.enum(SEASON_TAGS)),
    materials: z.array(z.string()),
    buyUrl: z.string().url(),
    /** URL of a brand-supplied glTF model. Null → use the category template. */
    modelUrl: z.string().nullable(),
    /** Key of the template mesh to use, e.g. "shoes/high-top". */
    templateKey: z.string().min(1),
    /** 0–100 popularity score, used for "Popular" sorting. */
    popularity: z.number().int().min(0).max(100),
    releaseDate: z.string().date(),
    attributes: ItemAttributesSchema,
    variants: z.array(ItemVariantSchema).min(1),
  })
  .superRefine((item, ctx) => {
    // Subcategory must belong to the category.
    const subs = SUBCATEGORIES[item.category as Category];
    if (!subs.includes(item.subcategory)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['subcategory'],
        message: `"${item.subcategory}" is not a valid subcategory of ${item.category}`,
      });
    }
    // Every variant size must be valid for the item's size system.
    const validSizes = SIZES_BY_SYSTEM[item.sizeSystem];
    item.variants.forEach((v, vi) =>
      v.sizes.forEach((s, si) => {
        if (!validSizes.includes(s.size)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['variants', vi, 'sizes', si, 'size'],
            message: `size "${s.size}" is not valid for size system ${item.sizeSystem}`,
          });
        }
      }),
    );
    // Shoes must carry shoe attributes.
    if (item.category === 'shoes' && !item.attributes.shoe) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['attributes', 'shoe'],
        message: 'shoes need attributes.shoe',
      });
    }
  });
export type Item = z.infer<typeof ItemSchema>;

// ---------------------------------------------------------------------------
// Fits (saved outfits)
// ---------------------------------------------------------------------------

/** Styling toggles a piece can have in the fit builder. All optional. */
export const PieceStylingSchema = z.object({
  tucked: z.boolean().optional(),
  sleevesRolled: z.boolean().optional(),
  open: z.boolean().optional(), // jackets / shirts worn open
  hoodUp: z.boolean().optional(),
  hatBackwards: z.boolean().optional(),
  /** How pant legs meet the shoes. */
  pantsBreak: z.enum(['none', 'slight', 'stacked', 'cuffed', 'tucked-in-boot']).optional(),
  socks: z
    .object({ style: z.enum(['none', 'ankle', 'crew']), colorHex: hexColor })
    .optional(),
});
export type PieceStyling = z.infer<typeof PieceStylingSchema>;

export const FitPieceSchema = z.object({
  itemId: z.string().min(1),
  variantId: z.string().min(1),
  slot: z.enum(FIT_SLOTS),
  /** Chosen size, e.g. "L". */
  size: z.string().min(1),
  /** Per-piece fit override; null → item's own fit type. */
  fitStyle: z.enum(FIT_TYPES).nullable(),
  styling: PieceStylingSchema,
});
export type FitPiece = z.infer<typeof FitPieceSchema>;

export const FitSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  pieces: z.array(FitPieceSchema),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type Fit = z.infer<typeof FitSchema>;

// ---------------------------------------------------------------------------
// Avatar
// ---------------------------------------------------------------------------

export const UNIT_SYSTEMS = ['metric', 'imperial'] as const;

/** What the user enters in onboarding. Always stored in metric. */
export const BodyMeasurementsSchema = z.object({
  bodyType: z.enum(['slim', 'athletic', 'average', 'broad', 'heavy']),
  heightCm: z.number().min(120).max(230),
  weightKg: z.number().min(35).max(250),
  waistCm: z.number().min(50).max(180),
  inseamCm: z.number().min(55).max(110),
  usualSize: z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL']),
  shoeSizeUs: z.number().min(5).max(16).nullable(),
});
export type BodyMeasurements = z.infer<typeof BodyMeasurementsSchema>;

/**
 * Manual adjustment sliders, each -1..1 (0 = as generated). Applied on top of
 * the shape derived from measurements and (later) photos.
 */
export const BodySlidersSchema = z.object({
  shoulders: z.number().min(-1).max(1),
  chest: z.number().min(-1).max(1),
  stomach: z.number().min(-1).max(1),
  hips: z.number().min(-1).max(1),
  arms: z.number().min(-1).max(1),
  legs: z.number().min(-1).max(1),
});
export type BodySliders = z.infer<typeof BodySlidersSchema>;

export const AvatarAppearanceSchema = z.object({
  skinToneHex: hexColor,
  hairStyle: z.string(),
  hairColorHex: hexColor,
  headStyle: z.enum(['stylized', 'photo-texture']),
});
export type AvatarAppearance = z.infer<typeof AvatarAppearanceSchema>;

export const AvatarSchema = z.object({
  measurements: BodyMeasurementsSchema,
  sliders: BodySlidersSchema,
  appearance: AvatarAppearanceSchema,
  /** Proportions estimated from the full-body photo (Phase 5). */
  photoProportions: z
    .object({
      shoulderToHeight: z.number(),
      hipToHeight: z.number(),
      legToHeight: z.number(),
    })
    .nullable(),
  preferredUnits: z.enum(UNIT_SYSTEMS),
});
export type Avatar = z.infer<typeof AvatarSchema>;
