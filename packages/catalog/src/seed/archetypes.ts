/**
 * Brand "archetypes": the style DNA a made-up brand is generated from.
 * An archetype decides which categories a brand makes, its usual fits, its
 * style tags, its color palette and how often it prints graphics.
 */
import type { Category, ColorFamily, FitType, PriceTier, StyleTagSlug } from '@fitroom/shared';

export interface Archetype {
  key: string;
  /** Relative weight when assigning archetypes to brands. */
  weight: number;
  categories: Partial<Record<Category, number>>;
  fits: Partial<Record<FitType, number>>;
  vibeTags: StyleTagSlug[];
  palette: ColorFamily[];
  /** Chance a top (tee/hoodie/sweater/shirt) has a graphic. */
  graphicChance: number;
  priceTiers: Partial<Record<PriceTier, number>>;
  /** Range of items the brand gets in the seed catalog. */
  itemCount: [number, number];
}

const APPAREL_STREET: Partial<Record<Category, number>> = {
  tshirt: 6, hoodie: 4, sweater: 1, shirt: 1, outerwear: 2, jeans: 2, pants: 2, shorts: 1.5,
  hat: 2, shoes: 1, bag: 0.5, jewelry: 0.5,
};

export const ARCHETYPES: Archetype[] = [
  {
    key: 'streetwear',
    weight: 7,
    categories: APPAREL_STREET,
    fits: { oversized: 4, baggy: 3, relaxed: 2, regular: 1 },
    vibeTags: ['streetwear', 'y2k', 'flashy'],
    palette: ['black', 'white', 'grey', 'red', 'navy', 'green', 'purple', 'cream'],
    graphicChance: 0.65,
    priceTiers: { mid: 4, premium: 3, budget: 1, luxury: 1 },
    itemCount: [14, 22],
  },
  {
    key: 'skate',
    weight: 5,
    categories: { ...APPAREL_STREET, shoes: 3, shorts: 2, hat: 3 },
    fits: { baggy: 4, relaxed: 3, oversized: 2, regular: 1 },
    vibeTags: ['skate', 'streetwear', 'vintage', 'beater'],
    palette: ['black', 'white', 'grey', 'navy', 'tan', 'brown', 'olive', 'red', 'yellow'],
    graphicChance: 0.7,
    priceTiers: { budget: 3, mid: 4 },
    itemCount: [12, 20],
  },
  {
    key: 'workwear',
    weight: 4,
    categories: { shirt: 3, outerwear: 4, jeans: 3, pants: 4, tshirt: 2, hat: 1.5, belt: 1.5, shoes: 1.5, bag: 1 },
    fits: { relaxed: 3, regular: 3, baggy: 1.5 },
    vibeTags: ['workwear', 'vintage', 'beater'],
    palette: ['brown', 'tan', 'olive', 'navy', 'denim', 'black', 'cream'],
    graphicChance: 0.15,
    priceTiers: { mid: 4, premium: 3 },
    itemCount: [12, 20],
  },
  {
    key: 'gorpcore',
    weight: 4,
    categories: { outerwear: 5, pants: 3, shorts: 2, sweater: 1, tshirt: 2, hat: 2, shoes: 2.5, bag: 3, sunglasses: 1 },
    fits: { regular: 3, relaxed: 3, oversized: 1 },
    vibeTags: ['gorpcore', 'performance'],
    palette: ['black', 'olive', 'orange', 'grey', 'navy', 'tan', 'green', 'yellow'],
    graphicChance: 0.1,
    priceTiers: { mid: 3, premium: 4, luxury: 1 },
    itemCount: [12, 20],
  },
  {
    key: 'minimal',
    weight: 5,
    categories: { tshirt: 4, shirt: 3, sweater: 3, pants: 3, jeans: 2, outerwear: 2, shoes: 1.5, bag: 1, belt: 1, watch: 0.5 },
    fits: { regular: 3, relaxed: 3, fitted: 2, oversized: 1 },
    vibeTags: ['minimal'],
    palette: ['black', 'white', 'grey', 'cream', 'navy', 'tan', 'olive'],
    graphicChance: 0.03,
    priceTiers: { mid: 3, premium: 4, luxury: 1.5 },
    itemCount: [12, 20],
  },
  {
    key: 'vintage',
    weight: 4,
    categories: { tshirt: 4, shirt: 3, sweater: 2, outerwear: 2, jeans: 3, pants: 1, hat: 2, jewelry: 1, belt: 1, sunglasses: 1 },
    fits: { relaxed: 3, regular: 2, baggy: 2, oversized: 1 },
    vibeTags: ['vintage', 'retro', 'workwear'],
    palette: ['cream', 'brown', 'burgundy', 'navy', 'denim', 'olive', 'tan', 'orange'],
    graphicChance: 0.45,
    priceTiers: { budget: 2, mid: 4, premium: 2 },
    itemCount: [12, 20],
  },
  {
    key: 'luxury-street',
    weight: 3,
    categories: { ...APPAREL_STREET, shoes: 3, jewelry: 1.5, sunglasses: 1, bag: 1 },
    fits: { oversized: 4, baggy: 2, relaxed: 2 },
    vibeTags: ['streetwear', 'flashy', 'hype'],
    palette: ['black', 'white', 'grey', 'cream', 'red', 'pink'],
    graphicChance: 0.5,
    priceTiers: { premium: 2, luxury: 4 },
    itemCount: [12, 18],
  },
  {
    key: 'techwear',
    weight: 2,
    categories: { outerwear: 5, pants: 5, tshirt: 2, hoodie: 2, bag: 3, shoes: 2, hat: 1 },
    fits: { regular: 3, relaxed: 2, fitted: 2 },
    vibeTags: ['techwear', 'gorpcore', 'performance', 'minimal'],
    palette: ['black', 'grey', 'olive', 'navy'],
    graphicChance: 0.08,
    priceTiers: { premium: 4, luxury: 2, mid: 1 },
    itemCount: [10, 18],
  },
  {
    key: 'preppy',
    weight: 3,
    categories: { shirt: 5, sweater: 4, pants: 4, shorts: 2, outerwear: 2, belt: 1.5, shoes: 2, hat: 1, watch: 0.5 },
    fits: { regular: 4, fitted: 2, relaxed: 2 },
    vibeTags: ['preppy', 'vintage', 'minimal'],
    palette: ['navy', 'white', 'cream', 'green', 'burgundy', 'tan', 'blue', 'pink'],
    graphicChance: 0.1,
    priceTiers: { mid: 4, premium: 3 },
    itemCount: [12, 20],
  },
  {
    key: 'sneaker-label',
    weight: 4,
    categories: { shoes: 12, tshirt: 1, hoodie: 1, hat: 1, bag: 0.5 },
    fits: { regular: 1 },
    vibeTags: ['streetwear', 'retro', 'performance', 'hype', 'skate'],
    palette: ['white', 'black', 'grey', 'cream', 'red', 'blue', 'green', 'tan', 'navy', 'orange', 'multi'],
    graphicChance: 0.4,
    priceTiers: { mid: 4, premium: 3, luxury: 1 },
    itemCount: [14, 24],
  },
  {
    key: 'footwear-heritage',
    weight: 2,
    categories: { shoes: 12, belt: 2, bag: 1 },
    fits: { regular: 1 },
    vibeTags: ['workwear', 'vintage', 'preppy', 'minimal'],
    palette: ['brown', 'black', 'tan', 'burgundy', 'cream'],
    graphicChance: 0,
    priceTiers: { premium: 4, mid: 2, luxury: 1 },
    itemCount: [10, 16],
  },
  {
    key: 'accessories-label',
    weight: 4,
    categories: { jewelry: 6, watch: 3, sunglasses: 3, belt: 2, hat: 2, bag: 2 },
    fits: { regular: 1 },
    vibeTags: ['flashy', 'streetwear', 'minimal', 'y2k', 'vintage'],
    palette: ['silver', 'gold', 'black', 'brown', 'tan', 'white'],
    graphicChance: 0,
    priceTiers: { mid: 3, premium: 3, budget: 1, luxury: 1 },
    itemCount: [12, 20],
  },
];
