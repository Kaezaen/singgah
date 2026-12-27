# Singgah

Singgah is an Indonesian-language travel atlas for West Sumatra. Phase 01 delivers a static province directory and separate place and area stories. Phase 01A repaints it in ocean blue and forest green. The painted cover reserves space for a future map. It has no controls or animation. All navigation works without JavaScript.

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

Public pages currently show an empty directory. No destination has publication evidence. Demo mode adds three examples, a visible Demo notice and a noindex directive. Never publish the demo directory. Both modes exclude drafts. Rebuild after editing content and before using preview. Serve builds over HTTP.

| Demo story       | Static URL                                 |
| ---------------- | ------------------------------------------ |
| Jam Gadang       | `/sumatera-barat/tempat/jam-gadang/`       |
| Danau Maninjau   | `/sumatera-barat/kawasan/danau-maninjau/`  |
| Pantai Air Manis | `/sumatera-barat/tempat/pantai-air-manis/` |

## Verify changes

Install the headless test browser once, then run the complete pipeline.

```sh
pnpm exec playwright install chromium --only-shell
pnpm check
```

`pnpm check` runs the read-only formatting check, lint, type check, unit tests, both builds and browser tests in sequence. Playwright starts isolated static previews on loopback ports 4331 and 4332. Keep those ports free. Screenshots and failure traces go to `test-results/`.

| Command             | Purpose                                                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format`       | Rewrite project code with Prettier. Preserve supplied planning files.                                                                  |
| `pnpm format:check` | Report formatting drift without edits.                                                                                                 |
| `pnpm lint`         | Run ESLint on Astro, TypeScript, TSX and configuration files.                                                                          |
| `pnpm typecheck`    | Generate Astro types and check strict TypeScript.                                                                                      |
| `pnpm test`         | Run Vitest on schemas, relationships, editions and routes.                                                                             |
| `pnpm art`          | Repaint the artwork in headless Chromium and overwrite its WebP exports. Add scene names, such as `cover-wide`, to repaint only those. |
| `pnpm test:browser` | Test existing builds with Chromium and scan files in both output directories for hidden records. Run both builds first.                |

For a manual check, disable JavaScript, open the demo, press Tab and Enter on the skip link and open a story. Use **Kembali ke daftar** and open Danau Maninjau. Its member section explains that there are no individual places yet. Switch to public preview and confirm the three detail URLs return 404.

## Stack and structure

[Astro](https://docs.astro.build/en/install-and-setup/) generates static pages. The [React integration](https://docs.astro.build/en/guides/integrations-guide/react/) renders the list at build time without client hydration. [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/) use Zod through `astro/zod`. TypeScript extends Astro’s strict preset. Local CSS, original painted WebP and SVG artwork and a bundled Nunito Latin font require no third-party requests. The [font notice](public/licenses/nunito.txt) ships with both builds.

The project uses TypeScript 6 to satisfy [Astro Check](https://www.npmjs.com/package/@astrojs/check) and [typescript-eslint](https://typescript-eslint.io/users/dependency-versions/). See [package.json](package.json) for direct versions and [pnpm-lock.yaml](pnpm-lock.yaml) for exact resolutions.

```text
art/                   Source code of the paintings and their WebP export
src/
  assets/cover/        Province cover in three compositions, both editions
  assets/demo/         Destination paintings, demo edition only
  assets/              Logo and neutral fallback SVGs
  catalog/             Record schemas, relationship checks and edition selection
  components/          Reusable region label and destination artwork
  content/             Province, category and destination JSON records
  content.config.ts    Astro collection loaders
  features/explorer/   Province cover and server-rendered directory
  layouts/             Shared Indonesian shell and navigation
  pages/               Root, province and localized detail routes
  styles/              Tokens and responsive styles
  utils/               Shared route parameters and links
tests/
  unit/                Vitest data, route and artwork checks
  browser/             Playwright journeys and output inspection
docs/singgah/          Product decisions, storyboard, asset plan and evidence
```

## Artwork

`art/` paints every scene from code with a seeded brush engine, so a scene can be edited and exported again. Scene names, delivery widths and folders are listed in `art/scenes.js`. The [asset manifest](docs/singgah/assets.md#phase-01a-paintings) records sizes and status.

`src/components/DestinationArt.tsx` looks artwork up by entry ID, never by category. An entry without its own artwork gets `neutral.svg`. Demo paintings are registered in `src/catalog/art.demo.ts`. An alias in `astro.config.mjs` resolves that file in demo mode only, so the public build never loads or emits them. Register approved artwork for published entries in `src/catalog/art.public.ts`.

## Content rules

- Keep stable IDs separate from localized slugs. Astro keys its store by file path so conflicting slugs reach validation. Destination IDs are global and slugs are unique within a province, across places and areas.
- Use one JSON file per object. Keep examples in `src/content/destinations/demo/` with `status: "demo"`. Put editorial files outside that folder, starting with `status: "draft"`. Register provinces and categories before referencing them. These two collections define the public directory structure.
- Only places can reference an area in their own province. A visible place must have a visible parent. Only a place can carry an independently verified entrance. Illustration anchors use canvas units and never supply geographic coordinates.
- Publishing requires a source with a URL, publisher and supported claim, plus a named reviewer, a completed check date and a later review deadline. Record attribution and rights evidence for each editorial media item. Editorial review remains a human responsibility.
- Omit unknown facts. Optional hours, fees, facilities, accessibility and entrances each require evidence and review dates. The current UI displays stories and sources only. Keep unpublished media out of `public/`, which Astro copies verbatim.
- Both route generators consume the same filtered catalog. For coverage and remaining work, see the [progress log](docs/singgah/progress.md).
