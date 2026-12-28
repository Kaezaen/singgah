# Singgah · Product brief

Help someone choose a place in Sumatera Barat, understand one reason to visit, then save it or get directions to a verified entrance. A visitor who already knows a name should be able to skip browsing.

## Approved decisions and acceptance checks

These apply to every phase that exposes the relevant surface. The [plan](../../Singgah-Plan.md) and [phase prompts](../../Singgah-Codex.md) supply the original brief.

| Decision | How to accept it |
| --- | --- |
| Name | Check that the header, page titles and shared pages identify **Singgah**. |
| Playful, simplified illustrated West Sumatra | At province fit, see an ocean-blue sea on the left, the Mentawai chain offshore and layered green mainland on the right. North is up. Check the recognizable coast, relative positions, distinct miniatures, quiet space for HTML labels and visible “Peta ilustrasi · Tidak berskala”. No surveyed boundary, simulated roads or mockup hotspots. Moving an art anchor must never change a route. |
| Movement requires explicit action | A fresh explorer shows a still, zoomable map. Zero selections, zero open panels. The mockup shows a later selection. Hover and focus change emphasis instantly. Only click, tap, Enter or Space on a destination control may start one interruptible response. Pan, pinch, zoom and fit move only the camera. No intro, live clock, pulses, drift, cycles or ambient movement. Reload, history and tab return never replay motion. Reduced motion is immediate. Run the [two idle windows](storyboard.md#idle-test). |

## Visitor journey and routes

**Approved on 27 December 2026.** The illustrated map is the landing page. It opens without cards. Picking a place opens one card with its story. Most places are small painted points. Only a few keep a miniature. A directory of cards is only the fallback for a province without a map.

1. Open `/sumatera-barat/`. Explore **Peta**, switch to **Daftar**, or type a name or region in “Mau singgah ke mana?”. Both views use the same filtered entries.
2. Pick one object. Keep it visible alongside its name, region, short hook and **Lihat detail**. Close to recover the prior view or follow the real link.
3. Read a place at `/sumatera-barat/tempat/jam-gadang/` or an area at `/sumatera-barat/kawasan/mentawai/`. An area lists verified members or explains the gap. Only a place with a reviewed, current entrance can offer **Buka rute**.
4. **Simpan** adds a device-local bookmark to **Simpanan**. Share the canonical detail URL. **Lihat di peta** uses `/sumatera-barat/?pilih=<id>` and opens the final, still state. Back from detail restores exploration context.

Assume responsive Indonesian web, no account, static publishing and editorial review. Route examples describe the intended structure and confer no publication status. Exclude booking, public reviews, AI, account sync, a routing engine, location prompts on entry, multilingual UI and a second live province.

## Phase gates

Each row adds to the previous checks. The [storyboard](storyboard.md) depicts the eventual controls. Introduce them only when functional.

| Phase | Evidence required to pass |
| --- | --- |
| 01 · Foundation | Build, typecheck and tests pass. All three [demo entries](assets.md#demo) have usable HTML links and details with JavaScript disabled. Reject duplicate IDs/slugs, broken area references and missing publication evidence. Find zero demo or draft records in public HTML, routes, indexes, metadata and client payloads. Show one original motif and reserve the map region. |
| 02 · Map | At 360×800, 390×844 and 1440×900 select and dismiss all three miniatures by touch or pointer and keyboard. Inspect the approved composition and initial state. Fit, drag, pinch, zoom, resize and rotate with zero accidental selections, overlapping targets or anchor drift. Check list access with failed art. |
| 03 · Response | Meet [selection timing](storyboard.md#first-jam-gadang-selection) and both idle windows. Verify all three effects, sourced IIII reveal, rapid replacement, mid-response dismissal, focus return, Back, direct links and reduced motion. Prepare the five-person task and blank observation sheet. Target ≥4/5 unaided completions before extending the art. Record actual results separately. |
| 04 · Visit | Show five featured objects. Compare result IDs across views for “Agam”, combined filters and no matches. Check clusters, empty areas, saved IDs after reload, blocked/full storage, canonical sharing and Back. Use fixtures to test latitude first. Never offer directions to areas or unreviewed entrances. |
| 05 · Beta | Target 12 individually verified places, counting areas separately. Audit sources, dates, rights, stale facts, area links, metadata, sitemap and draft exclusion per entry. Report actual coverage and mark partial for missing evidence. Document adding a place and another province. |
| 06 · Readiness | Check format/lint, types, units, builds and mobile/desktop journeys for demo and public separately. Include accessibility, failure recovery and link checks. Measure cold mobile transfer against 1.5 MB. Record conditions, largest assets and retest. Require zero critical issues, a content review, preview/rollback instructions and an evidence-based go/no-go. Publication remains Adit’s decision. |

See [architecture](architecture.md) for implementation choices and [progress](progress.md) for evidence and open work.
