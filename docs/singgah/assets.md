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

**Status.** Illustrations, not photographs. Decorative, with empty alt text. Destination paintings are demo stand-ins. The forms of the Rumah Gadang, Jam Gadang, boats and landscapes are simplified and have had **no cultural or site review**. Adit's visual review is pending.

| Scene | Used by | Source | Small file | Large file | Edition |
| --- | --- | --- | --- | --- | --- |
| `cover-wide` | Province cover, 60rem and wider | [cover.js](../../art/cover.js) | 1440×351, 59,426 B | 2400×585, 133,552 B | Both |
| `cover-mid` | Province cover, 40 to 60rem | [cover.js](../../art/cover.js) | 960×351, 45,818 B | 1920×702, 155,200 B | Both |
| `cover-phone` | Province cover, below 40rem | [cover.js](../../art/cover.js) | 640×492, 40,020 B | 1170×900, 114,304 B | Both |
| `jam-gadang-wide` | Desktop card, small-screen story | [places.js](../../art/places.js) | 640×291, 22,860 B | 1280×582, 67,952 B | Demo only |
| `jam-gadang-tall` | Desktop story, compact card | [places.js](../../art/places.js) | 480×364, 20,280 B | 960×728, 64,790 B | Demo only |
| `danau-maninjau-wide` | Desktop card, small-screen story | [places.js](../../art/places.js) | 640×291, 18,352 B | 1280×582, 59,990 B | Demo only |
| `danau-maninjau-tall` | Desktop story, compact card | [places.js](../../art/places.js) | 480×364, 17,356 B | 960×728, 60,126 B | Demo only |
| `pantai-air-manis-wide` | Desktop card, small-screen story | [places.js](../../art/places.js) | 640×291, 22,732 B | 1280×582, 75,852 B | Demo only |
| `pantai-air-manis-tall` | Desktop story, compact card | [places.js](../../art/places.js) | 480×364, 21,510 B | 960×728, 73,164 B | Demo only |

[mark.svg](../../src/assets/mark.svg) keeps its Phase 01 shape in the new palette. [neutral.svg](../../src/assets/neutral.svg) (535 B) is a landscape without a landmark for entries that have no artwork of their own. The five Phase 01 vectors and the component that chose them by category are kept unchanged for comparison in [evidence/phase-01/artwork](evidence/phase-01/artwork/).

Phase 02 miniatures, their anchors and the map scenery are still **missing**. These paintings are flat and cannot replace them.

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
