# Singgah · Progress

Use the [acceptance criteria](product.md#phase-gates) to judge each phase. **PASS** here covers only the work named in that row.

| Phase | Status | Evidence or next proof |
| --- | --- | --- |
| 00 · Planning | PASS | [Brief](product.md), [storyboard](storyboard.md), [manifest](assets.md), [architecture](architecture.md) and [repository guidance](../../AGENTS.md). See checks below. |
| 01 · Foundation | PASS | [Setup and commands](../../README.md), [validation](../../src/catalog/validate.ts), [unit tests](../../tests/unit/catalog.test.ts) and [browser journeys](../../tests/browser/navigation.spec.ts). See Phase 01 evidence below. |
| 01A · Illustration and colour | Closed | Adit found the first result short of the concept. The atlas style that followed was approved on 27 December and replaced its destination paintings. |
| 02 · Map | PARTIAL | Every automated check passed. Adit has since opened the map on an iPhone 17, see Phase 04C. Automated checks in other browser engines and a cultural review are open. See Phase 02 evidence below. |
| 04A · Points | PASS, one exception | All seven steps are built, every automated check passes and Adit approved the points and the 15 scenes. He accepted that 21 hovered names cover part of a neighbouring point at 1440 px. See [the closing note](#phase-04a-closed) below. |
| 04B · Filters | PASS for the filters | All five steps are built. Adit never judged the four new scenes. Phase 04C replaced them. See Phase 04B evidence below. |
| 04C · Painted 2D atlas | PASS | Adit's own map and landmarks, the light glass controls and the card with the large picture. Every point of the brief is met in emulated Chromium. Adit approved the phase on 29 December 2026 and saw the same result on his iPhone 17. See Phase 04C evidence below. |
| 04D · Facts and directions | PASS | Eleven records show a rule, hours, prices or an entrance with their source and date, and five of them offer “Buka rute”. Adit tried the search and all five routes on his iPhone 17. See Phase 04D evidence below. |
| 03 · Response | Not started | Interaction captures, [idle traces](storyboard.md#idle-test), reduced-motion checks and a blank five-person study sheet. |
| 04 · Visit | Started early | Shared search and list results, saves, groups, category filters, checked facts for eleven records and directions to five entrances exist. Sharing and the entrances of the other 36 places remain. |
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
| Wheel zoom on the same slowed CPU | Not fully smooth. Nine tasks of 55 to 73 ms at 1440 px. The two tasks first noted at 390 px were a lucky run. See step 6 for the repeat. |

**Expected counts changed with the scope.** Paintings went from 77 to 83. Tab now follows the regions, so its test expects Kota Bukittinggi first. The navigation test waits for lazy pictures, which the load event does not cover. Browser tests run fully in parallel.

**Transfer.** Cold load with uncompressed text: 1,297,885 B on a 390 px phone at 3x, 969,768 B at 2x, 884,631 B on a 1440 px desktop at 1x and 1,558,703 B at 2x. The phone target holds. The page is 212 KB, about 30 KB with gzip.

**Captures from emulated Chromium.** [New points](evidence/phase-04a/new-points.webp), map at [360](evidence/phase-04a/groups-360.webp), [390](evidence/phase-04a/groups-390.webp), [768](evidence/phase-04a/map-768.webp), [1024](evidence/phase-04a/groups-1024.webp) and [1440](evidence/phase-04a/map-1440.webp), [after a split](evidence/phase-04a/split-390.webp), names when zoomed at [390](evidence/phase-04a/names-390.webp) and [1440](evidence/phase-04a/names-1440.webp), the reported names at [390](evidence/phase-04a/name-390.webp) and [1440](evidence/phase-04a/name-1440.webp), list at [390](evidence/phase-04a/list-390.webp) and [1440](evidence/phase-04a/list-1440.webp).

**Known gaps.**

- At 1440 px the name of 21 points covers part of a neighbouring point while it is hovered. The brief asks for none. The neighbour still takes the press.
- Kepulauan Mentawai has the region “Samudra Hindia” and four other places have “Kabupaten Kepulauan Mentawai”, so the list shows them apart. The records were left as they are.
- “Hutan dan satwa” now overlaps with “Satwa”. Category names are not shown yet. Settle it before the filters of Phase 04B.
- No physical phone, other browser engine or cultural review.

## Phase 04A evidence, step 6

Adit approved both new points on 28 December 2026 and asked for step 6 only.

- **Scenes.** Fifteen [general scenes](evidence/phase-04a/category-scenes.webp), one per category, in the style of the landmark cards. The 83 earlier files kept their hashes.
- **Where they show.** The cards and story pages of the 72 places without a painting, always with the caption “Ilustrasi umum”. The five landmarks keep their own paintings without it. List rows keep the small category point.
- **Cards on a phone.** With a picture the cards measure 211 to 299 px. A fixed height then hid five southern points by up to 71 px. The map now uses the measured height. Five points moved up on the phone map: Saribu Rumah Gadang, Geyser Sapan Maluluang, Kawasan Mandeh, Pantai Carocok Painan and Bukit Langkisau.

| Check | Observed result |
| --- | --- |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed with zero errors, warnings or hints. |
| `pnpm test` | 236 Vitest checks passed. New ones cover a scene and a point for every category, the fallback without a scene, and the shortest and tallest phone card. |
| `pnpm build:demo`, `pnpm build` | 79 demo pages and two public pages. No demo record, painting or name in public output. |
| `pnpm test:browser` | 64 Playwright checks passed. |
| All 77 cards at 360, 390, 768, 1024 and 1440 px | Every card has a picture. No point or name lies under a card. |
| All 77 story pages | Five show their own painting, 72 the captioned scene of their category. No sideways scroll at 360, 390 and 768 px. |
| `pnpm art` for all 30 exports, twice | Byte for byte identical. |
| Drag at 390 px on a 4x slowed CPU | The 95th percentile frame took 16.8 ms. Some runs show one task of 60 to 88 ms when the drag ends. |
| Wheel zoom at 390 px on the same CPU | Five to 23 tasks of 50 to 121 ms for 24 steps. A build of the committed version gave 12 and 24, so step 6 did not slow it. |

**Expected counts changed with the scope.** Paintings went from 83 to 143. The navigation test now waits for the page to load before it measures the width, because the address changes before the styles arrive.

**Transfer.** Cold load with uncompressed text: 1,303,453 B on a 390 px phone at 3x, 975,336 B at 2x, 890,199 B on a 1440 px desktop at 1x and 1,564,271 B at 2x. The phone target holds. No scene loads with the map. Opening a card adds one of 15 to 27 KB, or 43 to 83 KB on a sharp desktop screen.

**Captures from emulated Chromium.** Card at [390](evidence/phase-04a/general-card-390.webp) and [1440](evidence/phase-04a/general-card-1440.webp), [a southern place on a phone](evidence/phase-04a/general-card-south-390.webp), story at [390](evidence/phase-04a/general-story-390.webp) and [1440](evidence/phase-04a/general-story-1440.webp).

**Known gaps.** The gaps listed under steps 4, 5 and 7 remain. Wheel zoom was fixed afterwards, see below. On a phone held sideways, at 844×390, the names of Danau Kembar and Kebun Teh Alahan Panjang slide partly under the card.

## Phase 04A evidence, smoother zoom

Adit approved the 15 scenes on 28 December 2026 and asked for the zoom to be fixed.

**Cause.** The map handed its zoom down as a custom property, so the browser restyled every element on it at each step. **Fix.** Each point, group and landmark name now gets its own scale. The rest of the map is left alone.

Measured on a 4x slowed CPU, before and after in turn, two rounds of 48 steps each. A long task takes over 50 ms.

| Gesture | Before | After |
| --- | --- | --- |
| Pinch at 390 px, 3x | 27 long tasks in 96 steps, worst 67 ms. 95th percentile frame 50 ms. | None. 17 ms. |
| Wheel at 1440 px | 6 long tasks in 96 steps, worst 59 ms. 95th percentile frame 33 ms. | None. 17 ms. |
| Zoom button at 390 px | 7 long tasks in 8 presses, worst 72 ms. | 3, worst 60 ms. |
| Zoom button at 1440 px | 6 long tasks in 8 presses, worst 86 ms. | 1, 53 ms. |

| Check | Observed result |
| --- | --- |
| Same look | 22 captures of both builds at 390, 768 and 1440 px, with and without scripts. 21 match. One differs only in the smoothing of the group numbers. |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed with zero errors, warnings or hints. |
| `pnpm test`, `pnpm build:demo`, `pnpm build` | 236 Vitest checks passed. Both editions built. |
| `pnpm test:browser` | 66 Playwright checks passed. Two new ones hold every point and name to its size while zooming and fail if a changing value is handed down again. |

## Phase 04A closed

Adit closed the phase on 28 December 2026 as PASS with one exception to the [brief](prompts/phase-04a.md).

**Accepted exception.** The brief says that names never cover another marker. At 1440×900 the name of 21 of the 72 points covers part of a neighbouring point while a visitor hovers or focuses it. The neighbour still takes the press, and no name covers a landmark name or a control. Moving these names further away would make them look like the name of another point.

**Not part of this phase and still open.** A physical phone, other browser engines and a cultural review of the paintings. On a phone held sideways, at 844×390, two names slide partly under the card. Kepulauan Mentawai stands apart from four other Mentawai places in the list. “Hutan dan satwa” overlaps with “Satwa” and needs a decision before the filters of Phase 04B.

## Phase 04B evidence, steps 1 to 4

The [brief](prompts/phase-04b.md) asks Adit to see the filter bar before the four paintings of step 5, so work stopped there.

- **Filters.** Semua 77, Pantai dan pulau 16, Danau dan air terjun 14, Alam 22, Budaya dan sejarah 25. Together the four hold every place once.
- **Shape.** One row from 1330 px. Below that one button shows the current filter and its count and opens the same choices.
- **Address.** `?kategori=pantai`, `air`, `alam` or `budaya`, also beside `?pilih=`. Back and Forward step through filters. An unknown filter counts as none.
- **Landmarks outside the filter.** Their pictures stay at 45% with less colour, without a name, a link or a Tab stop.
- **Search.** Without a match inside a filter it offers “Hapus filter” and keeps the words.
- **Data.** “Hutan dan satwa” is now “Hutan”. Kepulauan Mentawai belongs to “Kabupaten Kepulauan Mentawai” and stands with its four neighbours in the list. Its story and sources are unchanged.
- **Positions.** Eight points moved a little, so that no name or control covers a marker with any filter: two on the wide map and six on the phone map.

| Check | Observed result |
| --- | --- |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed with zero errors, warnings or hints. |
| `pnpm test` | 240 Vitest checks passed. New ones cover the category split, the counts and the address format. |
| `pnpm build:demo`, `pnpm build` | Both editions built. No demo record, painting or name in public output. |
| `pnpm test:browser` | 91 Playwright checks passed. |
| Two tests that failed now and then | The keyboard test without scripts pressed Tab while the page was still loading, and Chromium repeats the jump of the skip link when loading ends. It now waits for the page. Under heavy load it failed in 35 runs before that and in none of 96 after. The test that opens all 72 points ran past its 30 seconds on a busy computer and now has the longer limit of the similar tests. |
| Each filter at 360, 390, 768, 1024 and 1440 px | By touch or pointer it gave the same count on the map, in the list, in the search and in the spoken status. By keyboard every state had the right name, pressed state and focus. The camera did not move. |
| Text at 200% on 360 px | All filters fit. The first version cut them off, which this check found. |

**Captures from emulated Chromium.** Bar at [390](evidence/phase-04b/filter-390.webp) and [1440](evidence/phase-04b/filter-1440.webp), [Alam](evidence/phase-04b/filter-1440-alam.webp), [with a card](evidence/phase-04b/filter-1440-card.webp), [list](evidence/phase-04b/filter-390-list.webp), [no match](evidence/phase-04b/filter-390-no-match.webp), [doubled text](evidence/phase-04b/filter-360-doubled-text.webp).

**Known gaps.** Roles, names, states and announcements were checked in the browser, not by ear with a real screen reader. At 1440 px the bar leaves less room above the northern points, so 23 hovered names now cover part of a neighbour instead of 21. At 1024 px the zoom buttons cover part of Candi Padang Roco while its card is open, as before this phase. The browser tests now take about two minutes, and close to three when the computer is busy.

## Phase 04B evidence, step 5

Adit accepted the filter bar on 28 December 2026 and asked to continue.

- **Scenes.** Masjid Raya Sumatera Barat, Jembatan Siti Nurbaya, Candi Padang Roco and Kelok Sembilan have [their own card and story scenes](evidence/phase-04b/own-scenes.webp). They keep their category point on the map. In the list they show the painting.
- **Caption.** These four no longer say “Ilustrasi umum”. The other 68 places still do.
- **Review.** What is simplified or invented, and what to ask, is listed in the [asset manifest](assets.md#waiting-for-a-cultural-review).
- **Names cut off on a phone.** A capture showed the name of Masjid Raya Sumatera Barat running off the screen. A check of all 77 places then found four such names at 360 px, up to 60 px outside, and two at 390 px. They had been there since the names of Phase 04A, whose checks missed them. Long names may now break into two lines. A second capture then showed one still cut off from a direct link, because the size of a name in two lines was read as its usual size. That is fixed too, and all 77 places were opened from their own address at 360, 390 and 1440 px without a fault. The browser tests hold names inside the screen from the list, from a direct link and after a new size.
- **Shared tools.** The helpers of the general scenes moved to `art/atlas/scenery.js`, which left the project in Phase 04C. A new export left all 143 earlier files byte for byte the same.

| Check | Observed result |
| --- | --- |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed with zero errors, warnings or hints. |
| `pnpm test` | 241 Vitest checks passed. |
| `pnpm build:demo`, `pnpm build` | Both editions built. No demo record, painting or name in public output. |
| `pnpm test:browser` | 92 Playwright checks passed. |
| All 77 cards at 360, 390, 768, 1024 and 1440 px | Every card has a picture, nine of them their own. No point or name lies under a card and no name leaves the screen. |

**Expected counts changed with the scope.** Paintings went from 143 to 159, and nine stories show their own painting instead of five.

**Transfer.** Cold load of the map with uncompressed text: 1,311,340 B on a 390 px phone at 3x and 898,086 B on a 1440 px desktop at 1x, measured before the last name fix. The phone target holds. The new scenes load only with their card or story.

**Captures from emulated Chromium.** [Four scenes](evidence/phase-04b/own-scenes.webp), card at [390](evidence/phase-04b/own-card-390.webp) and [1440](evidence/phase-04b/own-card-1440.webp), [story](evidence/phase-04b/own-story-1440.webp).

**Known gaps.** On a phone held sideways, at 844×390, three names slide partly under the card. It was two before the filter bar took room at the top. That size is not in the brief.

**Repository rules.** `.claude/settings.json` turns the attribution lines off, and `CLAUDE.md` forbids them.

## Phase 04C evidence

The [brief](prompts/phase-04c.md) replaces the paintings by code with Adit's own 2D set and gives the explorer the design “Atlas 2D”. Places, copy, links, addresses, filters and rules stay as they are.

**Approved.** Adit approved this phase on 29 December 2026. He also opened the demo on his iPhone 17 over the local network, through `--host`, and found the same result as on the laptop. That was a look by eye. Which browser he used, and which places and gestures he tried, was not recorded.

- **Map.** It fills the window. The header, search, filters, zoom and note float on it as light glass. On a phone the lake starts right below the search field.
- **Markers.** Single places show a small round picture. Crowded ones share a cloud with their number, 12 at 390 px and 21 at 1440 px in the first view. Clouds step aside for landmarks, names and controls and stay on their side of the shoreline.
- **Card.** The large picture stands on top with its caption on it, then region, name, lead and two buttons. “Lihat detail” opens the story, the facts, the sources and the link to the full page inside the card.
- **Pages.** Stories and the public edition take the new type and colours and keep their layout. The public cover is unchanged.
- **Files.** 224 pictures replace 159. `art/atlas/` left the project, and `art/atlas-2d/` keeps the record. Marcellus and Plus Jakarta Sans replace Nunito.

**Where the work differs from the brief or the design.**

- **Two places do step aside.** The brief says no single place has to move in the first view. At 1280×720 the picture of Museum Rumah Kelahiran Buya Hamka touched the name of Danau Maninjau, and at 412×915 Nagari Tuo Pariangan touched Jam Gadang. The checks of the package did not include 1280×720. A single place now moves for a landmark or a name, and for nothing else.
- **Names and the note give way.** On a phone the picked marker often stood on a landmark name, for 32 of 72 points at 360 px. That name now waits until the card closes. The note in the corner does the same for places it would cover.
- **Demo tag on phones.** The design leaves it out. It stays, as a small tag on the edge of the note.
- **Zoom on phones.** The design shows no “Perbesar” and “Perkecil”. They remain for the keyboard and appear when it reaches them.
- **List.** Rows name their region, as in the design. The headings per region are still there for screen readers, and so is the order. The words “Tempat” and “Kawasan” now stand on the story page only.
- **Targets.** View switch and filters are 44 px high instead of 42, the smallest target this project allows. Their pills keep the 50 px of the design.
- **Low screens.** Below 700 px in height the note on a phone takes one line, because two would cover the name of the islands.

| Check | Observed result |
| --- | --- |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed with zero errors, warnings or hints. |
| `pnpm test` | 321 Vitest checks passed. The 25 of the package are among them, now at ten sizes, plus new ones for stepping aside. |
| `pnpm build:demo`, `pnpm build` | Both editions built. No demo record, picture or name in public output. |
| `pnpm test:browser` | 104 Playwright checks passed in 1.6 minutes. |
| First view at the nine sizes of the brief | No marker covers a landmark name or a control, and no name lies under a control. At 1024×768 the soft edges of two clouds touch. |
| All 77 places from the search, at the nine sizes | Each opened its own card. The marker and its name stay clear of the card, of every control and of the screen edge. No bare edge of the map. No card needs scrolling before “Lihat detail”. |
| Closest zoom at the nine sizes | No group is left. |
| 231 direct addresses at 360, 390 and 1440 px | Each showed its card and its name in full, clear of the card and of every visible landmark name. |
| First view with and without scripts | All five landmarks stand on the same spot at 360×740, 402×714, 402×874, 768×1024 and 1440×900. |

**Transfer.** Cold load of the map with uncompressed text: 1,471,188 B on a 390 px phone at 3x, 1,000,167 B at 2x, 1,034,453 B on a 1440 px desktop at 1x and 1,608,638 B at 2x. The phone target of 1.5 MB holds with 29 KB to spare. Loading speed was not measured.

**One drag on a 4x slowed CPU.** Four rounds each, blurred and solid glass in turn. A frame counts as late above 25 ms.

| Size | Glass always blurred | Glass solid while the map moves, as shipped |
| --- | --- | --- |
| 390×844 at 3x | 1 late frame of 579 | 0 of 564 |
| 1440×900 at 1x | 40 late frames of 602 | 3 of 612 |

No task over 50 ms while dragging. On release, regrouping takes 50 to 87 ms at this speed. Pinch, wheel and zoom buttons were compared with the build before this phase under the same conditions. Pinch and wheel had no long task in 72 steps, against one before. The buttons still cause tasks up to 99 ms, against 100 before. The first version of the solid glass restyled the whole map at every step, which this comparison found.

**Expectations that changed with the picture.** Paintings from 159 to 224, the tall height from 1560 to 1700, the colours, the sizes of points and groups, and “no groups on a desktop of 1440×900”, which now has 21 groups and ten single places.

**Captures from emulated Chromium.** First view: [360×740](evidence/phase-04c/rest-360x740.webp), [390×844](evidence/phase-04c/rest-390x844.webp), [402×714](evidence/phase-04c/rest-402x714.webp), [402×874](evidence/phase-04c/rest-402x874.webp), [768×1024](evidence/phase-04c/rest-768x1024.webp), [1024×768](evidence/phase-04c/rest-1024x768.webp), [1280×720](evidence/phase-04c/rest-1280x720.webp), [1440×900](evidence/phase-04c/rest-1440x900.webp), [1920×1080](evidence/phase-04c/rest-1920x1080.webp). At 390 px: [card](evidence/phase-04c/card-390.webp), [landmark](evidence/phase-04c/landmark-390.webp), [detail](evidence/phase-04c/detail-390.webp), [filter](evidence/phase-04c/filter-390.webp), [filter menu](evidence/phase-04c/filter-menu-390.webp), [list](evidence/phase-04c/list-390.webp), [search](evidence/phase-04c/search-390.webp), [zoomed](evidence/phase-04c/zoomed-390.webp), [short phone](evidence/phase-04c/card-short-402.webp). At 1440 px: [card](evidence/phase-04c/card-1440.webp), [card on the left](evidence/phase-04c/card-left-1440.webp), [landmark](evidence/phase-04c/landmark-1440.webp), [detail](evidence/phase-04c/detail-1440.webp), [filter](evidence/phase-04c/filter-1440.webp), [list](evidence/phase-04c/list-1440.webp), [search](evidence/phase-04c/search-1440.webp), [zoomed](evidence/phase-04c/zoomed-1440.webp).

**Corrections, 29 December 2026.** Single places also move for the picked place and, in the first view, for a control. On taller phones the lake starts lower than the search field, by 113 px at 402×874, because the lower edge of the map comes first. No test ever expected a tall height of 1560. The list above leaves out what became weaker: the first view has to show 15 markers instead of 24 or 40, and the tests press “Perbesar” with the keyboard only.

**Known gaps.** One physical phone so far, Adit's iPhone 17, by eye only. No Android phone, no measurement on a device, no automated check in another browser engine and no real screen reader. No cultural review. The map and the card show two different Jam Gadang and two different palaces. The card of Pulau Belibis, a bird park, shows a sea turtle as its general picture. On screens from 500 to 699 px that are nearly as wide as high, and on a phone held sideways, Kepulauan Mentawai starts under a control. At 375×667 one cloud touches the name of Danau Maninjau, and at 320×568 three clouds touch a name. With text at 200% on a small phone, names on the map still crowd each other.

## Phase 04D evidence

The [brief](prompts/phase-04d.md) adds rules, opening hours, prices and directions to eleven demo records. The work stopped once before the documents were complete. A [second brief](prompts/phase-04d-finish.md) answered the open points of the second reading and finished the phase.

- **Card.** Unfolded, it shows a rule or a warning first, then the story, then hours and prices. Every checked line links to its source and gives the date of the check. What nobody checked still says so.
- **Directions.** Istano Basa Pagaruyung, Masjid Raya, Pantai Air Manis, Jembatan Siti Nurbaya and Jam Gadang offer “Buka rute”. It opens Google Maps in a new tab at an entrance that Adit picked on a map.
- **Story page.** The section “Sebelum berangkat” shows the same lines without JavaScript.
- **Search.** In Safari a press on a result closed the list before the click arrived. The list now stays open until then. Adit confirmed it on his iPhone 17, so the finding is closed.
- **Evidence.** Sources, conflicts and open questions are in the [visit facts](research/visit-facts.md), the values in the records. No record has a reviewer, so all stay `demo`.

**Where the work differs from the two packages.** One review pass over the whole difference to `5194499` led to these changes.

- **Danau Maninjau.** The second package said that vehicles passed in turns on 18 December. The road slid again on 27 December, and on the evening of 29 December the disaster agency of Agam asked drivers to stay off it in heavy rain. The notice now says that and cites [ANTARA](https://sumbar.antaranews.com/berita/797795/bpbd-agam-jalan-provinsi-di-lubuk-sao-berpotensi-longsor-video).
- **Double click.** The guard watched “Buka rute” only. On wide screens a double click on “Lihat detail” landed on the source of a price and left Singgah in the same tab. The guard now covers every link of the card.
- **Low windows.** The row of “Buka rute” left as little as 44 px for the text, for example at 667×375 and on a laptop page at 200%. On a small upright phone, for example at 375×553, the picture cut most rules short. The picture of an unfolded card now gives way further, down to 72 px on a wide screen and completely in a small window. At the eleven sizes measured the text keeps at least 134 px. Nothing changes at 720 px of height and more.
- **Areas without places.** Three story pages said “Pilih tempat di kawasan ini” right above “Belum ada tempat yang terdaftar”. An area without a listed place now says “Belum tersedia”, on the card too.
- **Overdue facts.** The story page dropped its section when hours and prices expired, while the card said whom to ask. An overdue rule, hours or price now keeps the section. When an entrance was the only checked line, as for Pantai Air Manis, the section still goes.
- **Prices.** On a phone on its side a price broke into two lines. The values now move below their label there.
- **Address of a route.** It is built with `URLSearchParams`, as the architecture asks.
- **Tests.** They now also hold every coordinate against its own map link, the pace of a double click, label and value on the story page, whole prices on a phone on its side, the room beside the close button and the limit of 1.5 MB.
- **Tests and time.** The browser tests repeated values that expire, so they would have failed on 1 July 2027. They now ask the presenter what is true today, and `visit.test.ts` holds the words on fixed dates. Builds dated 2 July 2027 and 2 January 2028 passed. The second skips the three tests for directions, because no entrance is current by then.

| Check | Observed result |
| --- | --- |
| `pnpm check`, alone | Formatting, lint and types clean. 326 Vitest and 125 Playwright checks passed, and both editions built. |
| Card and static story page | All 77 places compared. The 11 story pages with the section show the lines of their card, five of them with a route. The other 66 have no section. |
| The rule of Kelok Sembilan | Whole without scrolling at 402×714, 402×874, 1280×720 and 1440×900, and after one scroll at 844×390. |
| Double click on “Lihat detail” | Stays in the card at 402×874, 1280×720 and 1440×900. Without the guard the test fails at the two wide sizes. On the phone no link lies under the button, so it passes either way. |
| Links in all 77 unfolded cards | None is lower than 24 px. “Buka rute” is 50 px high. |
| Search with the focus rule of WebKit imitated in Chromium | A tap at 402×874 and a click at 1440×900 open the place. Both failed before. |
| Adit's iPhone 17, reported on 30 December 2026 | Pressing a search result opens the card. All five routes lead to the right place. Which browser he used was not recorded. |
| Public build | No fact, coordinate, entrance name or link to Google Maps. |

**Transfer.** Cold load of the map with uncompressed text: 1,483,267 B on a 390 px phone at 3x, 1,012,246 B at 2x, 1,046,532 B on a 1440 px desktop at 1x and 1,620,717 B at 2x. That is 12 KB more than before the phase. The phone target of 1.5 MB holds with 17 KB to spare. Loading speed was not measured.

**Captures from emulated Chromium.** Istano Basa Pagaruyung at [402](evidence/phase-04d/card-istano-402.webp), [1280](evidence/phase-04d/card-istano-1280.webp) and [1440](evidence/phase-04d/card-istano-1440.webp). Kelok Sembilan at [402](evidence/phase-04d/card-kelok-402.webp), [1280](evidence/phase-04d/card-kelok-1280.webp) and [1440](evidence/phase-04d/card-kelok-1440.webp). Masjid Raya at [402](evidence/phase-04d/card-masjid-402.webp), [1280](evidence/phase-04d/card-masjid-1280.webp) and [1440](evidence/phase-04d/card-masjid-1440.webp). Danau Maninjau at [402](evidence/phase-04d/card-maninjau-402.webp), [1280](evidence/phase-04d/card-maninjau-1280.webp) and [1440](evidence/phase-04d/card-maninjau-1440.webp). Story page of Masjid Raya at [402](evidence/phase-04d/story-masjid-402.webp), [1280](evidence/phase-04d/story-masjid-1280.webp) and [1440](evidence/phase-04d/story-masjid-1440.webp).

**Known gaps.** Nobody has stood at one of the five entrances, and Google Maps chooses the way. The automated checks run in Chromium only. The notice of Danau Maninjau expires on 31 January 2027 and the facts of Lembah Harau on 31 March 2027. The fees of Danau Maninjau, Kepulauan Mentawai, Pantai Air Manis, Jam Gadang, Masjid Raya, Jembatan Siti Nurbaya and Kelok Sembilan are unknown. At 844×390 every rule needs a scroll, and the long dress rule of Masjid Raya needs one in many windows up to 640 px high. With 17 KB to spare, Phase 03 has to save bytes before it adds any.

## Open work

- Who will supply original art, review cultural details and document permissions? Use labeled demo stand-ins while these are pending.
- Adit picked five entrances on a map and checked their routes on his phone. Somebody still has to stand there once. Which other entrances and area members can an editor substantiate? Hold further directions and unsupported claims until reviewed. Confirm beta coverage from evidence. Domain and trademark availability remain unchecked.
- Validate proposed framing, anchors and drag threshold on small screens. Collect actual task observations after Phase 03 before expanding the art.
- The answers to the [review questions](assets.md#waiting-for-a-cultural-review), first of all which Jam Gadang and which palace is closer to the real one.
- The rights to publish pictures made with ChatGPT.

**Open from the review after Phase 04C.** All were seen in Chromium. The first three came with that phase and matter most.

- A filter chosen beside a card on the right can lose the keyboard focus, from 1000 to 1439 px.
- Without JavaScript the note “Peta ilustrasi” covers a corner of the open list, at 402×714 and 1440×900.
- `assets.md` holds wrong statements. Both palaces have eleven roof points, two piers of Jembatan Siti Nurbaya are in view, the surfer on the card wears no shirt, only the two maps were sharpened, and the clouds were not made in Blender. A comment in `settle.ts` still says that single places move only for a landmark or a name.
- The open list moves the zoom buttons onto a cloud at 1440×900 and 1024×768.
- The left edge of one cloud opens Danau Maninjau on phones, because its depth is not a whole number.
- Pantai Mapaddegat and Pulau Awera lie partly under the zoom buttons in low laptop windows.
- On upright tablets the filter menu opens behind a card on the left. Tab reaches places outside the first view there, and the map does not follow. Both are older than Phase 04C.
- `storyboard.md` still describes the yellow ring and button from before Phase 04C. Phase 03 reads it.

**Next task.** Phase 03. It needs the clock hands, the ripples and the foam as separate parts, and they are still painted into the landmarks.
