# Singgah · Asset manifest

**Inventory at Phase 00.** The supplied [1586×992 PNG](../../Singgah_%20Illustrated%20West%20Sumatra%20travel%20atlas.png) is a composition reference for a selected Jam Gadang. Reuse rights are unknown. Do not ship, trace, slice or overlay it with hotspots. All production assets below are **missing**, including source files, exports, credits and permissions. Dimensions and anchors are proposed layout values.

## Draw order and exports

Keep editable groups in the source. Use a three-quarter view, warm upper-left light, soft gouache forms, visible paper grain and short contact shadows. Review the silhouettes at 96 px. Follow the [storyboard](storyboard.md#framing-and-legibility) for color and spacing.

| Back to front | Editable source and intended delivery |
| --- | --- |
| 1 · Ocean | Ocean-blue field with blue-green shallows, static water marks and sandy edges. SVG registered to a 1600×1000 viewBox. Allow decorative bleed. |
| 2 · Land | Loose west coast, offshore Mentawai islands, layered green ridges on the right, terraces and trees. Keep calm label pockets. SVG or aligned 800×500 and 1600×1000 WebP exports for detailed paint. |
| 3 · Atmosphere | Still clouds, birds and distant boats. Merge static detail within each scenery plane for delivery. Never merge a selectable object or its effect into the background. |
| 4 · Objects | Separate original SVG per miniature with local viewBox, transparent padding, contact shadow and named child groups. Draw a static selection ring under the active base. Preserve vector effects above the base. |
| 5 · Interface | HTML buttons, labels, caption and panel. Separate original wordmark, motif and control icons as SVG. Keep text editable. No lettering baked into the landscape. |
| 6 · Detail media | Separate card illustrations (480×360 and 960×720 WebP), clock close-up SVG and authorized responsive photographs as available. Identify illustrations as illustrations. Use text when media is missing. |

## Phase 01A paintings

**Original record.** Painted for Singgah on 27 December 2026 by code in [art/](../../art/), written by Claude Code from the Phase 01A brief. No image generator, photograph, traced reference or third-party file was used. The seeded scripts are the editable source. Run `pnpm art` to export again. The corrected blue-ocean concept image named in the brief was not supplied, so the written direction was followed and that comparison is still open.

**Superseded.** The six destination paintings from this phase were replaced by atlas paintings, and those by the [2D atlas](#atlas-2d) below. They are kept in [evidence/phase-01a/artwork](evidence/phase-01a/artwork/). The public cover still uses this phase.

**Status.** Illustrations, not photographs. Decorative, with empty alt text. The forms of the Rumah Gadang, boats and landscapes are simplified and have had **no cultural or site review**. It keeps the older style by decision.

| Scene | Used by | Source | Small file | Large file | Edition |
| --- | --- | --- | --- | --- | --- |
| `cover-wide` | Province cover, 60rem and wider | [cover.js](../../art/cover.js) | 1440×351, 59,426 B | 2400×585, 133,552 B | Both |
| `cover-mid` | Province cover, 40 to 60rem | [cover.js](../../art/cover.js) | 960×351, 45,818 B | 1920×702, 155,200 B | Both |
| `cover-phone` | Province cover, below 40rem | [cover.js](../../art/cover.js) | 640×492, 40,020 B | 1170×900, 114,304 B | Both |

[neutral.svg](../../src/assets/neutral.svg) (535 B) is a landscape without a landmark for entries that have no artwork of their own. The five Phase 01 vectors and the component that chose them by category are kept unchanged for comparison in [evidence/phase-01/artwork](evidence/phase-01/artwork/).


## Atlas 2D

Since Phase 04C. Demo edition only, decorative, with empty alt text. [art/atlas-2d](../../art/atlas-2d/README.md) records how the files were made. The scripts there are not part of the build. The paintings by code that this set replaces, and their scripts in `art/atlas/`, are in the Git history before Phase 04C.

| Part | Origin |
| --- | --- |
| Both maps and the five landmarks | Supplied by Adit and made with ChatGPT, as the content credentials in his originals say. Then sharpened with Real-ESRGAN x4plus anime 6B. The phone map got 140 more units of sky, and the landmarks a soft contact shadow. |
| Card and story pictures, small pictures and clouds | Rendered in Blender 5.3.1 by code from Claude. |
| [mark.svg](../../src/assets/mark.svg) | New logo from the same design, 48×48, 931 B. Both editions. |

**Status.** Adit chose the set on 29 December 2026. Buildings, carvings, boats, people, landscapes and relative placement are simplified and have had **no cultural or site review**. See [the questions](#waiting-for-a-cultural-review). The rights to publish pictures made with ChatGPT have not been checked here. Settle that before anything leaves the demo edition.

Landmarks are separate from the scenery. Clock hands, ripples and foam are painted into them. Phase 03 needs them as separate parts.

### Map and landmarks

| Scene | Used by | Files |
| --- | --- | --- |
| `map-wide` | Map from 700 px | 1760×1000 (316,236 B), 3080×1750 (601,108 B) |
| `map-tall` | Map on phones | 780×1700 (220,230 B), 1170×2550 (377,382 B), 1560×3400 (492,330 B) |
| `danau-maninjau-mark` | Danau Maninjau | 460×250 (30,710 B), 920×500 (89,750 B), 1380×750 (176,138 B) |
| `jam-gadang-mark` | Jam Gadang | 250×300 (19,940 B), 500×600 (55,608 B), 750×900 (105,424 B) |
| `istano-basa-pagaruyung-mark` | Istano Basa Pagaruyung | 360×300 (32,288 B), 720×600 (93,966 B), 1080×900 (189,234 B) |
| `mentawai-mark` | Kepulauan Mentawai | 300×170 (13,616 B), 600×340 (38,492 B), 900×510 (72,958 B) |
| `pantai-air-manis-mark` | Pantai Air Manis | 370×240 (25,096 B), 740×480 (71,424 B), 1110×720 (140,280 B) |

The largest landmark file loads only after a visitor zooms in. A browser test holds that.

### Small pictures and clouds

25 square pictures in 52, 104 and 156 px: one per category, one for each of the nine places with a scene of their own, and `thumb-rumah-gadang` for the filter “Budaya dan sejarah”. The points, the list and the search all use them. Together they weigh 27,248 B, 83,040 B and 163,136 B. A category picture stands for a kind of place, never for the place itself. Some pairs are loose. The street of old houses also marks a fort.

Three clouds mark places that share one marker. The page writes the number on them.

| Scene | Files |
| --- | --- |
| `cloud-0` | 100×64 (3,658 B), 200×128 (8,614 B), 300×192 (11,544 B) |
| `cloud-1` | 100×64 (3,482 B), 200×128 (8,006 B), 300×192 (10,824 B) |
| `cloud-2` | 100×64 (3,596 B), 200×128 (8,144 B), 300×192 (10,906 B) |

### Places with their own scene

They carry no caption.

| Scene | Shows | Card, 420×310, 840×620 and 1120×827 | Story, 480×354 and 960×709 |
| --- | --- | --- | --- |
| `jam-gadang` | Clock tower on a wet square | 18,234 B, 52,434 B, 84,848 B | 22,340 B, 63,142 B |
| `danau-maninjau` | Lake below green crater walls | 17,242 B, 54,200 B, 90,892 B | 21,502 B, 66,176 B |
| `istano-basa-pagaruyung` | Palace at the end of a path | 23,520 B, 77,306 B, 135,002 B | 30,136 B, 95,032 B |
| `mentawai` | Surfer in a wave, island behind | 14,020 B, 46,310 B, 79,760 B | 17,914 B, 58,020 B |
| `pantai-air-manis` | Beach with rocks, an umbrella and a boat | 8,702 B, 23,736 B, 36,400 B | 10,382 B, 28,752 B |
| `masjid-raya-sumatera-barat` | Mosque with a sagging roof edge and a tower | 19,770 B, 59,330 B, 97,944 B | 24,542 B, 71,768 B |
| `jembatan-siti-nurbaya` | Bridge over the river with boats at dusk | 16,438 B, 50,264 B, 84,210 B | 20,148 B, 61,760 B |
| `candi-padang-roco` | Brick remains under a metal shelter | 26,468 B, 93,292 B, 167,968 B | 34,128 B, 115,772 B |
| `kelok-sembilan` | Winding road on piers between green cliffs | 34,924 B, 119,322 B, 219,708 B | 44,082 B, 148,326 B |

### General scenes

One per category, for the 68 places without a scene of their own. A visible caption always reads “Ilustrasi umum”.

| Scene | Shows | Card, 420×310, 840×620 and 1120×827 | Story, 480×354 and 960×709 |
| --- | --- | --- | --- |
| `scene-building` | Street of old shophouses | 20,608 B, 53,754 B, 83,294 B | 24,568 B, 63,862 B |
| `scene-cave` | Flooded cave with dripstones | 9,428 B, 29,614 B, 50,474 B | 11,692 B, 36,588 B |
| `scene-coast` | Bay with green islands | 18,770 B, 59,070 B, 98,826 B | 23,652 B, 72,904 B |
| `scene-farm` | Tea rows below a mountain | 33,418 B, 116,126 B, 200,606 B | 42,454 B, 143,182 B |
| `scene-forest` | Path between tall trees | 24,010 B, 79,004 B, 137,346 B | 30,502 B, 96,972 B |
| `scene-heritage` | Standing stones on a meadow | 26,406 B, 92,596 B, 165,554 B | 34,022 B, 115,200 B |
| `scene-island` | Palm island with a jetty | 16,620 B, 47,474 B, 79,054 B | 20,430 B, 58,738 B |
| `scene-lake` | Jetty and boats at dusk | 13,182 B, 40,936 B, 66,206 B | 16,130 B, 49,474 B |
| `scene-landscape` | River valley between cliffs | 25,176 B, 78,192 B, 131,066 B | 31,740 B, 94,664 B |
| `scene-museum` | Building in the style of a rumah gadang, with a flag | 19,514 B, 59,460 B, 99,796 B | 24,218 B, 73,192 B |
| `scene-spring` | Pool with a small fall | 25,390 B, 81,562 B, 140,472 B | 31,928 B, 101,238 B |
| `scene-village` | Row of rumah gadang by rice fields | 27,180 B, 93,972 B, 166,878 B | 34,514 B, 116,972 B |
| `scene-waterfall` | Fall in a green rock wall | 20,212 B, 61,194 B, 100,650 B | 24,796 B, 73,442 B |
| `scene-wildlife` | Sea turtle on a beach at dusk | 11,644 B, 34,082 B, 54,616 B | 14,292 B, 41,762 B |
| `scene-worship` | Mosque with a stacked roof by a pond | 20,974 B, 66,218 B, 112,972 B | 26,122 B, 80,974 B |

`scene-wildlife` shows a sea turtle only. Pulau Belibis, a park known for its birds, uses it too. The scene it replaces showed whistling ducks for that reason.

### Waiting for a cultural review

Someone who knows the place should answer these questions before a picture is published.

| Picture | What it shows | Ask the reviewer |
| --- | --- | --- |
| Jam Gadang, map and card | Two different towers. The map tower has rows of plain windows and strokes on its dial. The card tower has red bands, balconies and arched windows. Both have a roof with pointed corners. | Which of the two is closer? Are the number of floors, the windows and the roof right? What belongs on the dial? |
| Istano Basa Pagaruyung, map and card | Two different palaces. The number of roof points and storeys, the carvings and the stairs differ. | How many roof points and storeys should both show? Do the carvings misread a motif with a name and meaning? Is the entrance on the right side? |
| Masjid Raya Sumatera Barat | A roof edge that sags between tall corners, a red wall with rows of triangles, a white base and a red and white tower. No calligraphy. | Is the triangle pattern acceptable, or does it misread a motif? May the calligraphy be left out? Is the tower shaped and placed correctly? |
| Jembatan Siti Nurbaya | A smooth arched deck without piers in view, passenger boats and houses at dusk. | Does it still read as this bridge? Do boats of this kind belong on the Batang Arau? |
| Candi Padang Roco | One brick structure on open grass under a metal shelter on blue posts. | Does it stand for the right structure? Are the steps and the shelter true to the site? |
| Kelok Sembilan | One road that winds on piers above a stream between steep cliffs. | Does it still read as Kelok Sembilan? Should the old road appear? |
| Standing stones, `scene-heritage` | Leaning, curved stones of different heights on a meadow. | Do shape and arrangement fit the menhirs of Lima Puluh Kota? The scene also stands for other heritage places. Is that misleading? |
| Museum, village and mosque scenes | A museum in the style of a rumah gadang, a row of rumah gadang and a mosque with a stacked roof. | Are roofs, carvings and proportions acceptable as general pictures? |
| Kepulauan Mentawai | A surfer in shirt and shorts on a large wave. | Is surfing alone a fair picture of the islands? |

## Demo

Phase 01 needs three demo entries and one original motif. Phase 02 adds their three selectable, initially still miniatures. Phase 03 adds one response per object. Original hand-drawn SVG stand-ins are permitted in demo mode. Record each substitute as a placeholder when created.

Coordinates below are bottom-center ground contacts in illustration units from the upper left, excluding transparent padding. They are independent of geographic data. Within a row, draw left to right. All three responses require one explicit click, tap, Enter or Space on that object. No response on hover, focus or camera gestures. Cancel and reset on replacement, dismissal or tab hide. Never replay automatically.

| Object and proposed anchor | Static base → independent SVG part and pivot | One activation and stop | Reduced motion | Evidence still needed |
| --- | --- | --- | --- | --- |
| Jam Gadang · place · (920, 365) | Plaza → ivory tower and gonjong roof → fixed dial → separate numeral overlay → hand pivoting at dial center | Swing once and return by 850 ms per [timeline](storyboard.md#first-jam-gadang-selection) | Resting hand, static close-up and text on request | Check tower proportions, roof, dial and IIII against visual references. Verify and cite the [Indonesia Travel lead](https://www.indonesia.travel/id/id/destination/sumatra/west-sumatra/jam-gadang) before publishing the clue. |
| Danau Maninjau · area · (455, 285) | Crater rim → lake fill → two clipped ripple paths centered at hull contact → fixed boat | Expand two rings once, fade to zero by 900 ms | Still lake and boat, no rings | Review crater silhouette, Agam attribution and boat illustration. Only a verified member place with a reviewed entrance can offer directions. |
| Pantai Air Manis · place · (960, 805) | Sand and rocks → shoreline mask → independent foam strip aligned to the waterline | Advance once, recede to rest by 900 ms | Static foam edge | Check shoreline, rocks, visitor access and Padang attribution. Present Malin Kundang as legend. |

## Five-object concept

Phase 04 adds two featured objects to the demo composition. Apply the same activation, cancellation and 900 ms limit. Both rest in their base pose with reduced motion.

| Addition | Planned source and anchor | Missing review |
| --- | --- | --- |
| Istano Basa Pagaruyung · place · (1260, 575) | Palace SVG with a separate highlight following the gonjong ridge once, then hidden | Architecture, entrance and visitor terms |
| Kepulauan Mentawai · area · (245, 745) | Surfer SVG over the existing islands with a separate crest curling once and settling | Island relationships, depiction and specific member destinations |

## Beta and rights

Phase 05 targets **12 verified places** plus separately counted areas. The concept contains three candidate places and two areas. Even if all three places qualify, nine additional places need evidence. Plan distinct children for lake and island exploration only after review.

Track each asset by entry ID, variant, source file, creator, provenance URL or original work record, permission or license evidence, attribution, review status, export dimensions, bytes and alt text. Review local cultural forms and relative placement manually. The [plan](../../Singgah-Plan.md) lists editorial leads. A page describing a site provides no assumed image rights. Keep unapproved media and demo assets out of public output.
