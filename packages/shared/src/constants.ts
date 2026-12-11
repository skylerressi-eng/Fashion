/**
 * Domain vocabulary shared by every package (catalog, avatar, API, web).
 *
 * Everything here is plain data so it can be used from the browser, from Node
 * and from tests. To add a new style tag, category, color family, etc., add it
 * here; the database stores these as plain strings, so no migration is needed
 * for new values.
 */

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const CATEGORIES = [
  'tshirt',
  'shirt',
  'hoodie',
  'sweater',
  'outerwear',
  'jeans',
  'pants',
  'shorts',
  'shoes',
  'hat',
  'jewelry',
  'watch',
  'belt',
  'sunglasses',
  'bag',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  tshirt: 'T-Shirts',
  shirt: 'Shirts',
  hoodie: 'Hoodies',
  sweater: 'Sweaters',
  outerwear: 'Jackets & Outerwear',
  jeans: 'Jeans',
  pants: 'Pants',
  shorts: 'Shorts',
  shoes: 'Shoes',
  hat: 'Hats',
  jewelry: 'Chains & Jewelry',
  watch: 'Watches',
  belt: 'Belts',
  sunglasses: 'Sunglasses',
  bag: 'Bags & Backpacks',
};

/**
 * Subcategories refine a category. For shoes this is the silhouette, which also
 * selects the 3D template mesh. For other categories it is the garment cut.
 */
export const SUBCATEGORIES: Record<Category, readonly string[]> = {
  tshirt: ['crew-tee', 'pocket-tee', 'longsleeve-tee', 'boxy-tee', 'tank'],
  shirt: ['button-up', 'flannel', 'overshirt', 'camp-collar', 'polo', 'rugby'],
  hoodie: ['pullover-hoodie', 'zip-hoodie', 'crewneck-sweatshirt'],
  sweater: ['crewneck-knit', 'cardigan', 'quarter-zip', 'turtleneck', 'mohair-knit'],
  outerwear: [
    'denim-jacket',
    'bomber',
    'puffer',
    'shell-jacket',
    'varsity',
    'leather-jacket',
    'chore-coat',
    'overcoat',
    'fleece',
  ],
  jeans: ['straight-jeans', 'slim-jeans', 'baggy-jeans', 'carpenter-jeans', 'flare-jeans'],
  pants: ['chinos', 'cargo-pants', 'trousers', 'sweatpants', 'track-pants', 'work-pants'],
  shorts: ['jorts', 'cargo-shorts', 'sweat-shorts', 'chino-shorts', 'mesh-shorts'],
  shoes: [
    'low-top',
    'mid-top',
    'high-top',
    'runner',
    'skate',
    'basketball',
    'chunky',
    'boot',
    'loafer',
    'derby',
    'clog',
    'slide',
  ],
  hat: ['baseball-cap', 'fitted-cap', 'beanie', 'bucket-hat', 'trucker-hat', 'five-panel'],
  jewelry: ['chain', 'pendant', 'ring', 'bracelet', 'earring'],
  watch: ['field-watch', 'dive-watch', 'digital-watch', 'dress-watch', 'chronograph'],
  belt: ['leather-belt', 'web-belt', 'western-belt', 'chain-belt'],
  sunglasses: ['round', 'rectangle', 'shield', 'aviator', 'wayfarer', 'oval'],
  bag: ['backpack', 'tote', 'crossbody', 'sling', 'duffel', 'messenger'],
};

/** Human-readable shoe silhouette labels (used in item names and filters). */
export const SHOE_SILHOUETTE_LABELS: Record<string, string> = {
  'low-top': 'Low',
  'mid-top': 'Mid',
  'high-top': 'High',
  runner: 'Runner',
  skate: 'Skate',
  basketball: 'Hoop',
  chunky: 'Chunky',
  boot: 'Boot',
  loafer: 'Loafer',
  derby: 'Derby',
  clog: 'Clog',
  slide: 'Slide',
};

export const SHOE_SOLES = ['gum', 'vulcanized', 'cupsole', 'chunky-foam', 'lug', 'leather', 'eva'] as const;
export type ShoeSole = (typeof SHOE_SOLES)[number];

export const SHOE_SIZING_NOTES = ['runs-small', 'true-to-size', 'runs-large'] as const;
export type ShoeSizingNote = (typeof SHOE_SIZING_NOTES)[number];

export const SHOE_WIDTHS = ['narrow', 'regular', 'wide'] as const;
export type ShoeWidth = (typeof SHOE_WIDTHS)[number];

// ---------------------------------------------------------------------------
// Layering: where each category sits on the avatar in the fit builder
// ---------------------------------------------------------------------------

/**
 * Slots in a fit, in render order from the body outward. The fit builder puts
 * at most one item in each slot except the multi-slots (neck, wrist, ring).
 */
export const FIT_SLOTS = [
  'base', // tee, tank, longsleeve
  'mid', // hoodie, sweater, shirt worn over a tee
  'outer', // jacket / coat
  'bottom',
  'shoes',
  'hat',
  'eyewear',
  'neck', // chains, pendants (multiple)
  'wrist', // watch, bracelets (multiple)
  'hand', // rings (multiple)
  'ear',
  'belt',
  'bag',
] as const;
export type FitSlot = (typeof FIT_SLOTS)[number];

/** Slots that can hold more than one item (e.g. stacked chains). */
export const MULTI_SLOTS: readonly FitSlot[] = ['neck', 'wrist', 'hand'];
export const MAX_ITEMS_PER_MULTI_SLOT = 3;

/**
 * Default slot for each category. Shirts default to `mid` (worn open over a
 * tee) but the fit builder lets the user move them to `base`.
 */
export const CATEGORY_DEFAULT_SLOT: Record<Category, FitSlot> = {
  tshirt: 'base',
  shirt: 'mid',
  hoodie: 'mid',
  sweater: 'mid',
  outerwear: 'outer',
  jeans: 'bottom',
  pants: 'bottom',
  shorts: 'bottom',
  shoes: 'shoes',
  hat: 'hat',
  jewelry: 'neck',
  watch: 'wrist',
  belt: 'belt',
  sunglasses: 'eyewear',
  bag: 'bag',
};

/** Jewelry subcategories go to different body slots. */
export const JEWELRY_SLOT: Record<string, FitSlot> = {
  chain: 'neck',
  pendant: 'neck',
  bracelet: 'wrist',
  ring: 'hand',
  earring: 'ear',
};

// ---------------------------------------------------------------------------
// Fit / size
// ---------------------------------------------------------------------------

/** How an item is cut. Also the per-piece "fit style" override in the builder. */
export const FIT_TYPES = ['fitted', 'regular', 'relaxed', 'oversized', 'baggy'] as const;
export type FitType = (typeof FIT_TYPES)[number];

/** Size systems an item can use. Determines which size strings are valid. */
export const SIZE_SYSTEMS = ['alpha', 'waist', 'us-shoe', 'one-size', 'hat', 'chain-length'] as const;
export type SizeSystem = (typeof SIZE_SYSTEMS)[number];

export const ALPHA_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;
export const WAIST_SIZES = ['28', '29', '30', '31', '32', '33', '34', '36', '38', '40'] as const;
export const US_SHOE_SIZES = [
  '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12', '13', '14',
] as const;
export const HAT_SIZES = ['S/M', 'M/L', 'L/XL'] as const;
export const CHAIN_LENGTHS = ['16in', '18in', '20in', '22in', '24in'] as const;
export const ONE_SIZE = ['OS'] as const;

export const SIZES_BY_SYSTEM: Record<SizeSystem, readonly string[]> = {
  alpha: ALPHA_SIZES,
  waist: WAIST_SIZES,
  'us-shoe': US_SHOE_SIZES,
  'one-size': ONE_SIZE,
  hat: HAT_SIZES,
  'chain-length': CHAIN_LENGTHS,
};

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------

/**
 * Style tags. `group` is only for organizing the filter UI; filtering treats
 * every tag the same (all selected tags must match).
 * Add new tags here — the seed step syncs them into the `style_tags` table.
 */
export const STYLE_TAGS = [
  { slug: 'baggy', label: 'Baggy', group: 'fit' },
  { slug: 'oversized', label: 'Oversized', group: 'fit' },
  { slug: 'slim', label: 'Slim', group: 'fit' },
  { slug: 'popular', label: 'Popular', group: 'reach' },
  { slug: 'niche', label: 'Niche / Underground', group: 'reach' },
  { slug: 'hype', label: 'Hype / Grail', group: 'reach' },
  { slug: 'blank', label: 'Blank (no graphics)', group: 'design' },
  { slug: 'graphic', label: 'Graphic / Cool design', group: 'design' },
  { slug: 'flashy', label: 'Flashy', group: 'design' },
  { slug: 'minimal', label: 'Minimal', group: 'design' },
  { slug: 'streetwear', label: 'Streetwear', group: 'vibe' },
  { slug: 'vintage', label: 'Vintage', group: 'vibe' },
  { slug: 'retro', label: 'Retro', group: 'vibe' },
  { slug: 'skate', label: 'Skate', group: 'vibe' },
  { slug: 'workwear', label: 'Workwear', group: 'vibe' },
  { slug: 'gorpcore', label: 'Gorpcore / Technical', group: 'vibe' },
  { slug: 'techwear', label: 'Techwear', group: 'vibe' },
  { slug: 'preppy', label: 'Preppy', group: 'vibe' },
  { slug: 'y2k', label: 'Y2K', group: 'vibe' },
  { slug: 'performance', label: 'Performance', group: 'vibe' },
  { slug: 'beater', label: 'Beater (everyday)', group: 'vibe' },
] as const;
export type StyleTagSlug = (typeof STYLE_TAGS)[number]['slug'];
export const STYLE_TAG_SLUGS = STYLE_TAGS.map((t) => t.slug) as StyleTagSlug[];

export const OCCASION_TAGS = ['everyday', 'going-out', 'work', 'gym'] as const;
export type OccasionTag = (typeof OCCASION_TAGS)[number];

export const SEASON_TAGS = ['summer', 'winter', 'layering'] as const;
export type SeasonTag = (typeof SEASON_TAGS)[number];

// ---------------------------------------------------------------------------
// Colors
// ---------------------------------------------------------------------------

/**
 * Color families used for filtering and (later) color matching in the fit
 * generator. Every variant has an exact hex plus one family.
 */
export const COLOR_FAMILIES = [
  { slug: 'black', label: 'Black', hex: '#111111', neutral: true },
  { slug: 'white', label: 'White', hex: '#f5f5f2', neutral: true },
  { slug: 'grey', label: 'Grey', hex: '#8a8d91', neutral: true },
  { slug: 'cream', label: 'Cream', hex: '#eee4cf', neutral: true },
  { slug: 'tan', label: 'Tan / Khaki', hex: '#c3a47a', neutral: true },
  { slug: 'brown', label: 'Brown', hex: '#6b4a32', neutral: true },
  { slug: 'navy', label: 'Navy', hex: '#1f2a44', neutral: true },
  { slug: 'blue', label: 'Blue', hex: '#3f6fb5', neutral: false },
  { slug: 'denim', label: 'Denim', hex: '#4d6a8f', neutral: true },
  { slug: 'olive', label: 'Olive', hex: '#5d6136', neutral: true },
  { slug: 'green', label: 'Green', hex: '#2f7d4f', neutral: false },
  { slug: 'red', label: 'Red', hex: '#b8312f', neutral: false },
  { slug: 'burgundy', label: 'Burgundy', hex: '#6d1f2e', neutral: false },
  { slug: 'orange', label: 'Orange', hex: '#e0702a', neutral: false },
  { slug: 'yellow', label: 'Yellow', hex: '#e6c229', neutral: false },
  { slug: 'pink', label: 'Pink', hex: '#e39bb4', neutral: false },
  { slug: 'purple', label: 'Purple', hex: '#6a4c93', neutral: false },
  { slug: 'silver', label: 'Silver', hex: '#c0c4c8', neutral: true },
  { slug: 'gold', label: 'Gold', hex: '#c9a74a', neutral: false },
  { slug: 'multi', label: 'Multicolor', hex: '#999999', neutral: false },
] as const;
export type ColorFamily = (typeof COLOR_FAMILIES)[number]['slug'];
export const COLOR_FAMILY_SLUGS = COLOR_FAMILIES.map((c) => c.slug) as ColorFamily[];

// ---------------------------------------------------------------------------
// Brands
// ---------------------------------------------------------------------------

export const BRAND_TIERS = ['popular', 'established', 'niche'] as const;
export type BrandTier = (typeof BRAND_TIERS)[number];

export const PRICE_TIERS = ['budget', 'mid', 'premium', 'luxury'] as const;
export type PriceTier = (typeof PRICE_TIERS)[number];

export const CURRENCY = 'USD';
