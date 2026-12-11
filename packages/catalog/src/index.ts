/**
 * @fitroom/catalog — catalog logic with no 3D or UI dependencies.
 * Phase 1: seed generator. Phase 2 adds the filter/sort engine, Phase 7 the importer.
 */
export { generateSeedCatalog, slugify, type SeedCatalog, type SeedOptions } from './seed/generate.js';
export { Rng } from './seed/rng.js';
