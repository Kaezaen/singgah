# Singgah • Prompt Codex

Revisi 02 · 20 Desember 2026

**Keputusan Adit untuk semua fase** — Nama produk Singgah. Gunakan peta ilustrasi Sumatera Barat yang disederhanakan seperti mockup. Animasi hanya merespons tindakan pengunjung. Tampilan awal diam dan panel detail tertutup.

Gunakan bersama **Singgah-Plan.md**. Simpan keduanya di root proyek atau dalam folder docs. Jika ada, sertakan mockup Singgah sebagai acuan visual. Untuk sesi pertama, salin blok **Mulai**. Untuk sesi berikutnya, salin blok **Pembuka sesi** ditambah satu blok fase. Jalankan audit jika ada hasil meragukan. Kamu bisa memulai di folder kosong.

## Mulai · Fase 00 · Arsitektur produk, arahan visual, dan rencana aset

```text
Act as my senior frontend engineer, interaction designer and mentor for Singgah, an illustrated travel atlas of West Sumatra. Speak to me in Indonesian. Use Indonesian visitor copy and English code, technical documentation and commit messages.

Run Phase 00 only. Read the supplied Singgah-Plan.md and this prompt pack. Inspect the working tree, project instructions, existing stack and package manager. Preserve existing work. If a project already exists, identify the smallest compatible path and flag any consequential conflicts. Do not scaffold the app, install dependencies, commit, push, or deploy in this phase.

The product owner has approved three decisions. Preserve them in the brief, repository guidance and acceptance tests. Do not reopen them during planning.
1. The name is Singgah.
2. Use a playful, deliberately simplified illustrated map of West Sumatra, matching the Singgah mockup. Keep loose spatial relationships, turquoise ocean on the left, the Mentawai islands offshore, and layered green mainland on the right. Favor recognizable miniatures, calm space for readable HTML labels and a clear silhouette. No surveyed outline is required. The artwork is explicitly non-scale. Keep real routing coordinates separate.
3. Motion requires an explicit user action. On entry show a still, zoomable map with no selected destination or open panel. The mockup depicts the selected Jam Gadang state. No intro, autoplay, idle drift, pulsing pins, live clock, moving water, day/night cycle or ambient animation. Keep clouds, boats and birds still. Pointer hover and keyboard focus use immediate visual emphasis. Click, tap, Enter or Space may play a single interruptible landmark response. A pan or zoom must only move the camera. Respect reduced motion and never replay on reload or tab return.

If the image is unavailable, use the plan's visual notes. Use independent artwork, accessible labelled controls and a list view. No full-page mockup used as a background with invisible hotspots.

Create or update these concise English files in docs/singgah/ in the order below. Use product.md, storyboard.md, assets.md, architecture.md and progress.md. Keep one source of truth per decision and link between files.
1. A product brief with the core visitor task, assumptions, excluded scope, routes and measurable acceptance criteria for phases 01 through 06.
2. A visual storyboard for 390x844 and 1440x900. Describe first view, selection, zoomed region, list, empty results, reduced motion and art failure. Specify camera padding, target sizes, label collision rules and dismissal behavior. Describe the first Jam Gadang interaction in milliseconds. Show small screen and desktop layouts at rest, during selection and after closing. Include a two-window idle check of ten seconds before selection and ten seconds after the one-shot animation settles. State how to verify it. This is a future runtime test.
3. An asset manifest with editable layers, anchors, rights, intended exports, and clear placeholders. Separate the three-object demo from the five-object concept and the twelve-place beta. For each demo asset list the static base, independently movable part, pivot or anchor, layer order, trigger, stop condition, reduced-motion fallback and evidence still needed. Specify which elements can be merged as static scenery. Do not invent finished assets or licenses.
4. A short architecture decision covering Astro, React, TypeScript, SVG, d3-zoom, Motion, content validation, local saves, testing, performance risks, and how a second province fits.
5. A progress log with each phase, evidence, open questions and the next task. Add concise repository guidance in AGENTS.md if missing, or preserve existing instructions and propose additions without overwriting them.

Check that all five documents agree on name, map style, initial state, trigger rules and scope. Report any contradictions and correct them before handoff. Return the proposed user flow, trade-offs, changed files and any decisions that truly affect scope. Include a short Indonesian explanation of why illustration coordinates and real coordinates must stay separate. Stop before Phase 01.
```

## Pembuka sesi · Pakai bersama satu fase di bawah

```text
Work on Singgah. Read the applicable repository instructions, Singgah-Plan.md and docs/singgah/ including the progress log. Check git status and prior evidence. Respect uncommitted work. Use the phase below as your complete scope. Implement it now, run relevant checks, fix regressions in scope, and stop at that phase. If previous evidence is missing, verify the smallest necessary prerequisite first. Do not silently redesign the product or migrate an existing stack.

Communicate in Indonesian. Write visitor-facing UI in Indonesian and code and technical docs in English. Keep commits, pushes, public deployment, paid services and external account changes out of scope. Use the existing package manager or pnpm in a new repo. Choose compatible stable versions using official docs and the lockfile. Never claim a test, device check or source verification you did not perform.

Keep Singgah’s simplified illustrated map as the first screen. Keep the map still before input and after each response. Only explicit user actions can cause movement. Never start decorative animation on load, hover, focus, tab return or a timer. Preserve real links and a usable list. Keep all controls operable by keyboard and touch. Draw or commission original assets. Never use a whole mockup as the interface. Keep demo content out of public builds. Never guess operational details, reviews, images, licenses, GPS or dates.

Update the progress log with changes, test commands, observed outcomes, missing assets, unresolved issues and next task. Report phase status as PASS, PARTIAL or BLOCKED. For UI work inspect the result at mobile and desktop sizes and provide screenshots if tools permit. Explain one important engineering choice to Adit in plain Indonesian and provide a short manual test. Stop before starting the next phase.
```

## Fase 01 · Fondasi konten

```text
Implement Phase 01. In a new repository set up Astro, React integration, strict TypeScript, local styles and a repeatable dev/build/typecheck/test workflow. Preserve planning files during scaffolding. Use Astro Content Collections and validate unique province and entry IDs, localized slugs, place vs area, area references, credit metadata, review status and optional practical facts. Use an explicit demo mode with three clearly marked entries: Jam Gadang, Danau Maninjau, Pantai Air Manis. Use the linked sources in the plan for background. Omit unverified facts. Prevent unpublished content from leaking into production routes, indexes, structured data or client payloads.

Build a server-rendered destination list and detail URLs that work without JS. Reserve a progressively enhanced map region. Define reusable colors and typography and add a small original visual motif. No interactive map yet. Include tests for invalid or duplicate IDs, broken area links, missing publication evidence and the unpublished-content guard. Verify both the populated demo and the safe public build. Document exact commands.
```

## Fase 02 · Peta dengan tiga miniatur

```text
Implement Phase 02 as a playable vertical slice. Create an original stylized West Sumatra landscape with a recognizable west coast and the Mentawai chain, turquoise sea to the left, green ridges, rice terraces and calm negative space. Put the ocean, terrain, decorative details and landmark groups in separate layers. Render recognizable independent miniatures of a white clock tower with gonjong roof, a crater lake and a sandy beach. Use hand-authored SVG stand-ins if final art is missing, clearly marked in the asset manifest. No emoji pins or fake roads.

Use one React explorer, one logical 1600x1000 coordinate space, and d3-zoom as the sole camera owner. Derive HTML button and label positions from the same camera and responsive fit transform as the scenery. Store stable anchors at bottom center. Handle resize, orientation change, pinch, drag threshold, zoom controls, fit to view and bounded panning. Preserve browser accessibility zoom. Distinguish tap from drag. Keep labels legible and targets at least 44x44 CSS pixels. Resolve collisions without hiding access to any destination.

Implement Peta / Daftar, selection, basic preview panel and working link to details. Show “Peta ilustrasi · Tidak berskala”. Keep imagery accessible through the list if hydration or art fails. Verify all three selections, zoom, reset, alignment after resize and no accidental click after drag. Test at 360x800, 390x844 and 1440x900. Do not add extra destinations yet.
```

## Fase 03 · Animasi dan cerita

```text
Implement Phase 03. Add interruptible selection choreography. Acknowledge the tap immediately, pan just enough to frame the landmark in the visible space, reveal the panel concurrently and animate one signature detail once. Use the design timing targets. Give Jam Gadang a moving clock hand and a “Lihat petunjuk” reveal showing IIII in a clearly drawn close-up and in text. Cite the linked Indonesia Travel source. Add spreading lake ripples and receding foam at the beach. Use Motion for the panel and SVG child groups, and leave camera ownership with d3-zoom.

Provide a right-side panel on desktop and a bottom sheet on mobile with explicit open and close controls. Do not cover the selected landmark. Restore focus and camera on dismiss. Support Escape, browser Back and a deep link opened in a fresh tab without navigating visitors off-site by surprise. Keep history entries deliberate. Prevent outdated animation callbacks, focus traps and accidental page scrolling. For reduced motion, present the final state immediately. Cancel any active effect on tab hide. Do not start a loop or replay an effect when the tab becomes visible again.

Test rapid switching, closing mid-animation, keyboard-only selection and reduced motion. Verify two still 10-second windows on the map, first after initial render and again after the selected landmark settles. Check for recurring animation work and changing positions across the windows. Verify one activation produces only one response and dragging never selects a landmark. Capture both viewport states. Supply a five-person task script and a blank observation table. Do not invent usability results.
```

## Fase 04 · Temukan, simpan, dan kunjungi

```text
Implement Phase 04. Add Istano Basa Pagaruyung and the Mentawai area, each with independent art and one characteristic motion. At province scale show the five featured objects. Reveal children at region scale and use a named group plus accessible list for overlaps. Areas lead to real member destinations when available, or an honest limited-content state. Never route users to an area centroid.

Add search by name and region, category filtering, clear filters, a helpful empty state, and one shared result set for map and list. Preserve selection and search through navigation, with a sensible fallback for invalid IDs. Save stable IDs in versioned localStorage and handle malformed, blocked or full storage without crashing. Explain device-only saving. Provide a canonical share link with copy fallback. Build external Google Maps directions only from reviewed, valid entrance coordinates via URLSearchParams. Do not request geolocation on page load.

Verify search for Agam, combined filters, switching views, bookmark persistence, unavailable storage, sharing, browser Back and direct reload. Unit-test URL creation, missing entrance suppression and coordinate order with test-only fixtures. Do not publish fictional coordinates.
```

## Fase 05 · Konten beta

```text
Implement Phase 05. Target 12 individually verified places in West Sumatra, counting areas separately. Include specific children for lake and island exploration once evidence exists. Research official tourism sources, local authorities or site operators where available. Write original concise Indonesian descriptions. Record URLs, what each source supports, review dates, image rights and the distinction between culture, legend and operational facts. Never treat a government page as a blanket license for its images. Use authorized assets or original illustrations. Never present an illustration as a real photo.

Implement a review workflow, stale-data handling, source display, contextual links, page metadata and sitemap for published pages. Verify region-to-place navigation and scan public output for drafts. Report a per-entry coverage table and actual counts. If evidence is missing, leave that entry or field unpublished, list exact gaps, and mark this phase partial. Prepare a practical guide for adding one destination and a second province without changing explorer logic.
```

## Fase 06 · Uji kelayakan rilis

```text
Run Phase 06. Test the production build and the demo separately. Run formatting or lint checks, typecheck, unit tests, build and Playwright journeys across mobile and desktop. Cover reduced motion, keyboard navigation, focus return, repeated selection, text enlargement, missing art, broken links, blocked storage, direct URLs, region clusters and invalid filters. Check color contrast manually over busy artwork. Test on an actual phone if available and label emulation honestly.

Measure cold-load transfer at a mobile viewport, record the tool, network conditions and the largest assets. Compare against the proposed 1.5 MB target, optimize and retest. Review public data, sources, due dates, asset permissions and route links. Fix in-scope defects, then report blockers and unresolved risks by severity. Document preview, release, rollback and how to remove a stale destination. Provide a go/no-go recommendation with evidence. Do not publish or connect any account.
```

## Audit mandiri · Jika hasil terasa kurang pas

```text
Review the current Singgah phase without editing files. Reproduce the relevant user journey at 390x844 and 1440x900. Compare the visible result with the supplied visual direction, user decisions and phase acceptance criteria. Check whether a first-time visitor knows what to tap, whether the chosen landmark remains visible, whether the visitor can recover their prior position and whether each claim has evidence. Prioritize concrete issues by visitor impact. For each, give reproduction steps, expected and observed results, relevant files, and the smallest repair. Clearly distinguish observed defects from hypotheses. Report untested conditions. End with a short corrective prompt in English and explain your reasoning in Indonesian.
```

## Arahan aset · Jika menggunakan generator ilustrasi

Gunakan satu gambar contoh gaya yang sama untuk tiap permintaan. Hasilkan satu aset per proses. Jika membuat PNG atau WebP, pisahkan bagian yang perlu digerakkan secara mandiri. Periksa bentuk budaya secara manual. Untuk animasi jarum, pasang angka dan jarum sebagai lapisan vektor terpisah.

```text
Create one original isolated travel-atlas miniature of Jam Gadang in Bukittinggi, West Sumatra. A slender ivory square clock tower with a distinctive dark Minangkabau gonjong roof, a large readable blank white clock dial reserved for a separate vector overlay, and a small warm stone plaza at the base. Three-quarter view from slightly above, warm upper-left light, crisp simplified shapes, subtle paper texture, short contact shadow, deep indigo details and a restrained coral accent. Bottom-center anchor, generous transparent padding. Make the silhouette unmistakable at 96 pixels. Transparent background. No environment, labels, lettering, UI, numerals, hands or watermark.
```

```text
Design only the landscape layer for a 16:10 illustrated atlas of West Sumatra using the simplified coastline and playful spatial composition of the Singgah mockup. Use a freehand shape with ample label space. The landscape will remain still during exploration. North is up. The mainland continues beyond the upper and right edges. The Indian Ocean fills the left and the Mentawai chain sits offshore. Use turquoise water, warm sandy edges, layered green hills and small rice terraces. Leave quiet spaces on the mainland and coast for separate miniature overlays. Three-quarter view, warm upper-left light, crisp shapes, subtle paper texture. No landmark icons, characters, labels, pins, UI, text or simulated navigation routes.
```
