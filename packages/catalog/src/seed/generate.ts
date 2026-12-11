/**
 * Seed catalog generator.
 *
 * Produces a realistic-looking but entirely fictional catalog: ~200 brands and
 * a few thousand items across every category, with sizes, stock, colorways,
 * style tags and prices. Output is deterministic for a given seed and is
 * validated against the shared Zod schemas in tests.
 */
import {
  CURRENCY,
  SHOE_SILHOUETTE_LABELS,
  SUBCATEGORIES,
  type Brand,
  type BrandTier,
  type Category,
  type ColorFamily,
  type FitType,
  type Item,
  type ItemVariant,
  type OccasionTag,
  type PriceTier,
  type SeasonTag,
  type ShoeAttributes,
  type SizeSystem,
  type StyleTagSlug,
  SIZES_BY_SYSTEM,
} from '@fitroom/shared';
import { ARCHETYPES, type Archetype } from './archetypes.js';
import { Rng } from './rng.js';
import * as W from './wordbanks.js';

export interface SeedOptions {
  seed?: number;
  brandCount?: number;
}

export interface SeedCatalog {
  brands: Brand[];
  items: Item[];
}

/** Dates are generated relative to a fixed day so output never drifts. */
const EPOCH = Date.UTC(2026, 11, 1);
const DAY_MS = 86_400_000;

/** Typical price range in whole USD for a mid-tier brand. */
const BASE_PRICE: Record<Category, [number, number]> = {
  tshirt: [30, 55], shirt: [60, 120], hoodie: [70, 130], sweater: [80, 160], outerwear: [120, 300],
  jeans: [80, 160], pants: [70, 140], shorts: [40, 80], shoes: [90, 180], hat: [30, 55],
  jewelry: [30, 120], watch: [80, 300], belt: [35, 90], sunglasses: [60, 180], bag: [50, 160],
};
const PRICE_MULTIPLIER: Record<PriceTier, number> = { budget: 0.55, mid: 1, premium: 1.8, luxury: 4 };

const APPAREL: Category[] = ['tshirt', 'shirt', 'hoodie', 'sweater', 'outerwear', 'jeans', 'pants', 'shorts'];
const TOPS: Category[] = ['tshirt', 'shirt', 'hoodie', 'sweater'];
const DRESS_SHOES = ['loafer', 'derby', 'boot'];
const SPORTY_TAGS: StyleTagSlug[] = ['skate', 'performance', 'gorpcore', 'techwear'];

const COUNTRY_NAMES: Record<string, string> = {
  US: 'the US', JP: 'Japan', GB: 'the UK', FR: 'France', IT: 'Italy', KR: 'South Korea', CA: 'Canada',
  DE: 'Germany', SE: 'Sweden', DK: 'Denmark', NL: 'the Netherlands', AU: 'Australia',
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ---------------------------------------------------------------------------
// Brands
// ---------------------------------------------------------------------------

interface BrandDraft {
  brand: Brand;
  archetype: Archetype;
}

function brandName(rng: Rng): string {
  switch (rng.int(0, 3)) {
    case 0:
      return `${rng.pick(W.BRAND_ADJECTIVES)} ${rng.pick(W.BRAND_NOUNS)}`;
    case 1:
      return `${rng.pick(W.BRAND_NOUNS)} ${rng.pick(W.BRAND_SUFFIXES)}`;
    case 2:
      return `${rng.pick(W.BRAND_SYLLABLES_START)}${rng.pick(W.BRAND_SYLLABLES_END)}`;
    default:
      return `${rng.pick(W.BRAND_SYLLABLES_START)}${rng.pick(W.BRAND_SYLLABLES_END)} ${rng.pick(W.BRAND_SUFFIXES)}`;
  }
}

function generateBrands(rng: Rng, count: number): BrandDraft[] {
  const archetypeWeights = Object.fromEntries(ARCHETYPES.map((a) => [a.key, a.weight]));
  const usedIds = new Set<string>();
  const drafts: BrandDraft[] = [];

  while (drafts.length < count) {
    const name = brandName(rng);
    const id = slugify(name);
    if (usedIds.has(id)) continue;
    usedIds.add(id);

    const archetypeKey = rng.weighted(archetypeWeights);
    const archetype = ARCHETYPES.find((a) => a.key === archetypeKey)!;
    const tier: BrandTier = rng.weighted({ popular: 15, established: 35, niche: 50 });
    const priceTier = rng.weighted(archetype.priceTiers) as PriceTier;
    const country = rng.pick(W.BRAND_COUNTRIES);
    const foundedYear = tier === 'niche' ? rng.int(2012, 2025) : rng.int(1975, 2018);
    const styleTags = [...rng.pickN(archetype.vibeTags, 2), tier === 'niche' ? 'niche' : 'popular'];
    const tierWord = { popular: 'Widely loved', established: 'Established', niche: 'Underground' }[tier];

    drafts.push({
      archetype,
      brand: {
        id,
        name,
        description: `${tierWord} ${archetype.key.replace('-', ' ')} label from ${COUNTRY_NAMES[country] ?? country}, founded in ${foundedYear}.`,
        country,
        foundedYear,
        tier,
        priceTier,
        styleTags,
        website: `https://${id}.example.com`,
      },
    });
  }
  return drafts;
}

// ---------------------------------------------------------------------------
// Items
// ---------------------------------------------------------------------------

function sizeSystemFor(category: Category, sub: string): SizeSystem {
  switch (category) {
    case 'jeans':
      return 'waist';
    case 'pants':
      return sub === 'sweatpants' || sub === 'track-pants' ? 'alpha' : 'waist';
    case 'shorts':
      return sub === 'sweat-shorts' || sub === 'mesh-shorts' ? 'alpha' : 'waist';
    case 'shoes':
      return 'us-shoe';
    case 'hat':
      return sub === 'fitted-cap' ? 'hat' : 'one-size';
    case 'jewelry':
      return sub === 'chain' || sub === 'pendant' ? 'chain-length' : 'one-size';
    case 'watch':
    case 'sunglasses':
    case 'bag':
      return 'one-size';
    case 'belt':
      return 'alpha';
    default:
      return 'alpha';
  }
}

/** Contiguous run of sizes, e.g. S–XXL or 28–38. */
function sizeRange(rng: Rng, system: SizeSystem): string[] {
  const all = SIZES_BY_SYSTEM[system];
  if (all.length <= 3) return [...all];
  const start = rng.int(0, Math.min(2, all.length - 4));
  const end = rng.int(Math.max(start + 3, all.length - 3), all.length - 1);
  return all.slice(start, end + 1);
}

function fitTypeFor(rng: Rng, archetype: Archetype, category: Category, sub: string): FitType {
  if (!APPAREL.includes(category)) return 'regular';
  if (sub === 'baggy-jeans') return 'baggy';
  if (sub === 'slim-jeans') return 'fitted';
  if (sub === 'boxy-tee') return 'oversized';
  if (sub === 'flare-jeans') return rng.pick(['regular', 'relaxed'] as const);
  return rng.weighted(archetype.fits) as FitType;
}

function pickColorFamilies(rng: Rng, archetype: Archetype, category: Category, n: number): ColorFamily[] {
  const pool = W.CATEGORY_PALETTE_OVERRIDES[category] ?? archetype.palette;
  const unique = [...new Set(pool)];
  return rng.pickN(unique, Math.min(n, unique.length));
}

function itemName(
  rng: Rng,
  category: Category,
  sub: string,
  isGraphic: boolean,
): string {
  const label = W.SUBCATEGORY_LABELS[sub] ?? sub;
  switch (category) {
    case 'shoes': {
      const model = rng.pick(W.MODEL_NAMES);
      const num = rng.chance(0.6) ? ` ${rng.pick(W.MODEL_NUMBERS)}` : '';
      return `${model}${num} ${SHOE_SILHOUETTE_LABELS[sub] ?? label}`;
    }
    case 'jewelry':
      return `${rng.pick(W.JEWELRY_STYLES[sub] ?? ['Classic'])} ${label}`;
    case 'watch':
    case 'bag':
    case 'sunglasses':
      return `${rng.pick(W.MODEL_NAMES)} ${label}`;
    default:
      if (isGraphic) return `${rng.pick(W.GRAPHIC_A)} ${rng.pick(W.GRAPHIC_B)} ${label}`;
      return `${rng.pick(W.PLAIN_ADJECTIVES)} ${label}`;
  }
}

function occasionTagsFor(category: Category, sub: string, tags: Set<string>): OccasionTag[] {
  const out = new Set<OccasionTag>();
  if (['tshirt', 'hoodie', 'shorts', 'jeans', 'hat', 'bag'].includes(category)) out.add('everyday');
  if (['button-up', 'trousers', 'chinos', 'overcoat', 'dress-watch', 'loafer', 'derby', 'leather-belt', 'quarter-zip', 'cardigan', 'polo'].includes(sub)) out.add('work');
  if (['leather-jacket', 'camp-collar', 'chain', 'pendant', 'ring', 'mohair-knit', 'flare-jeans'].includes(sub) || tags.has('flashy')) out.add('going-out');
  if (tags.has('performance') || ['mesh-shorts', 'sweat-shorts', 'runner', 'track-pants', 'tank', 'digital-watch'].includes(sub)) out.add('gym');
  if (out.size === 0) out.add('everyday');
  return [...out];
}

function seasonTagsFor(category: Category, sub: string): SeasonTag[] {
  const out = new Set<SeasonTag>();
  if (category === 'shorts' || ['tank', 'slide', 'camp-collar', 'bucket-hat', 'clog'].includes(sub) || category === 'sunglasses') out.add('summer');
  if (['puffer', 'overcoat', 'beanie', 'boot', 'fleece', 'turtleneck', 'mohair-knit'].includes(sub) || category === 'sweater') out.add('winter');
  if (['hoodie', 'outerwear', 'shirt'].includes(category) || ['longsleeve-tee', 'crewneck-sweatshirt'].includes(sub)) out.add('layering');
  return [...out];
}

function shoeAttributes(rng: Rng, sub: string): ShoeAttributes {
  const soleBySilhouette: Record<string, ShoeAttributes['sole'][]> = {
    'low-top': ['cupsole', 'gum', 'vulcanized'],
    'mid-top': ['cupsole', 'gum'],
    'high-top': ['cupsole', 'vulcanized', 'gum'],
    runner: ['eva'],
    skate: ['vulcanized', 'gum', 'cupsole'],
    basketball: ['cupsole', 'gum'],
    chunky: ['chunky-foam'],
    boot: ['lug', 'leather'],
    loafer: ['leather', 'lug'],
    derby: ['leather', 'lug'],
    clog: ['eva'],
    slide: ['eva'],
  };
  return {
    sole: rng.pick(soleBySilhouette[sub] ?? ['cupsole']),
    sizingNote: rng.weighted({ 'true-to-size': 6, 'runs-small': 2, 'runs-large': 2 }),
    widths: rng.chance(0.2) ? ['regular', 'wide'] : rng.chance(0.1) ? ['narrow', 'regular', 'wide'] : ['regular'],
    limited: rng.chance(0.12),
  };
}

const ACCENT_NAMES: Record<string, string> = {
  '#f6f6f4': 'White', '#111111': 'Black', '#b5864f': 'Gum', '#e7dfcc': 'Bone',
  '#c9a74a': 'Gold', '#b8312f': 'Red', '#2c5bb8': 'Royal',
};

function buildVariants(
  rng: Rng,
  itemId: string,
  category: Category,
  sub: string,
  families: ColorFamily[],
  sizes: string[],
  shoe: ShoeAttributes | undefined,
  isGraphic: boolean,
): ItemVariant[] {
  const seenNames = new Set<string>();
  const variants: ItemVariant[] = [];
  for (const family of families) {
    const [shadeName, hex] = rng.pick(W.COLOR_SHADES[family]);
    let accentHex: string | null = null;
    let colorName = shadeName;

    if (shoe) {
      // Shoes get a two-tone colorway: upper / sole.
      accentHex = shoe.sole === 'gum'
        ? W.GUM_HEX
        : rng.pick(W.ACCENT_HEXES.filter((a) => a !== hex && a !== W.GUM_HEX));
      colorName = `${shadeName} / ${ACCENT_NAMES[accentHex] ?? 'Contrast'}`;
    } else if (isGraphic) {
      accentHex = rng.pick(W.ACCENT_HEXES.filter((a) => a !== hex));
    }
    if (seenNames.has(colorName)) continue;
    seenNames.add(colorName);

    // Most sizes in stock; keep at least one available per variant.
    const stock = sizes.map((size) => ({ size, inStock: rng.chance(0.85) }));
    if (!stock.some((s) => s.inStock)) stock[Math.floor(stock.length / 2)]!.inStock = true;

    const hexKey = hex.slice(1);
    variants.push({
      id: `${itemId}--${slugify(colorName)}`,
      colorName,
      colorHex: hex,
      accentHex,
      colorFamily: family,
      images: [`/placeholder/${category}/${sub}/${hexKey}.svg${accentHex ? `?accent=${accentHex.slice(1)}` : ''}`],
      sizes: stock,
    });
  }
  return variants;
}

function roundPrice(usd: number): number {
  // Retail-style: round to the nearest $5 (min $10), expressed in cents.
  return Math.max(10, Math.round(usd / 5) * 5) * 100;
}

function generateItemsForBrand(rng: Rng, draft: BrandDraft, usedItemIds: Set<string>): Item[] {
  const { brand, archetype } = draft;
  const count = rng.int(archetype.itemCount[0], archetype.itemCount[1]);
  const items: Item[] = [];

  for (let i = 0; i < count; i++) {
    const category = rng.weighted(archetype.categories) as Category;
    const sub = rng.pick(SUBCATEGORIES[category]);
    const fitType = fitTypeFor(rng, archetype, category, sub);

    // --- Style tags --------------------------------------------------------
    const tags = new Set<StyleTagSlug>();
    tags.add(brand.tier === 'niche' ? 'niche' : 'popular');
    if (fitType === 'baggy') tags.add('baggy');
    if (fitType === 'oversized') tags.add('oversized');
    if (fitType === 'fitted') tags.add('slim');

    const graphicChance = TOPS.includes(category)
      ? archetype.graphicChance
      : category === 'shorts' || category === 'pants'
        ? archetype.graphicChance * 0.15
        : 0;
    const isGraphic = rng.chance(graphicChance);
    if (APPAREL.includes(category)) tags.add(isGraphic ? 'graphic' : 'blank');
    // Dress shoes don't get sporty vibe tags (no "skate" derbies).
    const vibePool = DRESS_SHOES.includes(sub)
      ? archetype.vibeTags.filter((t) => !SPORTY_TAGS.includes(t))
      : archetype.vibeTags;
    for (const vibe of rng.pickN(vibePool, rng.int(1, 2))) tags.add(vibe);
    if (category === 'jewelry' && rng.chance(0.4)) tags.add('flashy');

    let shoe: ShoeAttributes | undefined;
    if (category === 'shoes') {
      shoe = shoeAttributes(rng, sub);
      if (shoe.limited && brand.tier !== 'niche') tags.add('hype');
      if (['runner', 'basketball'].includes(sub)) tags.add('performance');
      if (sub === 'skate') tags.add('skate');
    }
    if (sub === 'shell-jacket' || sub === 'fleece') tags.add('gorpcore');

    // --- Name / ids ----------------------------------------------------------
    const name = itemName(rng, category, sub, isGraphic);
    let id = `${brand.id}--${slugify(name)}`;
    for (let n = 2; usedItemIds.has(id); n++) id = `${brand.id}--${slugify(name)}-${n}`;
    usedItemIds.add(id);

    // --- Price / popularity / dates -----------------------------------------
    const [lo, hi] = BASE_PRICE[category];
    const priceCents = roundPrice(rng.int(lo, hi) * PRICE_MULTIPLIER[brand.priceTier] * (shoe?.limited ? 1.3 : 1));
    const popBase = { popular: [60, 100], established: [30, 80], niche: [3, 50] }[brand.tier] as [number, number];
    const popularity = Math.min(100, rng.int(popBase[0], popBase[1]) + (tags.has('hype') ? 10 : 0));
    if (popularity >= 85) tags.add('popular');
    const releaseDate = new Date(EPOCH - rng.int(0, 730) * DAY_MS).toISOString().slice(0, 10);

    // --- Variants & sizes -----------------------------------------------------
    const sizeSystem = sizeSystemFor(category, sub);
    const sizes = sizeRange(rng, sizeSystem);
    const families = pickColorFamilies(rng, archetype, category, rng.int(1, category === 'shoes' ? 4 : 3));
    const variants = buildVariants(rng, id, category, sub, families, sizes, shoe, isGraphic);
    const materials = rng.pick(W.MATERIALS[category]);
    const label = W.SUBCATEGORY_LABELS[sub] ?? sub;
    const fitPhrase = APPAREL.includes(category) ? ` ${fitType[0]!.toUpperCase()}${fitType.slice(1)} fit.` : '';

    items.push({
      id,
      brandId: brand.id,
      name,
      category,
      subcategory: sub,
      description: `${isGraphic ? 'Graphic' : 'Signature'} ${label.toLowerCase()} from ${brand.name}.${fitPhrase} Made from ${materials.join(' and ')}.`,
      priceCents,
      currency: CURRENCY,
      fitType,
      sizeSystem,
      styleTags: [...tags],
      occasionTags: occasionTagsFor(category, sub, tags),
      seasonTags: seasonTagsFor(category, sub),
      materials,
      buyUrl: `https://example.com/shop/${brand.id}/${slugify(name)}`,
      modelUrl: null,
      templateKey: `${category}/${sub}`,
      popularity,
      releaseDate,
      attributes: shoe ? { shoe } : {},
      variants,
    });
  }
  return items;
}

/** Generate the full sample catalog. Same seed → identical output. */
export function generateSeedCatalog(options: SeedOptions = {}): SeedCatalog {
  const rng = new Rng(options.seed ?? 20261211);
  const drafts = generateBrands(rng, options.brandCount ?? 200);
  const usedItemIds = new Set<string>();
  const items = drafts.flatMap((d) => generateItemsForBrand(rng, d, usedItemIds));
  return { brands: drafts.map((d) => d.brand), items };
}
