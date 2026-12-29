# Singgah · Architecture decision

**Proposed for Phase 01 onward.** No existing application or package manager constrains the choice. Start with pnpm, check compatible stable versions at setup and keep a lockfile. Follow the [product gates](product.md#phase-gates). No dependency is selected by version in Phase 00.

## Static pages and one explorer

Use Astro and strict TypeScript for static province, place and area routes. Render real list and detail anchors in HTML. Hydrate a single React explorer for map, list, filters, selection and preview. Keep the HTML fallback usable until the map is ready and on art failure. One shared result set avoids divergent views. Static publishing keeps hosting simple and requires a rebuild for corrections.

## Content boundary

Validate local Astro Content Collections at build time.

- **Province** owns a stable ID, localized slug, display name, scene, bounds and featured IDs.
- **Entry** owns an immutable ID, unique localized slug within its province, place/area kind, region, categories, optional parent area, story, sources, review status and media credits. Reject duplicate IDs, broken or cross-province relationships, invalid kinds and missing publication evidence.
- **Anchor** links an entry and scale to a bottom-center x/y and [art variant](assets.md). Validate bounds and references. Illustration units cannot produce latitude or longitude.
- **Entrance** is optional, place-only and separately reviewed. Require finite, in-range latitude and longitude, source, check date and review deadline. Suppress missing, invalid or stale directions. Build `https://www.google.com/maps/dir/` with `URLSearchParams`, `api=1` and `destination=lat,lng`. Never use an area centroid or request location on entry.

Review each practical fact independently with a source and dates. Omit unknown values and replace expired advice with a prompt to check with the operator. Publish only reviewed records and approved media. Filter before constructing routes, related entries, search indexes, sitemap, structured data or serialized client props. Keep demo input behind an explicit mode outside public builds. Scan outputs for leakage.

## Decisions made while building the map

- **Camera.** [camera.ts](../../src/features/explorer/camera.ts) holds pure functions for cover, bounds, zoom and framing. [useMapCamera.ts](../../src/features/explorer/useMapCamera.ts) is the only code that moves the map. This replaces the d3-zoom proposal below. The bounds depend on the open card and the first view belongs to CSS, so a library would have needed both overridden. Reconsider it if physical devices reveal gesture faults.
- **First view.** The map fills the window and everything else floats on it. `explorer.css` converts illustration units with container units, so the map is framed before scripts arrive and nothing shifts on hydration. On a phone the lake starts right below the search field. `home()` in camera.ts and `--rise` in explorer.css hold the same rule. A browser test compares both at five sizes.
- **Two scenes.** One 1760×1000 painting serves widths from 700 px, one 780×1700 painting serves phones. Every landmark has a ground point, a picture box, a press area and an outline in each. This replaces the single 1600×1000 scene, which left a phone map about 229 px tall.
- **Placement.** Scenes and landmarks live in `src/catalog/map.demo.ts` beside the artwork registry, since they describe the painting. The `anchors` field in the content schema is unused so far.
- **Points.** A place without a landmark is a `MapPoint` in [points.demo.ts](../../src/catalog/points.demo.ts). It shows the small round picture of the place, or else of its category, at the same size at every zoom. Landmarks scale with the map. Points do not.
- **Groups.** [groups.ts](../../src/features/explorer/groups.ts) is one pure function of positions, scale and room. It merges the closest pair and repeats. `spacing()` in [settle.ts](../../src/features/explorer/settle.ts) gives the room: 92 px on a phone and 78 px on a wide screen in the first view, down to 48 px from 2.1× zoom. A group belongs to the ground of its most central member. The picked place never joins a group. A group is a button, because it changes the view and leads to no page.
- **Stepping aside.** `settle()` in the same file moves a group that touches a landmark, a name or another marker to the nearest free spot on its own side of the shoreline. In the first view it also keeps clear of the controls. A single place keeps its painted ground unless a landmark or its name stands there. The shoreline and the outlines of the landmarks live in `map.demo.ts` and are illustration units like all the rest.
- **Giving way to the picked place.** While a card is open, a group without room beside the picked place waits, a landmark name under its marker stays hidden, and so does the note in the corner when it covers the marker. All come back when the card closes. The hidden name still reads aloud.
- **Names.** [names.ts](../../src/features/explorer/names.ts) looks for room around a point. The name a visitor asks for never covers another name. When one line does not fit it breaks into short lines, and only then does it go around a corner of its point. It may cover part of a neighbouring point, which still takes the press. Names that appear on their own from 1.25× zoom touch nothing at all. In a dense area that leaves some points unnamed.
- **Rest.** Groups and names follow `rest`, the camera between two gestures. A drag, a pinch or the wheel moves only the world around the markers. Regrouping on every wheel step forced a new layout of the page and dropped frames on a slowed phone.
- **Steady sizes.** Points and landmark names keep their size because each one gets its own counter-`scale` from [Explorer.tsx](../../src/features/explorer/Explorer.tsx). Never hand the zoom down as a custom property on the map. Every element on it inherits the value, so each zoom step restyled about 400 elements.
- **One order.** `explorerPlaces` sorts by region, in the order of each region's first place. The list, the search and the Tab order all use it.
- **Filters.** [filters.ts](../../src/features/explorer/filters.ts) maps every category to exactly one filter and holds the address format, `?kategori=<id>&pilih=<id>`. One filtered set feeds the map, groups, list and search. Each change is one history step and never moves the camera. A picked place always wins: a filter that leaves it out closes its card, and picking a saved place outside the filter lifts the filter.
- **One bar, two shapes.** All filters stand in one row where 964 px are free, so from 1000 px without a card and from 1440 px beside one. A container query decides. Elsewhere the same buttons open from one round button, which turns dark while a filter is on. Its spoken name says which filter and how many places.
- **Glass.** The pills over the map blur what lies behind them. That costs frames on a wide screen, so `data-moving` on the map turns them solid during a drag, a pinch or the wheel. They are solid throughout where a browser cannot blur or a visitor asks for less transparency.
- **Phone zoom.** Fingers zoom, so a phone draws only “Lihat seluruh peta”, after zooming in. “Perbesar” and “Perkecil” stay in the page and appear when the keyboard reaches them.
- **Card side.** On the wide map `frame()` in [camera.ts](../../src/features/explorer/camera.ts) tries the card on the right first. When the map cannot slide the place out from under it without a bare edge, the card stands on the left. Picking a place never zooms.
- **Card height.** On a phone the page measures the open card before the browser paints it, then moves the map so that the point stands above the card. A fixed height hid five points once the cards had pictures.
- **General scenes.** A picture is looked up by entry ID first, then by category. The second kind always carries the caption “Ilustrasi umum”. List rows and search results show the small picture of the place or its category, without a caption, because they have no room for one. `general` in [art.demo.ts](../../src/catalog/art.demo.ts) holds them, and the public registry stays empty until scenes are approved.
- **Links first.** Every landmark, list row and search result is a real link to its story. Scripts intercept plain activation and open the card.
- **No motion library.** CSS transitions cover the camera and card. Decide again when Phase 03 adds landmark responses.

- **Review dates.** Checks use the date in West Sumatra. On its review date a record is still current. The day after, [buildCatalog](../../src/catalog/validate.ts) drops an entrance and swaps practical advice for “Tanyakan ke pengelola”, so the old value never reaches the page. An overdue editorial review keeps its story. Pages are static, so expiry takes effect at the next build. A public site needs a scheduled rebuild.

## Camera and motion

Use layered SVG in one 1600×1000 logical space. Compose responsive fit with the sole d3-zoom camera. Project the same anchor through both transforms for scenery and HTML controls. Keep hit areas in CSS pixels. Recompute fit, pan limits and collisions after layout changes. Clamp translation to keep the scene reachable. A pinch or drag past a provisional 6 CSS px cancels activation. Preserve page zoom and native controls.

Use Motion for React for the panel and inner SVG groups only. Delegate camera moves to d3-zoom. Each explicit selection invalidates the previous response, including completion callbacks. Interrupt on dismissal, tab hide or reduced motion. Apply the still state synchronously on entry, history restoration and reload. Use instant CSS emphasis for hover and focus. See [timings and idle test](storyboard.md#first-jam-gadang-selection).

## Navigation and state

Store view, query, filters and selected ID in the URL. Keep camera and focus snapshots in history state. Replace search edits. Push once when opening a preview, replace on switching, and unwind that entry on close or Escape. Back restores the saved view. A fresh selection URL has no owned predecessor. Close it by clearing the selection in place. Leave browser Back native. Ignore unknown IDs and invalid filters safely. Share canonical detail URLs with a selectable link if copy fails.

Save only stable IDs in versioned localStorage. Validate reads and catch blocked, malformed or full storage. Fall back to session memory with an honest Indonesian notice. Explain device-only persistence.

## Cost, checks and extension

Detailed SVG paths, large textures, hydration and repeated label measurements risk slow mobile use. Flatten static paint where useful, batch geometry reads and defer detail media. Measure against the [cold-load target](product.md#phase-gates). Use Vitest for schema, publication, coordinates, transforms, history and storage. Use Playwright for both build modes, touch, keyboard, fallback, navigation and idle checks. Review contrast and silhouettes by eye.

Add a second province through its own record, scene, anchors and reviewed entries. Generate the same localized route patterns and reuse the explorer. Keep province-specific art and geography out of interaction logic.
