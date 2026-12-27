# Claude Code prompt · Phase 04A, less familiar places

Paste everything below the line into Claude Code, opened in `D:\Project\Singgah`.

---

Work on **Phase 04A** of Singgah only. Read `CLAUDE.md`, `docs/singgah/progress.md`, `docs/singgah/research/sumatera-barat-places.md` and `docs/singgah/assets.md` first. Inspect `git status` and the last commits. Report anything that differs from this brief before you edit.

## Outcome

Adit approved the illustrated map but finds the five places too familiar. A visitor opening the demo should spot places they have not heard of and open a card for each one.

## Scope

Add six researched drafts to the **demo** edition, keeping the five existing landmarks.

| Place | ID | Silhouette | Rough position, north up |
| --- | --- | --- | --- |
| Menhir Maek | `sumbar-menhir-maek` | Cluster of leaning standing stones, one with a fern-shoot carving | North-east |
| Danau Tarusan Kamang | `sumbar-danau-tarusan-kamang` | Shallow lake, half water and half meadow | North, just north of Jam Gadang |
| Air Terjun Nyarai | `sumbar-air-terjun-nyarai` | Low waterfall into a rock pool in forest | West, inland from the coast, south of Danau Maninjau |
| Lubang Mbah Soero | `sumbar-lubang-mbah-soero` | Arched mine entrance in a hillside | East of centre |
| Danau Kembar Alahan Panjang | `sumbar-danau-kembar-alahan-panjang` | Two lakes with tea rows between them | South of centre |
| Candi Padang Roco | `sumbar-candi-padang-roco` | Low square brick temple base near a wide river | South-east |

1. Move each JSON file into `src/content/destinations/demo/` and set `status` to `demo`. Continue `order` after 5. Keep the copy and sources. Do not add hours, fees, coordinates or photographs.
2. Paint a `mark`, `card` and `story` scene for each in `art/atlas/` with the existing brush kit, light direction and palette. Register them in `art/scenes.js`, `src/catalog/art.demo.ts` and `src/catalog/map.demo.ts`. Give each a ground point in both the wide and the tall scene.
3. Repaint scenery where a landmark needs ground. Keep the shape of the coast and the positions of the five existing landmarks unless a collision forces a change. Explain any move.
4. Eleven labels will not fit on a phone. Show a label only where it has room and prefer the less familiar places. Every landmark stays pickable, keeps its accessible name and appears in **Daftar**. Labels return as the visitor zooms in. Decide this in one pure, tested function.

## Out of scope

Landmark responses (Phase 03), category filters, clusters, directions, publishing, new dependencies and the public cover. Leave the other 14 drafts alone.

## Acceptance

- Eleven landmarks open the right card by tap, click and keyboard at 360×800, 390×844, 768×1024, 1024×768 and 1440×900.
- No visible label overlaps another label or a control in the first view at those sizes. Extend the existing hit test in `tests/browser/explorer.spec.ts`.
- Each landmark is recognisable at the size it has on a 390 px phone. Look at the captures yourself and repaint what fails.
- The map stays still until the visitor acts. The two idle windows still pass.
- Cold transfer of the demo map on a 390 px phone at 3x stays under 1.5 MB. It was 1,137,950 B before this phase.
- The public build contains no demo or draft record, painting or name.
- `pnpm check` passes. Update test counts that name five places or 35 paintings because the scope changed, never to hide a failure.

## Evidence and handoff

Save captures in `docs/singgah/evidence/phase-04a/`. Update `progress.md`, `assets.md`, `README.md` and the research note. Show Adit the 1440 and 390 px landing captures before calling the art finished. Report in Indonesian with PASS, PARTIAL or BLOCKED. Do not commit until Adit agrees.
