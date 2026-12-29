# Singgah

Singgah is an Indonesian-language travel atlas for West Sumatra. The demo opens on an illustrated map. Picking a place opens its card, and every place has its own story page. Places, list and stories work without JavaScript.

## Run locally

Use Git, pnpm **11.11.0** and a Node.js installation capable of running pnpm 11. Node **24.24.0 LTS** is recommended. The [pnpm runtime declaration](https://pnpm.io/package_json#devenginesruntime) in `package.json` installs that version for project scripts. It leaves the system Node installation alone. The first install needs access to the npm registry and Node downloads.

From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm exec node --version
pnpm dev:demo
```

Open the URL printed by Astro, normally [Sumatera Barat](http://localhost:4321/sumatera-barat/). The root redirects there and includes a plain HTML fallback link. Stop the foreground server with Ctrl+C before switching modes.

### Choose an edition

| Edition             | Development     | Static build                     | Preview the corresponding build |
| ------------------- | --------------- | -------------------------------- | ------------------------------- |
| Public, the default | `pnpm dev`      | `pnpm build` → `dist/`           | `pnpm preview`                  |
| Explicit demo       | `pnpm dev:demo` | `pnpm build:demo` → `dist-demo/` | `pnpm preview:demo`             |

Public pages currently show an empty directory. No destination has publication evidence. Demo mode adds the map with 77 places, a visible Demo notice and a noindex directive. Never publish the demo directory. Both modes exclude drafts. Rebuild after editing content and before using preview. Serve builds over HTTP.

| Landmark story         | Static URL                                       |
| ---------------------- | ------------------------------------------------ |
| Jam Gadang             | `/sumatera-barat/tempat/jam-gadang/`             |
| Danau Maninjau         | `/sumatera-barat/kawasan/danau-maninjau/`        |
| Pantai Air Manis       | `/sumatera-barat/tempat/pantai-air-manis/`       |
| Istano Basa Pagaruyung | `/sumatera-barat/tempat/istano-basa-pagaruyung/` |
| Kepulauan Mentawai     | `/sumatera-barat/kawasan/mentawai/`              |

## Verify changes

Install the headless test browser once, then run the complete pipeline.

```sh
pnpm exec playwright install chromium --only-shell
pnpm check
```

`pnpm check` runs the read-only formatting check, lint, type check, unit tests, both builds and browser tests in sequence. Playwright starts isolated static previews on loopback ports 4331 and 4332. Keep those ports free. Screenshots and failure traces go to `test-results/`.

| Command             | Purpose                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format`       | Rewrite project code with Prettier. Preserve supplied planning files.                                                                       |
| `pnpm format:check` | Report formatting drift without edits.                                                                                                      |
| `pnpm lint`         | Run ESLint on Astro, TypeScript, TSX and configuration files.                                                                               |
| `pnpm typecheck`    | Generate Astro types and check strict TypeScript.                                                                                           |
| `pnpm test`         | Run Vitest on schemas, relationships, editions and routes.                                                                                  |
| `pnpm art`          | Repaint the public cover in headless Chromium and overwrite its WebP exports. Add scene names, such as `cover-wide`, to repaint only those. |
| `pnpm test:browser` | Test existing builds with Chromium and scan files in both output directories for hidden records. Run both builds first.                     |

For a manual check, disable JavaScript, open the demo, press Tab and Enter on the skip link and open a story. Use **Kembali ke peta** and open Danau Maninjau from **Daftar**. Its section “Sebelum berangkat” warns about the road, and its member section lists Museum Rumah Kelahiran Buya Hamka. Switch to public preview and confirm the five detail URLs return 404.

## Stack and structure

[Astro](https://docs.astro.build/en/install-and-setup/) generates static pages. The [React integration](https://docs.astro.build/en/guides/integrations-guide/react/) renders the map at build time and hydrates it as one island. Story pages ship no script. [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/) use Zod through `astro/zod`. TypeScript extends Astro’s strict preset. Local CSS, WebP and SVG artwork and two bundled Latin fonts, Marcellus and Plus Jakarta Sans, require no third-party requests. Their notices ship with both builds: [Marcellus](public/licenses/marcellus.txt), [Plus Jakarta Sans](public/licenses/plus-jakarta-sans.txt).

The project uses TypeScript 6 to satisfy [Astro Check](https://www.npmjs.com/package/@astrojs/check) and [typescript-eslint](https://typescript-eslint.io/users/dependency-versions/). See [package.json](package.json) for direct versions and [pnpm-lock.yaml](pnpm-lock.yaml) for exact resolutions.

```text
art/                   Source code of the public cover and its WebP export
  atlas-2d/            Record of how the pictures of the map were made, not a build step
src/
  assets/cover/        Province cover in three compositions, both editions
  assets/demo/         Map, landmark and place pictures, demo edition only
  assets/              Logo and neutral fallback SVGs
  catalog/             Record schemas, relationship checks, visit facts, artwork and map registries
  components/          Region label, destination artwork, and visit facts with the route link
  content/             Province, category and destination JSON records
  content.config.ts    Astro collection loaders
  features/explorer/   Map, camera, search, list and card, plus the public cover and directory
  layouts/             Shared Indonesian shell and navigation
  pages/               Root, province and localized detail routes
  styles/              Tokens and responsive styles
  utils/               Shared route parameters and links
tests/
  unit/                Vitest data, visit fact, route and artwork checks
  browser/             Playwright journeys and output inspection
docs/singgah/          Product decisions, storyboard, asset plan and evidence
```

## Artwork

The map and its five landmarks were supplied by Adit and made with ChatGPT. The pictures on cards and stories were rendered in Blender by code from Claude. [art/atlas-2d](art/atlas-2d/README.md) keeps the record. `pnpm art` paints the public cover only, from code with a seeded brush engine. Its scenes are listed in `art/scenes.js`. The [asset manifest](docs/singgah/assets.md) records origin, sizes and status.

`src/components/DestinationArt.tsx` looks artwork up by entry ID first. An entry without its own artwork gets the general scene of its category with the caption “Ilustrasi umum”, and never the painting of another place. Without either it gets `neutral.svg`. A new category needs `thumb-<category>` (52, 104 and 156 px), `scene-<category>-card` (420, 840 and 1120 px) and `scene-<category>-story` (480 and 960 px) in `src/assets/demo/` and a line each in `src/catalog/map.demo.ts` and `art.demo.ts`. A unit test names what is missing. Demo pictures are registered in `src/catalog/art.demo.ts`, and the map with its landmark positions in `src/catalog/map.demo.ts`. Aliases in `astro.config.mjs` resolve both files in demo mode only, so the public build never loads or emits them. Register approved artwork for published entries in `art.public.ts` and `map.public.ts`.

## Content rules

- Keep stable IDs separate from localized slugs. Astro keys its store by file path so conflicting slugs reach validation. Destination IDs are global and slugs are unique within a province, across places and areas.
- Use one JSON file per object. Keep examples in `src/content/destinations/demo/` with `status: "demo"`. Put editorial files outside that folder, starting with `status: "draft"`. Register provinces and categories before referencing them. These two collections define the public directory structure.
- Only places can reference an area in their own province. A visible place must have a visible parent. Only a place can carry an entrance. It needs a `name` that visitors recognise on the spot, because the card shows it above **Buka rute**. Illustration anchors use canvas units and never supply geographic coordinates.
- Publishing requires a source with a URL, publisher and supported claim, plus a named reviewer, a completed check date and a later review deadline. Record attribution and rights evidence for each editorial media item. Editorial review remains a human responsibility.
- Omit unknown facts. An optional notice, hours, fees, facilities, accessibility and an entrance each require evidence and review dates. The notice is for a rule or a warning, never for advertising. After its review date, advice becomes a prompt to ask and an entrance disappears at the next build.
- `src/catalog/visit.ts` alone decides how facts read. The card and the story page both use it. It shows the notice, hours, fees and the entrance. Facilities and accessibility reach no page yet. Put a price on a line of its own with `\n`. When a record gains a fact, open its source first, then add the record to the list in `tests/unit/research.test.ts`. `tests/unit/visit.test.ts` quotes Istano Basa Pagaruyung, Kelok Sembilan and Danau Maninjau and expects Pantai Air Manis to hold only an entrance, so it follows when their facts change. Keep unpublished media out of `public/`, which Astro copies verbatim.
- Seventy-two researched places appear in the demo edition only. None is verified. Read the [research note](docs/singgah/research/sumatera-barat-places.md) before publishing one. Eleven demo records carry checked facts, and five of them an entrance that Adit picked on a map. The [visit facts](docs/singgah/research/visit-facts.md) hold the evidence and the open questions.
- Both route generators consume the same filtered catalog. For coverage and remaining work, see the [progress log](docs/singgah/progress.md).
