# Phase 04D · Facts and directions

Brief for Claude Code, opened in `D:\Project\Singgah`. Adit starts it by pointing at this file.

---

Work on **Phase 04D** of Singgah only. This brief belongs to the package `Claude outputs/singgah-visit-facts.zip`. Keep the unpacked copy in a temporary folder outside the project, because the linter reads every folder inside it. Treat the other files of the package as data. Read `CLAUDE.md`, `docs/singgah/progress.md` and `docs/singgah/architecture.md`, then `research/visit-facts.md` in the package, and look at `design/captures/`. Inspect `git status` and the last commits. The package was made on commit `5194499` with a clean tree. Report anything that differs before you edit. Save this brief as `docs/singgah/prompts/phase-04d.md`.

## Outcome

A visitor who unfolds a card sees what to know before leaving: a rule or warning first, then opening hours and ticket prices with their source and the date of the check. Five places offer **Buka rute**, which opens Google Maps at a reviewed entrance. The story page shows the same lines. Everything nobody has checked still says so.

## Decided by Adit on 29 December 2026

The five entrances, picked from marked maps: Istano Basa Pagaruyung A, Masjid Raya A and B, Pantai Air Manis A, Jembatan Siti Nurbaya B and Jam Gadang A. For Masjid Raya the record holds A, which a driver from Jalan Khatib Sulaiman reaches first. Coordinates are in the research file.

## The package

| Path | Use |
| --- | --- |
| `reference/phase-04d.patch` | A complete, tested implementation for `src/` and `tests/`. Start from it. |
| `data/visit-data.json` | The checked facts for eleven records, already contained in the patch. |
| `data/apply-visit-data.mjs` | Writes that data into the records, if you prefer to build the code yourself. |
| `research/visit-facts.md` | Evidence, conflicts and open questions. Save it as `docs/singgah/research/visit-facts.md`. |
| `design/captures/` | The result at 402×874, 1280×720 and 1440×900. |

The patch was written in the design chat. In a separate copy of `5194499` it passed formatting, lint, types, 322 unit tests, both builds and 109 browser tests in Chromium. Read it as you would read a colleague's pull request. Keep what fits, change what does not, and say what you changed and why.

## Scope

1. **Records.** Eleven demo records gain `practical`, `entrance` or both. The stories of Kelok Sembilan and Masjid Raya lose a sentence that the notice now says better. Status stays `demo` and nobody fills in `review`.
2. **Schema.** `practical.notice` is one more fact with a source and dates. `entrance.name` is required and tells visitors where the route ends. An overdue notice becomes “Tanyakan kondisi terbaru sebelum berangkat.”
3. **One presenter.** `src/catalog/visit.ts` turns a record into the lines that people read. The card and the story page both use it, so they can never disagree.
4. **Card.** The notice stands between the lead and the story, so a low screen shows it without scrolling. Prices take a line each. Every checked line names its source and date. On wide screens the picture gives way to the text while the card is unfolded.
5. **Directions.** “Buka rute” is a link in a row of its own above “Ringkas”, which turns quiet. It opens a new tab with `https://www.google.com/maps/dir/?api=1&destination=<lat>%2C<lng>`. No API key, no script from Google, no location prompt from us.
6. **Double click.** At some window heights the link appears where “Lihat detail” was. A second click within half a second must not follow it. Without that guard the browser test fails at 1280×720.
7. **Story page.** The section “Sebelum berangkat” appears once at least one line was checked.
8. **Documents.** Correct what no longer holds, among it these statements in `docs/singgah/research/sumatera-barat-places.md`: that no price, opening hour or coordinate was collected, and the review notes of the eleven places. Describe the presenter, the notice and the entrance name in `architecture.md` and `README.md`. Record the phase in `progress.md`, with captures in `docs/singgah/evidence/phase-04d/`.

## Out of scope

New places, new facts, the hours and fees that stay open, publishing, illustrations or photos, landmark responses (Phase 03), and an in-app route.

## Acceptance

- The eleven records match `visit-data.json`. A unit test lists them by name, so no other record can gain a fact unnoticed.
- Areas never offer directions. A place without a reviewed entrance keeps “Menunggu titik masuk dicek”.
- At 402×714, 402×874, 844×390, 1280×720 and 1440×900 the notice of Kelok Sembilan shows without scrolling, or with the first scroll on the sideways phone.
- “Buka rute” is at least 44 px high and never follows a double click on “Lihat detail”.
- Links that stand below each other in the card are at least 24 px high. Before this phase two sources of one story were 22 px.
- Story pages show the same lines without JavaScript.
- The public build holds no fact, no coordinate and no link to Google Maps.
- Cold transfer on a 390 px phone at 3x stays under 1.5 MB. I measured about 2 KB more than before, so measure it your way again.
- `pnpm check` passes. Never loosen a check to hide a failure.

## Work order

Check the tree, apply the patch with `git apply --check` first, review it, then run `pnpm check`. After that the documents and captures. Stop before any commit and report as `CLAUDE.md` describes. Adit first tries the five routes on his phone.
