# Fitroom (working name)

A men's fashion app: create a 3D avatar of yourself, build outfits ("fits") from
clothing brands, and see how they look on your own body.

> **Status: Phase 1 of 7 — project setup, data models, seed catalog.**
> There is no UI yet; Phase 1 is the database, the API and a sample catalog of
> 200 made-up brands and ~3,200 items. See [docs/PLAN.md](docs/PLAN.md) for the full plan.

---

## Setup on Debian

### 1. Install Node.js 22+ and pnpm

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
```

```bash
sudo apt-get install -y nodejs
```

```bash
sudo corepack enable
```

`corepack` provides the exact pnpm version pinned in `package.json`. Check with `node -v` (22+) and `pnpm -v`.

### 2. Start PostgreSQL

**Option A — Docker (recommended).** Install Docker Engine for Debian
(https://docs.docker.com/engine/install/debian/), then from the repo root:

```bash
pnpm db:up
```

This starts Postgres 16 on `localhost:5432` with user/password/database `fitroom`.

**Option B — Postgres installed on Debian directly.**

```bash
sudo apt-get install -y postgresql
```

```bash
sudo -u postgres psql -c "CREATE ROLE fitroom LOGIN PASSWORD 'fitroom';" -c "CREATE DATABASE fitroom OWNER fitroom;"
```

### 3. Install, migrate and seed

```bash
cp .env.example .env
```

```bash
pnpm bootstrap
```

`pnpm bootstrap` installs dependencies, creates the tables and loads the sample catalog.
Seeding is safe to re-run; it updates rows in place.

### 4. Run the API

```bash
pnpm dev
```

Then open, for example:

- http://localhost:4000/api/health
- http://localhost:4000/api/items?category=shoes&limit=5
- http://localhost:4000/api/brands
- http://localhost:4000/api/meta
- http://localhost:4000/placeholder/shoes/high-top/b8312f.svg?accent=f6f6f4 (a generated product image)

### 5. Run the checks

```bash
pnpm typecheck
```

```bash
pnpm test
```

The API tests need the seeded database; they are skipped if it isn't reachable.

---

## Project structure

```
apps/
  api/                Fastify REST API (TypeScript)
    src/db/           Drizzle schema, DB client, catalog upsert helpers
    src/routes/       HTTP routes (catalog, placeholder images)
    src/scripts/      migrate + seed scripts
    drizzle/          generated SQL migrations (committed)
  web/                (Phase 2) React + Vite front end
packages/
  shared/             Domain vocabulary + Zod schemas + TS types. No other deps.
  catalog/            Catalog logic: seed generator now; filters (Phase 2), importer (Phase 7).
                      Never imports any 3D code.
  avatar/             (Phase 3) Body model, sliders, garment rigging. Never imports catalog code.
  fitgen/             (Phase 6) Outfit generator.
docs/PLAN.md          The full plan and phase list.
```

The 3D/avatar code and the catalog/filter code only share the types in
`@fitroom/shared`, so either side can be replaced without touching the other.

## Data model (summary)

| Table | What it holds |
|---|---|
| `brands` | Brand profile: tier (popular / established / niche), price tier, style tags |
| `items` | One product: category, subcategory (shoe silhouette, garment cut), price, fit type, style/occasion/season tags, buy link, 3D template key, popularity, release date, shoe attributes (sole, sizing note, widths, limited) |
| `item_variants` | Colorways: color name + hex + accent hex (e.g. gum sole), color family, images, per-size stock |
| `style_tags` | Labels and groups for style tags (synced from `packages/shared`) |
| `fits`, `fit_pieces` | Saved outfits: each piece has a slot (base / mid / outer / bottom / shoes / …), size, fit style override and styling (tucked, cuffed, pants break, socks…) |
| `avatars` | Measurements, slider values, appearance. **No photos are ever stored**; an optional face texture is stored encrypted (Phase 5) |
| `users` | One local user until accounts arrive in Phase 4 |

Fast stacked filters: style tags, color families and in-stock sizes are copied
onto `items` as Postgres arrays with GIN indexes, so "baggy + niche + graphic"
is a single indexed array-contains check.

### Adding a style tag, category or color

Edit `packages/shared/src/constants.ts` and run `pnpm db:seed`. Vocabularies are
stored as plain text, so no database migration is needed.

### Changing the database schema

Edit `apps/api/src/db/schema.ts`, then:

```bash
pnpm db:generate
```

```bash
pnpm db:migrate
```

## API (Phase 1)

| Method | Path | Notes |
|---|---|---|
| GET | `/api/health` | |
| GET | `/api/meta` | Categories, subcategories, style tags, colors, sizes — for building filter UIs |
| GET | `/api/brands` | All brands with item counts |
| GET | `/api/brands/:id` | |
| GET | `/api/items` | `category`, `brand`, `limit` (≤100), `offset`. Stacked filters + sorting come in Phase 2 |
| GET | `/api/items/:id` | One item with all colorways and stock |
| GET | `/placeholder/:category/:subcategory/:hex.svg` | Generated product image; `?accent=rrggbb` for print/sole color |

## Sample data

All brands, products and links in the seed catalog are **made up**; buy links
point to `example.com`. Real brand data will come in through the JSON/CSV
importer in Phase 7 (from affiliate/product feeds, never by scraping).
