# Fitroom — Plan

Working name "Fitroom" until the final app name is chosen.

## Tech stack

| Layer | Choice |
|---|---|
| App | Mobile-friendly web app: React + TypeScript + Vite (can be wrapped as a native app later with Capacitor) |
| 3D | Three.js via React Three Fiber + drei |
| Body model | MakeHuman-exported base mesh (CC0) rigged in Blender, shape keys as glTF morph targets. Alternative: Anny (Apache-2.0). **Not** SMPL / SMPL-X / STAR (no commercial use without a paid license). Every asset's license is checked before it is added. |
| Photo → body | MediaPipe Pose Landmarker + Face Landmarker, running in the browser (photos never leave the device) |
| API | Node + TypeScript + Fastify, Zod schemas shared with the front end |
| Database | PostgreSQL 16 (Docker Compose or native) + Drizzle ORM |
| Monorepo | pnpm workspaces |
| Tests | Vitest (logic + API), Playwright (end-to-end, from Phase 2) |

## Defaults chosen (change any of these at any time)

- Platform: mobile-friendly web app
- Accounts: one local user until Phase 4, then email + password
- Bodies: male base body + body-type presets (slim / athletic / average / broad / heavy)
- 3D assets: clean template meshes generated in code; Blender-made `.glb` files can replace them without code changes
- Face: stylized head first, photo texture as an option
- Units: metric + imperial toggle; prices in USD
- Filters: different filter types combine with AND; multiple values inside one type combine with OR; style tags always AND
- Database: Postgres (Docker or native)

## Key design decisions

**Body shaping.** The base mesh has morph targets (height, weight, shoulders, chest, stomach, hips, leg length, arm length). A mapping layer turns measurements (and later photo-derived ratios) into morph weights; the sliders move the same weights.

**Garments (no cloth physics).** One template mesh per category/subcategory, bound to the same skeleton as the body, carrying:
- body-shape morphs copied from the body so garments follow the user's shape
- fit morphs (fitted / regular / relaxed / oversized / baggy)
- size scaling (relative to the user's usual size)
- layer offsets (jacket outside hoodie outside tee)
- body masking so skin doesn't poke through

**Privacy.** Photos are processed on the device and discarded by default. Only derived proportions and an optional AES-GCM–encrypted face texture are stored. "Delete my photos" and "Delete my avatar" wipe both server and device copies. No photos in logs.

## Shoes (first-class)

- Silhouettes: low, mid, high, runner, skate, basketball, chunky, boot, loafer, derby, clog, slide
- Colorways as variants with names ("Bone / Gum"), own images and own stock
- US sizes incl. half sizes, widths, sizing note (runs small / true / large)
- Sole type, materials, limited flag, release date
- 3D: one template per silhouette on the foot bones, upper/sole recolored separately; pants break (none / slight / stacked / cuffed / tucked into boot); socks (none / ankle / crew); feet close-up camera
- "Build around these shoes" in the fit generator, pulling accent colors from the colorway

## Also planned

- Occasion (everyday / going out / work / gym) and season (summer / winter / layering) tags
- Wishlist, saved searches, "more like this"
- Styling toggles: tucked, sleeves rolled, jacket open, hood up, hat backwards
- Stackable jewelry (up to 3 per neck / wrist / hand)
- Camera presets (full / upper / feet; front / side / back), lighting and backgrounds
- Compare two fits side by side; export a fit as an image
- Budget bar on fits; generator with budget cap, occasion and "vibe", plus a short "why these go together"

## Phases

1. **Setup, data models, seed catalog** ✅
2. **Catalog browsing + stackable filters** — web app, item grid with infinite scroll, filter panel (tags, category, subcategory/silhouette, brand, price, color, size in stock, sole), sorting (popular / newest / price), item page, filters in the URL
3. **3D avatar from measurements** — onboarding form, parametric body, sliders, body-type presets, 360° rotate/zoom
4. **Fit builder** — layer slots, template meshes per category/silhouette, size and fit changes per piece, pants break + socks, styling toggles, camera presets, total price + buy links, save/name fits, My Fits closet, accounts
5. **Photos → avatar** — on-device MediaPipe proportions, face (stylized head + optional texture), encrypted storage, delete controls
6. **Fit generator** — filters + optional anchor piece, color harmony, consistent style, layer order, budget, lock and reroll
7. **Real catalog import + polish** — JSON/CSV importer with field mapping, validation and dry-run report, upsert by id, discontinued handling; compare fits, export image, performance and accessibility
