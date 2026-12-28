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

**Superseded.** The six destination paintings from this phase were replaced by the atlas paintings below. They are kept in [evidence/phase-01a/artwork](evidence/phase-01a/artwork/). The public cover still uses this phase.

**Status.** Illustrations, not photographs. Decorative, with empty alt text. Destination paintings are demo stand-ins. The forms of the Rumah Gadang, Jam Gadang, boats and landscapes are simplified and have had **no cultural or site review**. Adit's visual review is pending.

| Scene | Used by | Source | Small file | Large file | Edition |
| --- | --- | --- | --- | --- | --- |
| `cover-wide` | Province cover, 60rem and wider | [cover.js](../../art/cover.js) | 1440×351, 59,426 B | 2400×585, 133,552 B | Both |
| `cover-mid` | Province cover, 40 to 60rem | [cover.js](../../art/cover.js) | 960×351, 45,818 B | 1920×702, 155,200 B | Both |
| `cover-phone` | Province cover, below 40rem | [cover.js](../../art/cover.js) | 640×492, 40,020 B | 1170×900, 114,304 B | Both |

[mark.svg](../../src/assets/mark.svg) keeps its Phase 01 shape in the new palette. [neutral.svg](../../src/assets/neutral.svg) (535 B) is a landscape without a landmark for entries that have no artwork of their own. The five Phase 01 vectors and the component that chose them by category are kept unchanged for comparison in [evidence/phase-01/artwork](evidence/phase-01/artwork/).


## Atlas paintings

**Original record.** Painted for Singgah on 27 December 2026 by code in [art/atlas/](../../art/atlas/), written by Claude. No image generator, photograph, traced reference or third-party file was used. The supplied [map concept](../../Singgah_%20Illustrated%20West%20Sumatra%20travel%20atlas.png) guided composition only. Adit approved the style and the map as landing page the same day.

**Status.** Demo edition only, decorative, with empty alt text. Building forms, carvings, boats, landscapes and relative placement are simplified and have had **no cultural or site review**. The palace shows eleven roof points, matching the count in a [published study](https://journal.isi-padangpanjang.ac.id/index.php/artchive/article/download/1733/723). Their arrangement is simplified.

Landmarks are separate from the scenery, so each can be highlighted now and animated later. Clock hands, ripples and foam are still painted into their miniatures. Phase 03 needs them as separate parts.

| Scene | Used by | Files |
| --- | --- | --- |
| `map-wide` | Map from 700 px | 1760×1000 (235,662 B), 3080×1750 (727,950 B) |
| `map-tall` | Map on phones | 780×1560 (157,820 B), 1170×2340 (283,978 B), 1560×3120 (575,886 B) |
| `jam-gadang-mark` | Miniature on the map | 250×300 (13,784 B), 500×600 (33,516 B) |
| `jam-gadang-card` | Place card and list | 420×310 (22,302 B), 840×620 (62,484 B) |
| `jam-gadang-story` | Story page | 480×354 (24,262 B), 960×709 (74,552 B) |
| `danau-maninjau-mark` | Miniature on the map | 460×250 (20,804 B), 920×500 (61,058 B) |
| `danau-maninjau-card` | Place card and list | 420×310 (22,382 B), 840×620 (66,714 B) |
| `danau-maninjau-story` | Story page | 480×354 (23,938 B), 960×709 (73,576 B) |
| `pantai-air-manis-mark` | Miniature on the map | 370×240 (24,670 B), 740×480 (64,480 B) |
| `pantai-air-manis-card` | Place card and list | 420×310 (24,192 B), 840×620 (72,066 B) |
| `pantai-air-manis-story` | Story page | 480×354 (25,282 B), 960×709 (83,256 B) |
| `istano-basa-pagaruyung-mark` | Miniature on the map | 360×300 (23,206 B), 720×600 (57,736 B) |
| `istano-basa-pagaruyung-card` | Place card and list | 420×310 (25,458 B), 840×620 (71,912 B) |
| `istano-basa-pagaruyung-story` | Story page | 480×354 (28,526 B), 960×709 (88,296 B) |
| `mentawai-mark` | Miniature on the map | 300×170 (11,342 B), 600×340 (26,506 B) |
| `mentawai-card` | Place card and list | 420×310 (22,538 B), 840×620 (67,994 B) |
| `mentawai-story` | Story page | 480×354 (23,680 B), 960×709 (79,608 B) |

**Size on the map.** Since Phase 04A the five miniatures stand at 62% of their painted size, set in [map.demo.ts](../../src/catalog/map.demo.ts). Their files are unchanged. The larger file loads only after a visitor zooms in.

## Category points

[pins.js](../../art/atlas/pins.js) paints 15 location points, one per category, and a songket ring for groups. Painted by code for Singgah on 27 and 28 December 2026 by Claude, with no third-party file. Demo edition only, decorative, with empty alt text. [On the map](evidence/phase-04a/points-closeup.webp). Adit approved the size and look of the first 13 on 28 December. He approved the [turtle and colonial facade](evidence/phase-04a/new-points.webp) the same day. The mosque roof, rumah gadang, carved stone, facade and songket ring have had no cultural review.

A point stands for a category, never for the place itself. Some pairs are loose. The turtle also marks Pulau Belibis, a park known for its birds. The facade also marks a bridge and a fort.

| Scene | Files at 1x, 2x and 3x |
| --- | --- |
| `pin-building` | 44×50 (2,262 B), 88×100 (4,468 B), 132×150 (6,710 B) |
| `pin-cave` | 44×50 (2,152 B), 88×100 (4,180 B), 132×150 (6,196 B) |
| `pin-coast` | 44×50 (2,172 B), 88×100 (4,166 B), 132×150 (6,366 B) |
| `pin-farm` | 44×50 (2,156 B), 88×100 (4,376 B), 132×150 (6,798 B) |
| `pin-forest` | 44×50 (2,228 B), 88×100 (4,634 B), 132×150 (7,084 B) |
| `pin-group` | 44×44 (2,138 B), 88×88 (4,292 B), 132×132 (6,476 B) |
| `pin-heritage` | 44×50 (2,084 B), 88×100 (4,102 B), 132×150 (6,104 B) |
| `pin-island` | 44×50 (2,230 B), 88×100 (4,404 B), 132×150 (6,922 B) |
| `pin-lake` | 44×50 (2,134 B), 88×100 (4,274 B), 132×150 (6,444 B) |
| `pin-landscape` | 44×50 (2,192 B), 88×100 (4,380 B), 132×150 (6,782 B) |
| `pin-museum` | 44×50 (2,116 B), 88×100 (3,992 B), 132×150 (5,896 B) |
| `pin-spring` | 44×50 (2,220 B), 88×100 (4,432 B), 132×150 (6,880 B) |
| `pin-village` | 44×50 (2,202 B), 88×100 (4,442 B), 132×150 (6,808 B) |
| `pin-waterfall` | 44×50 (2,090 B), 88×100 (4,278 B), 132×150 (6,374 B) |
| `pin-wildlife` | 44×50 (2,342 B), 88×100 (4,814 B), 132×150 (7,594 B) |
| `pin-worship` | 44×50 (2,198 B), 88×100 (4,116 B), 132×150 (6,124 B) |

## Category scenes

[general.js](../../art/atlas/general.js) paints [one scene per category](evidence/phase-04a/category-scenes.webp) for the places without a painting of their own, 68 since Phase 04B. Painted by code for Singgah on 28 December 2026 by Claude, with no third-party file. Demo edition only, decorative, with empty alt text. A visible caption always reads “Ilustrasi umum”. No scene repeats the painting of a landmark. Adit approved all 15 on 28 December. Buildings, carvings, dress, plants and animals have had no cultural or expert review.

The turtle scene also shows whistling ducks, because the category holds a turtle centre and a park known for its ducks.

| Scene | Shows | Card, 420×310 and 840×620 | Story, 480×354 and 960×709 |
| --- | --- | --- | --- |
| `scene-building` | Three old trading houses on a street | 18,868 B, 50,554 B | 20,484 B, 58,720 B |
| `scene-cave` | Limestone cave with a lantern inside | 19,012 B, 53,926 B | 19,932 B, 62,636 B |
| `scene-coast` | Beach with an umbrella and a boat | 21,520 B, 63,220 B | 21,600 B, 69,944 B |
| `scene-farm` | Tea rows with a picker | 26,422 B, 74,408 B | 29,076 B, 87,762 B |
| `scene-forest` | Rafflesia on the forest floor | 20,280 B, 54,620 B | 23,920 B, 70,144 B |
| `scene-heritage` | Standing stones with fern curls | 17,878 B, 50,790 B | 19,652 B, 62,304 B |
| `scene-island` | Small island with palms | 24,104 B, 76,812 B | 26,072 B, 89,796 B |
| `scene-lake` | Jetty and canoe | 17,834 B, 51,776 B | 19,330 B, 60,614 B |
| `scene-landscape` | Valley between cliffs | 22,722 B, 65,882 B | 24,612 B, 73,774 B |
| `scene-museum` | Hall with columns and a flag | 15,428 B, 42,870 B | 16,604 B, 52,276 B |
| `scene-spring` | Stone pool with steam | 21,582 B, 63,170 B | 23,560 B, 75,532 B |
| `scene-village` | Two rumah gadang by a rice field | 26,894 B, 83,102 B | 29,020 B, 96,430 B |
| `scene-waterfall` | Fall between dark rocks | 22,942 B, 66,172 B | 23,756 B, 75,484 B |
| `scene-wildlife` | Sea turtle and whistling ducks | 20,460 B, 60,828 B | 21,126 B, 69,122 B |
| `scene-worship` | Mosque with stacked roofs | 21,066 B, 62,600 B | 22,720 B, 72,600 B |

## Places with their own scene

[places.js](../../art/atlas/places.js) paints a card and a story scene for [four places that keep their small point on the map](evidence/phase-04b/own-scenes.webp). Painted by code for Singgah on 28 December 2026 by Claude, with no third-party file. Public photographs were looked at for the shape only. None was stored, traced or copied. Demo edition only, decorative, with empty alt text and without the caption “Ilustrasi umum”. Adit has not judged them yet.

| Scene | Card, 420×310 and 840×620 | Story, 480×354 and 960×709 |
| --- | --- | --- |
| `masjid-raya-sumatera-barat` | 22,938 B, 61,708 B | 24,302 B, 74,810 B |
| `jembatan-siti-nurbaya` | 24,070 B, 67,204 B | 26,264 B, 81,600 B |
| `candi-padang-roco` | 24,460 B, 72,476 B | 26,854 B, 86,066 B |
| `kelok-sembilan` | 28,210 B, 84,778 B | 32,036 B, 100,220 B |

### Waiting for a cultural review

All four are simplified. Someone who knows the place should answer these questions before any of them is published.

| Place | What the painting keeps | What it simplifies or invents | Ask the reviewer |
| --- | --- | --- | --- |
| Masjid Raya Sumatera Barat | A roof edge that sags between tall corners, a patterned brown wall and a separate tower, as in the photograph on [Wikipedia](https://en.wikipedia.org/wiki/Grand_Mosque_of_West_Sumatra) | The wall pattern is plain rows of triangles. The lower floor, steps, tower and garden are free. No calligraphy is painted. | Is the triangle pattern acceptable, or does it misread a motif with a name and meaning? May the calligraphy be left out? Is the clothing of the visitors fitting? |
| Jembatan Siti Nurbaya | A low yellow girder, a red railing with gilded posts, dark street lamps, boats and the green hill, as in photographs on [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?search=Jembatan+Siti+Nurbaya+Padang&title=Special:MediaSearch&type=image) | Two piers, the lamp heads, the houses and the boat type are free. | Do boats of this kind belong on the Batang Arau? Is the hill in the right place seen from this bank? |
| Candi Padang Roco | Low brick remains with a moulding under a metal shelter on blue posts, as in photographs on [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?search=Candi+Padang+Roco&title=Special:MediaSearch&type=image) | One structure only, since sources disagree on their number. Its height, the single stair and the roof shape are free. The river stands closer than it may be. | Does it stand for the right structure? Is the stair on a true side? Is it respectful to show visitors this close? |
| Kelok Sembilan | A looping road on concrete piers between steep green hills, as in photographs on [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?search=Kelok+Sembilan&title=Special:MediaSearch&type=image) | One loop instead of all bends and bridges. The old road below is left out. | Does a single loop still read as Kelok Sembilan? Should the old road appear? |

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
