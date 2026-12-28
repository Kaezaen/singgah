# Singgah · Progress

Use the [acceptance criteria](product.md#phase-gates) to judge each phase. **PASS** here covers only the work named in that row.

| Phase | Status | Evidence or next proof |
| --- | --- | --- |
| 00 · Planning | PASS | [Brief](product.md), [storyboard](storyboard.md), [manifest](assets.md), [architecture](architecture.md) and [repository guidance](../../AGENTS.md). See checks below. |
| 01 · Foundation | PASS | [Setup and commands](../../README.md), [validation](../../src/catalog/validate.ts), [unit tests](../../tests/unit/catalog.test.ts) and [browser journeys](../../tests/browser/navigation.spec.ts). See Phase 01 evidence below. |
| 01A · Illustration and colour | Closed | Adit found the first result short of the concept. The atlas style that followed was approved on 27 December and replaced its destination paintings. |
| 02 · Map | PARTIAL | Every automated check passed. A physical phone, other browser engines and a cultural review are open. See Phase 02 evidence below. |
| 04A · Points | PARTIAL | Steps 1 to 5 and 7 done: points, groups, names, grouped list. Step 6, the card pictures, waits for Adit's eye on two new points. See Phase 04A evidence below. |
| 03 · Response | Not started | Interaction captures, [idle traces](storyboard.md#idle-test), reduced-motion checks and a blank five-person study sheet. |
| 04 · Visit | Started early | Shared search and list results, saves and groups exist. Category filters, sharing and reviewed entrances remain. |
| 05 · Beta | Research started | [Seventy-two places](research/sumatera-barat-places.md) from search excerpts, demo only. None is verified. |
| 06 · Readiness | Not started | Separate demo/public reports, transfer measurements and release recommendation. |

## Phase 00 inspection

- Read both revision 02 guides and inspected the 1586×992 reference. The original tree contained only those three files. No existing repository instructions, app, manifest, lockfile or stack conflict.
- `Get-ChildItem -Force -Recurse` inventoried the tree. `git status --short --branch` reported no Git repository. `node --version` returned v22.19.0. The installed pnpm package manifest reports 11.11.0. These observations do not pin future versions.
- Compared all five documents and repository guidance against the two guides. The reference combines five objects with a selected Jam Gadang. The default explorer starts still, unselected and closed. An explicit selection URL opens settled. Only activation can start a landmark response.
- Clarified the manifest after review. Phase 01 reserves the map region. Phase 02 first implements three miniatures. Offshore Mentawai is scenery until Phase 04. The five-object concept includes two areas, which do not count toward the 12-place beta. No remaining conflict found.
- `Get-FileHash -Algorithm SHA256` recorded the baseline. An inline Python check confirmed all three originals unchanged, only six new Markdown files, 35 valid local links including section targets, complete phase rows and aligned sketch frames. Both camera rectangles and all five proposed anchors passed arithmetic checks. Label fit still needs runtime testing.
- No application, dependency installation, Git initialization, commit, push or deployment. No runtime, device, usability, source or license verification performed.

## Phase 01 evidence

Initialized Git on `main` with no commit or remote. Preserved the reference and planning files. Added a static Astro shell, server-rendered React directory, localized detail pages, inline source links, a reserved map region, original decorative SVGs, shared design tokens and locally served Nunito. No map or animation packages were added.

The [Astro installation guide](https://docs.astro.build/en/install-and-setup/) requires a newer runtime than the host's Node 22.19.0. The [pnpm runtime setting](https://pnpm.io/package_json#devenginesruntime) pins Node 24.24.0 locally. TypeScript 6.0.3 fits Astro Check and the [typescript-eslint support range](https://typescript-eslint.io/users/dependency-versions/). Exact versions are in the [manifest](../../package.json) and [lockfile](../../pnpm-lock.yaml).

| Check | Observed result |
| --- | --- |
| `pnpm install --frozen-lockfile`, `pnpm exec node --version`, `pnpm list --depth 0` | Install passed with unchanged lockfile hash. Local Node v24.24.0. |
| `pnpm dev`, `pnpm dev:demo` | HTTP 200 on the province route in both modes. Empty directory by default, three working links in demo. |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed after formatting one multiline call. Astro Check found zero errors, warnings or hints. |
| `pnpm test` | 35 Vitest checks passed, including duplicate IDs and slugs, area membership, publication evidence, coordinate bounds and isolation. |
| `pnpm build:demo`, `pnpm build` | Five demo pages and two public pages including the root redirect. The public build contains zero destination detail pages. |
| Temporary draft probe | Built both editions with a unique draft and scanned all 7 public and 10 demo output files for its markers. No matches. Removed the probe and rebuilt. |
| `pnpm test:browser` | 8 Playwright checks passed. Visited all three stories without JavaScript at four sizes. Checked keyboard focus, Back, touch, blocked cover artwork, empty states and HTTP 404 for demo URLs on public preview. [Output scan](../../tests/browser/output.spec.ts) found no hidden record markers. |

The first dual preview hit Astro's single-preview lock. Playwright now owns two foreground previews on separate ports. Browser inspection also exposed an overlap between the sky decoration and text at intermediate widths. Adjusted framing and rechecked 640 and 960 px.

**Full-page captures from emulated Chromium viewports.** [360×800](evidence/phase-01/province-360.png), [390×844](evidence/phase-01/province-390.png), [768×1024](evidence/phase-01/province-768.png), [1440×900](evidence/phase-01/province-1440.png), [place](evidence/phase-01/jam-gadang-1440.png), [area](evidence/phase-01/danau-maninjau-390.png), [coast](evidence/phase-01/pantai-air-manis-360.png) and [public directory](evidence/phase-01/public-390.png). No physical-device or cross-engine checks.

**Editorial boundary.** The three demo records use original Indonesian copy based on Indonesia Travel pages for [Jam Gadang](https://www.indonesia.travel/id/id/destination/sumatra/west-sumatra/jam-gadang), [Danau Maninjau](https://www.indonesia.travel/id/id/destination/sumatra/west-sumatra) and [Pantai Air Manis](https://www.indonesia.travel/id/id/travel-ideas/heritage/wisata-one-day-trip-di-kota-padang-yuk-coba). The provincial lake link in the plan timed out. The demo omits that link and the viewpoint claim. No operational facts, GPS coordinates, editorial approvals or third-party destination media were added.

**Assets.** The original [cover](evidence/phase-01/artwork/pesisir.svg), [mark](evidence/phase-01/artwork/mark.svg) and decorative category art are static interface illustrations. The map scene, selectable miniatures, verified entrance data and publication media are still outstanding. The font notice is included in both builds.

## Phase 01A evidence

Replaced the Phase 01 palette, heading weights and vectors with the calmer blue, green and ivory direction and four original scenes: the province cover, Jam Gadang, Danau Maninjau and Pantai Air Manis. Copy, links, sources, content status and routes are unchanged. No map engine, motion, hydration, font or runtime dependency was added. Files, dimensions, bytes and provenance are in the [asset manifest](assets.md#phase-01a-paintings).

Paintings resolve by stable entry ID through [DestinationArt.tsx](../../src/components/DestinationArt.tsx). Entries without a painting get a neutral landscape. The destination registry is empty outside demo mode.

| Check | Observed result |
| --- | --- |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed. Astro Check found zero errors, warnings or hints. |
| `pnpm test` | 38 Vitest checks passed. Two entries sharing a category resolve to different paintings, and an unknown entry gets the neutral landscape. |
| `pnpm build:demo`, `pnpm build` | Five demo pages and two public pages. Public output holds the six cover files and no destination painting, by file hash, name and inline data. |
| `pnpm test:browser` | 12 Playwright checks passed. The missing-art test now blocks every image request on phone and desktop, then follows the links without JavaScript. |
| Dev server in demo and default mode | Three painted cards in demo. Empty directory with the cover by default. |
| `pnpm art`, twice | All 18 files byte for byte identical. An earlier export of `cover-mid` differed, so each scene now paints in a fresh page. Builds, tests and captures were repeated afterwards. |
| 30 views, five pages at 360, 390, 640, 768, 960 and 1440 px | No horizontal overflow, clipped text or animation. The Jam Gadang roof stays inside the frame and clear of the badge in every measured view. |
| 200% text at 360, 768 and 1440 px on four pages | No horizontal overflow. |
| Contrast behind cover text, lowest sampled pixel | Heading 7.68:1 or better, note 6.84:1 or better, including 200% text. |

**Transfer.** The demo province page moved 154,851 B on a 390 px phone at 1x and 368,071 B at 3x, 179,055 B on a 1440 px desktop at 1x and 393,034 B at 2x. Measured on an uncompressed local server with a cold cache, below the 1.5 MB target. Loading speed was not measured.

**Fixed along the way.** The painting first covered the cover heading while visibility checks still passed. A browser test now checks which element is on top at every size.

**Full-page captures from emulated Chromium viewports.** Before and after: [390](evidence/phase-01a/before-after-390.png), [1440](evidence/phase-01a/before-after-1440.png). Province: [360](evidence/phase-01a/province-360.png), [390](evidence/phase-01a/province-390.png), [640](evidence/phase-01a/province-640.png), [768](evidence/phase-01a/province-768.png), [960](evidence/phase-01a/province-960.png), [1440](evidence/phase-01a/province-1440.png). Stories: [Jam Gadang](evidence/phase-01a/jam-gadang-1440.png), [Danau Maninjau](evidence/phase-01a/danau-maninjau-1440.png), [Pantai Air Manis](evidence/phase-01a/pantai-air-manis-1440.png). States: [200% text](evidence/phase-01a/province-360-text-200.png), [blocked art](evidence/phase-01a/province-390-art-blocked.png), [public directory](evidence/phase-01a/public-390.png). No physical-device or cross-engine checks.

**Preserved.** Phase 01 captures are untouched. Its five vectors and the replaced `CategoryArt.tsx` are kept byte for byte in [evidence/phase-01/artwork](evidence/phase-01/artwork/).

**Open for this phase.** Adit has not reviewed the look. The corrected blue-ocean concept image was not supplied, so nothing was compared against it. The Rumah Gadang, Jam Gadang, boats and landscapes have had no cultural or site review. The [brief](product.md) and [AGENTS.md](../../AGENTS.md) still describe a turquoise sea, while Phase 01A asked for ocean blue.

## Phase 02 evidence

Adit chose the illustrated map as the landing page, with a card only after a place is picked, and approved the interactive prototype. This phase installs it in the demo edition. The public edition still shows its cover and empty directory. The previous state is the first commit in this repository.

- **Map.** Drag, pinch, wheel, zoom buttons and a full view. Five landmarks with one card at a time. The camera moves only as far as needed and returns on closing.
- **Address.** `?pilih=<id>` opens a place without motion. Back closes the card.
- **List, search and saves.** All three lead to the same card. Saves stay on the device and tolerate blocked storage.
- **Stories.** Added Istano Basa Pagaruyung and Kepulauan Mentawai as demo records, each supported by an Indonesia Travel page. The card expands to the story and links to the full page. Hours and fees read “Belum diverifikasi” until someone verifies them.
- **Without scripts or pictures.** The map, labels, list and links still work.

| Check | Observed result |
| --- | --- |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed with zero errors, warnings or hints. |
| `pnpm test` | 109 Vitest checks passed, including the camera at eight sizes, landmark layout, storage and evidence wording. |
| `pnpm build:demo`, `pnpm build` | Seven demo pages and two public pages. No atlas painting or demo record in public output. |
| `pnpm test:browser` | 30 Playwright checks passed at 360, 390, 768, 1024 and 1440 px. |
| Idle test | No visible change in two 10-second windows, before and after a selection. No running animation. Reduced motion moves nothing. |
| `pnpm art` | Destination and map files repeat byte for byte in the same browser. |

These ran on Linux with Node 24.24.0 and Chromium from Playwright's cache rather than the pinned build. `cover-phone` came out slightly different there, so the existing cover files were kept.

**Transfer.** Cold load of the demo map with uncompressed text: 1,137,950 B on a 390 px phone at 3x, 846,042 B at 2x, 650,612 B on a 1440 px desktop at 1x and 1,290,014 B at 2x. Below the 1.5 MB target. Opening a card adds 22 to 62 KB. Loading speed was not measured.

**Fixed along the way.** The click area of Pantai Air Manis covered part of the Istano Basa Pagaruyung label. A test now checks what every visible label would open.

**Captures from emulated Chromium.** [Landing 1440](evidence/phase-02/landing-1440.webp), [landing 390](evidence/phase-02/landing-390.webp), [landing 768](evidence/phase-02/landing-768.webp), [Jam Gadang 1440](evidence/phase-02/jam-gadang-1440.webp), [Istano 1440](evidence/phase-02/istano-1440.webp), [Pantai Air Manis 390](evidence/phase-02/pantai-air-manis-390.webp), [Mentawai 360](evidence/phase-02/mentawai-360.webp), [blocked art](evidence/phase-02/art-blocked-390.webp), [story page](evidence/phase-02/story-istano-1440.webp).

**Known gaps.** On an upright tablet two landmarks start partly outside the first view. With text at 200% on a small phone, labels crowd each other. The public cover keeps the older style.

## After Phase 02 · Corrections and research

- **Palace.** Istano Basa Pagaruyung now has eleven gonjong instead of seven, on the map, card and story page.
- **Dates.** A check dated today is accepted from midnight WIB. Overdue directions and advice are withheld. See [review dates](architecture.md#decisions-made-while-building-the-map).
- **Places.** Adit found the five places too familiar, then asked for famous ones that were still missing. Seventy-two drafts now cover all 19 regencies and cities in 13 categories. They were not visible anywhere at that time.
- **Points.** With this many places, Adit chose small painted points over large miniatures. A concept overlays 13 category points on the running demo: [desktop](evidence/phase-04a-concept/desktop.webp), [zoomed](evidence/phase-04a-concept/zoom.webp), [phone](evidence/phase-04a-concept/phone.webp), [points](evidence/phase-04a-concept/points.webp). The overlay is a picture, not working code.

| Check | Observed result |
| --- | --- |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed with zero errors, warnings or hints. |
| `pnpm test` | 186 Vitest checks passed. New ones cover both date faults and every draft. |
| `pnpm build:demo`, `pnpm build` | Seven demo pages and two public pages, unchanged. |
| `pnpm test:browser` | 30 Playwright checks passed. The output scan searched both editions for all 72 drafts and found none. |

Same Linux setup as Phase 02. Not run on Adit's Windows machine. One browser run failed the public directory test while a leftover preview server was still running. Its cause was not isolated. The test passed alone and in two full runs after that server was stopped.

## Phase 04A evidence, steps 1 to 3

The [brief](prompts/phase-04a.md) asks Adit to judge the points before groups are built, so work stopped there.

- **Data.** All 72 drafts are demo records. A comparison of every file found only the status changed.
- **Miniatures.** Five landmarks at 62% around unchanged ground points. Click areas are at least 44×44 px.
- **Points.** Thirteen category paintings at 44 px. A point shows its name on hover, focus and selection and opens the same card as a landmark.
- **Placement.** In the wide scene seven starting points for land or coast lay in the water and eleven touched a landmark name or a boat, 16 in all. Positions were relaxed against the painted coast, then checked by eye.
- **Card side.** Places in the far east open their card on the left. Before that, 18 points left up to 386 px of empty map beside the card at 1440 px.

| Check | Observed result |
| --- | --- |
| Baseline on Adit's Windows machine, before any edit | Everything passed: 186 unit and 30 browser tests. |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed with zero errors, warnings or hints. |
| `pnpm test` | 201 Vitest checks passed. |
| `pnpm build:demo`, `pnpm build` | 79 demo pages and two public pages. No demo record, painting or name in public output. |
| `pnpm test:browser` | 34 Playwright checks passed. |
| 1440×900 | All 77 places visible without groups. No point covers another tap target, a name or a control. |
| All 77 cards opened at 360, 390, 768 and 1440 px | No clipped name, no name under the card, no gap in the painting. |

**Transfer.** Cold load of the demo map with uncompressed text: 1,246,183 B on a 390 px phone at 3x, 925,272 B at 2x, 849,342 B on a 1440 px desktop at 1x and 1,518,734 B at 2x. The phone target holds. A 2x desktop is just above 1.5 MB. The page itself grew to 190 KB, about 28 KB with gzip.

**Captures from emulated Chromium.** [Map 1440](evidence/phase-04a/points-1440.webp), [map 390 before groups](evidence/phase-04a/points-390-before-groups.webp), [close-up with a name](evidence/phase-04a/points-closeup.webp), [card on the left](evidence/phase-04a/card-east-1440.webp), [card 390](evidence/phase-04a/card-390.webp).

## Phase 04A evidence, steps 4, 5 and 7

Adit approved the size and look of the points and miniatures on 28 December 2026. He asked for two more categories, for names that never cover a landmark name, and to see the new points before any card scene is painted. Work stopped there, so step 6 is not started.

- **Categories.** “Satwa” with a sea turtle for Konservasi Penyu Pariaman and Pulau Belibis. “Bangunan bersejarah” with a colonial facade for Jembatan Siti Nurbaya, Benteng Fort de Kock and Kota Tua Padang. The 14 earlier files kept their hashes.
- **Groups.** On a 390 px phone 72 points become 25 markers, 20 of them groups. None are needed at 768×1024 and 1440×900. At 1024×768 there are 21 groups. Every group splits within the zoom limit from 320 px up. The largest needs four presses to reach a single place. At 300 px some stay together and open the list with their members.
- **Names.** The two overlaps Adit reported are gone. Resting names appear from 1.25× zoom.
- **List.** Grouped by region with the point of each category as its picture. It holds all 77 places without scripts.
- **Positions.** Four points moved a little on the phone map, because three slid under Danau Maninjau or Pantai Air Manis at 360 px: Ngarai Sianok, Lobang Jepang, Janjang Koto Gadang and Pulau Cubadak.

| Check | Observed result |
| --- | --- |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed with zero errors, warnings or hints. |
| `pnpm test` | 226 Vitest checks passed. New ones cover order independence, the exact boundary, five view sizes, splitting and name placement. |
| `pnpm build:demo`, `pnpm build` | 79 demo pages and two public pages. No demo record, painting or name in public output. |
| `pnpm test:browser` | 61 Playwright checks passed. Every marker in the first view opened its card or split at 360, 390, 768, 1024 and 1440 px, by touch or pointer and by keyboard. |
| Both reported name overlaps | With the rule switched off, the new tests failed on exactly these two pairs. With it on, they pass. All 72 points were also picked at 390 and 1440 px without covering a landmark name. |
| Drag on a 4x slowed CPU, 390 px at 3x and 1440 px | No long task. The 95th percentile frame took 16.8 ms. |
| Wheel zoom on the same slowed CPU | Not fully smooth. Two tasks of 50 and 56 ms at 390 px, nine of 55 to 73 ms at 1440 px. |

**Expected counts changed with the scope.** Paintings went from 77 to 83. Tab now follows the regions, so its test expects Kota Bukittinggi first. The navigation test waits for lazy pictures, which the load event does not cover. Browser tests run fully in parallel.

**Transfer.** Cold load with uncompressed text: 1,297,885 B on a 390 px phone at 3x, 969,768 B at 2x, 884,631 B on a 1440 px desktop at 1x and 1,558,703 B at 2x. The phone target holds. The page is 212 KB, about 30 KB with gzip.

**Captures from emulated Chromium.** [New points](evidence/phase-04a/new-points.webp), map at [360](evidence/phase-04a/groups-360.webp), [390](evidence/phase-04a/groups-390.webp), [768](evidence/phase-04a/map-768.webp), [1024](evidence/phase-04a/groups-1024.webp) and [1440](evidence/phase-04a/map-1440.webp), [after a split](evidence/phase-04a/split-390.webp), names when zoomed at [390](evidence/phase-04a/names-390.webp) and [1440](evidence/phase-04a/names-1440.webp), the reported names at [390](evidence/phase-04a/name-390.webp) and [1440](evidence/phase-04a/name-1440.webp), list at [390](evidence/phase-04a/list-390.webp) and [1440](evidence/phase-04a/list-1440.webp).

**Known gaps.**

- Cards and story pages of the 72 places have no picture until step 6.
- At 1440 px the name of 21 points covers part of a neighbouring point while it is hovered. The brief asks for none. The neighbour still takes the press.
- Kepulauan Mentawai has the region “Samudra Hindia” and four other places have “Kabupaten Kepulauan Mentawai”, so the list shows them apart. The records were left as they are.
- “Hutan dan satwa” now overlaps with “Satwa”. Category names are not shown yet. Settle it before the filters of Phase 04B.
- Five points in the far south of the phone map can rise only 190 px above the bottom, so a taller card with a picture could cover them.
- No physical phone, other browser engine or cultural review.

## Open work

- Who will supply original art, review cultural details and document permissions? Use labeled demo stand-ins while these are pending.
- Which entrances and area members can an editor substantiate? Hold directions and unsupported claims until reviewed. Confirm beta coverage from evidence. Domain and trademark availability remain unchecked.
- Validate proposed framing, anchors and drag threshold on small screens. Collect actual task observations after Phase 03 before expanding the art.

**Next task.** Adit judges the turtle and the facade. Then step 6 of [Phase 04A](prompts/phase-04a.md): one wide scene per category for cards and story pages, captioned “Ilustrasi umum”. Phase 04B adds category filters. Phase 03 follows, so responses are designed once for the full set. Meanwhile, let two or three people try the map on their own phones.
