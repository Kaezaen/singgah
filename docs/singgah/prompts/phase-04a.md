# Claude Code prompt · Phase 04A, a map full of places

Paste everything below the line into Claude Code, opened in `D:\Project\Singgah`.

---

Work on **Phase 04A** of Singgah only. Read `CLAUDE.md`, `docs/singgah/progress.md`, `docs/singgah/research/sumatera-barat-places.md`, `docs/singgah/research/point-placement.json` and `docs/singgah/assets.md` first. Look at the four concept images in `docs/singgah/evidence/phase-04a-concept/`. Inspect `git status` and the last commits. Report anything that differs from this brief before you edit.

## Outcome

Adit wants the map to hold both famous and little-known places. With this many, a large miniature for each would bury the map. The five existing landmarks become smaller anchors. Every other place is a small painted **point** in the same art style. Picking a point opens the same card as picking a landmark.

The concept images were made by overlaying the real points on the running demo. They show the intended look and density. They are not a specification of pixels.

## Scope

1. **Data.** Move the 72 drafts into `src/content/destinations/demo/` with `status: "demo"`. Keep copy, sources and order. Do not add hours, fees, coordinates or photographs.
2. **Landmarks.** Scale the five miniatures to about 62% of their present size around their ground points, including hit and ring boxes. Hit boxes stay at least 44×44 CSS px.
3. **Points.** `art/atlas/pins.js` already paints 13 category points and a songket ring for groups. Register them in `art/scenes.js`, export them at 1x, 2x and 3x for a 44 px marker and resolve them by category. Repaint any that Adit rejects. Add a point type to `src/catalog/map.ts` beside `Landmark`, with one ground point per scene. Start from `point-placement.json` and adjust by eye. Coast points stay on the coast, island points in the sea and land points on land.
4. **Groups.** When two markers would sit closer than one tap target, merge the closest pair and repeat. Show the count as HTML text inside the ring. Picking a group zooms until it splits. If it cannot split at the closest zoom, open the list filtered to its members. Write this as one pure function of positions, zoom and marker size, with unit tests for order independence, exact boundaries and the five viewport sizes. Recompute after zoom or resize, never during a drag.
5. **Names.** At rest only the five landmarks show names. A point shows its name on hover, on keyboard focus, when selected and when zoomed in with free space. Names never cover another marker, name or control.
6. **Card pictures.** Paint one wide scene per category for cards and story pages of places without their own painting. Caption it “Ilustrasi umum” so nobody takes it for the real place. Keep looking up specific art by entry ID first. This extends the rule in `DestinationArt.tsx`. Never show a specific landmark for another place.
7. **List and search.** All 77 entries appear in **Daftar** and search. Group the list by region. Keep the list usable without JavaScript. Without JavaScript, points may be hidden below 700 px as long as the list is reachable.

## Art direction

Adit named [EduSolo](https://edusolo.vercel.app/) as a reference for feeling. Take from it: one bold object per picture, clear silhouettes, strong contrast and a cheerful tone. Do not copy its drawings, layout, blue and yellow palette or characters. Singgah stays a painted map.

## Out of scope

Landmark responses (Phase 03), category filter buttons (Phase 04B), directions, publishing, new dependencies, individual paintings for the 72 places and the public cover.

## Acceptance

- At 360×800, 390×844, 768×1024, 1024×768 and 1440×900, every marker in the first view opens the right card or splits its group by tap, click and keyboard.
- No marker or name covers a landmark name or a control in the first view. Extend the hit test in `tests/browser/explorer.spec.ts`.
- At 1440×900 all 77 places are visible without groups, or the report explains why not.
- A group has an accessible name such as “3 tempat, termasuk Pantai Gandoriah”. Tab order follows the list order, and focus survives a split.
- Dragging and zooming stay smooth with 77 entries. Record a performance trace of one drag on a 4x slowed CPU and report long tasks.
- The map stays still until the visitor acts. Both idle windows pass. Reduced motion applies zooms at once.
- Cold transfer of the demo map on a 390 px phone at 3x stays under 1.5 MB. It was 1,137,950 B in Phase 02.
- The public build contains no demo record, painting or name.
- `pnpm check` passes. Update counts that name five places, 35 paintings or draft files because the scope changed, never to hide a failure.

## Work order

Show Adit steps 2 and 3 as captures at 1440 and 390 px before starting step 4. His eye decides the size and look of the points.

## Evidence and handoff

Save captures in `docs/singgah/evidence/phase-04a/`. Update `progress.md`, `assets.md`, `architecture.md`, `README.md` and the research note. Report in Indonesian with PASS, PARTIAL or BLOCKED. Do not commit until Adit agrees.
