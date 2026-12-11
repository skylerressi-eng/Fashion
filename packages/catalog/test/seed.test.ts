import { describe, expect, it } from 'vitest';
import { BrandSchema, CATEGORIES, ItemSchema } from '@fitroom/shared';
import { generateSeedCatalog } from '../src/index.js';

const catalog = generateSeedCatalog();

describe('seed catalog', () => {
  it('has 200 brands and thousands of items', () => {
    expect(catalog.brands).toHaveLength(200);
    expect(catalog.items.length).toBeGreaterThanOrEqual(3000);
  });

  it('is deterministic for the same seed', () => {
    const again = generateSeedCatalog();
    expect(again.items.map((i) => i.id)).toEqual(catalog.items.map((i) => i.id));
    expect(again.items[42]).toEqual(catalog.items[42]);
  });

  it('every brand and item passes schema validation', () => {
    for (const brand of catalog.brands) expect(() => BrandSchema.parse(brand)).not.toThrow();
    for (const item of catalog.items) {
      const result = ItemSchema.safeParse(item);
      if (!result.success) throw new Error(`${item.id}: ${result.error.message}`);
    }
  });

  it('has unique brand, item and variant ids', () => {
    const unique = (xs: string[]) => new Set(xs).size === xs.length;
    expect(unique(catalog.brands.map((b) => b.id))).toBe(true);
    expect(unique(catalog.items.map((i) => i.id))).toBe(true);
    expect(unique(catalog.items.flatMap((i) => i.variants.map((v) => v.id)))).toBe(true);
  });

  it('covers every category, with plenty of shoes', () => {
    const counts = new Map<string, number>();
    for (const item of catalog.items) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    for (const category of CATEGORIES) expect(counts.get(category) ?? 0).toBeGreaterThan(20);
    expect(counts.get('shoes')!).toBeGreaterThan(300);
  });

  it('only references existing brands', () => {
    const brandIds = new Set(catalog.brands.map((b) => b.id));
    for (const item of catalog.items) expect(brandIds.has(item.brandId)).toBe(true);
  });

  it('has items matching a stacked filter (baggy + niche + graphic)', () => {
    const matches = catalog.items.filter((i) =>
      ['baggy', 'niche', 'graphic'].every((t) => i.styleTags.includes(t)),
    );
    expect(matches.length).toBeGreaterThan(10);
  });
});
