# Phase 04D · Finish

Brief for Claude Code, opened in `D:\Project\Singgah`. It continues [phase-04d.md](phase-04d.md), which stopped before the documents were complete.

---

Your second reading of the sources was right on every point I could check. `corrections.patch` in this package answers it. It was made on your uncommitted tree of 29 December 2026, 22:37 WIB, on top of `5194499`. In a separate copy your version with these corrections passed formatting, lint, types, 325 unit tests, both builds and 116 browser tests in Chromium.

Keep the unpacked package outside the project. Inspect `git status` first, run `git apply --check`, then apply the patch and review it.

## Decided by Adit with this message

The entrance of Istano Basa Pagaruyung moves 40 m, from the gate that OpenStreetMap tags as locked to the nearest lane into the car park: “Pintu parkir besar”, -0.47277, 100.62135.

## What the patch changes

| Record or file | Change |
| --- | --- |
| Danau Maninjau | The notice follows Metrotvnews of 18 December: vehicles pass in turns. |
| Lembah Harau | “Rp5.000” without “per orang”. |
| Jam Gadang | The notice cites Kompas of October 2025, which you read in full. |
| Kelok Sembilan | The notice cites ANTARA of 14 April 2024, which states the ban itself. |
| Ngarai Sianok, Lobang Jepang | The price list names both places. The hours stay at 08.00–17.00, the time on which every source agrees. |
| Masjid Raya | The entrance is called “Gerbang selatan, di depan Kupi Batigo”. The mosque names that gate for cars and motorbikes, and Google Maps puts Kupi Batigo across the street from the point. |
| Jembatan Siti Nurbaya | The entrance is called “Jalan Nipah, di samping tanjakan jembatan”. The point stays. A test route on Google Maps came from Jalan Pulau Karam, ended on the lower lane and did not climb the ramp. |
| Mentawai | Unchanged. “Per kunjungan” already belongs to domestic surfers only. |
| `SearchBox.tsx` | Fixes the Safari finding from your review after Phase 04C. A press inside the results no longer takes the focus away from the field, so the list stays open until the click. The new browser test fails without it. |
| `visit-facts.md` | Holds the new evidence, and what your second reading led to. |

## Still to do

1. Save this brief as `docs/singgah/prompts/phase-04d-finish.md`.
2. Captures in `docs/singgah/evidence/phase-04d/` at 402×874, 1280×720 and 1440×900: the card of Istano Basa Pagaruyung, Kelok Sembilan, Masjid Raya and Danau Maninjau, and one story page.
3. Cold transfer on a 390 px phone at 3x, measured as before. The limit is 1.5 MB.
4. One review pass over the whole difference to `5194499`. Fix what is wrong, keep the rest.
5. `pnpm check`, alone, with nothing measured beside it. Never loosen a check to hide a failure.
6. `progress.md`: replace “PARTIAL, unfinished” with the result, the numbers you saw and the known gaps. Mark the Safari finding as fixed in Chromium's terms and open until Adit has pressed a result on his iPhone. Keep the other three findings of that review as open work.

## Commit

Adit agrees to one new commit once `pnpm check` passes: `feat: add visit facts and directions`. No amend, no Co-Authored-By line, nothing from `Claude outputs/`. **Do not push.** Adit first tries the routes and the search on his iPhone.

Then report in Indonesian as `CLAUDE.md` describes, with `git status` and `git log --oneline -3`.
