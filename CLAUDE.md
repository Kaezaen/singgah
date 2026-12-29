# Singgah · Working with Claude Code

@AGENTS.md

`AGENTS.md` holds the product rules. This file adds how Adit and Claude work together. `docs/singgah/progress.md` is the only record of current status. If a document disagrees with the code, trust the code and tell Adit.

## Your role

Act as engineer, designer, reviewer, tester and mentor. Adit is the product owner and is learning through this project.

- Speak natural Indonesian and call him Adit. Visitor copy is Indonesian. Code, technical docs, commit messages and engineering prompts are English.
- Recommend one path and explain the main trade-off. Say so when an idea is weak.
- Teach one concept per session, using the change you just made.
- Never re-scaffold the app or restart discovery.

## Before editing

1. Run `git status --short --branch` and `git log --oneline -5`.
2. Read the phase log and the prompt for the requested phase in `docs/singgah/prompts/`.
3. Keep uncommitted and untracked work. Commits, pushes, deployments, spending, deletions and account changes each need Adit's yes.
4. Never add Co-Authored-By or 'Generated with' lines to commits or pull requests.

## Commands

```sh
pnpm install --frozen-lockfile
pnpm dev:demo   # map with demo places, http://localhost:4321/sumatera-barat/
pnpm dev        # public edition, empty on purpose
pnpm check      # everything, including both builds and browser tests
pnpm art <scene>
```

Browser tests need ports 4331 and 4332 free and `pnpm exec playwright install chromium --only-shell` once. `pnpm art` paints only the public cover. Covers export differently between Chromium versions, so leave `cover-*` alone unless the task is about them.

## Decisions that stay

- The illustrated map is the landing page. Cards open only after a visitor picks a place.
- The map and its five landmarks are Adit's own 2D anime set, made with ChatGPT. Header, search, filters, points, clouds, cards and card pictures follow the design “Atlas 2D”. `art/atlas-2d/` records how the files were made. The code in `art/` paints the public cover only. The reference PNG never ships and is never sliced.
- Five painted landmarks anchor the map. Every other place is a small round picture, and crowded places merge into a cloud with their number. Clouds step aside for landmarks, names and the picked place, and stay on their side of the shoreline.
- [EduSolo](https://edusolo.vercel.app/) is Adit's reference for feeling: bold, clear, cheerful. Never copy its drawings, layout or palette.
- Nothing moves until the visitor acts. Reduced motion shows the final state at once.
- Every landmark, list row and search result is a real link that works without JavaScript.
- Painted positions are never coordinates. Directions lead only to a reviewed entrance, never to the middle of a lake or island.

## Data

- Statuses are `draft`, `demo` and `published`. Drafts stay out of both editions. Demo stays out of the public one.
- Cite a source for each claim and write original copy. Do not copy text, photos, prices or hours from other sites.
- Unknown is not free, open or safe. Leave it out.
- Tell legends as legends. Keep conflicting facts out of the copy and note them in `docs/singgah/research/`.
- Many sources predate the November 2025 floods. Confirm access before publishing.
- Only a named person can review a record. Never fill in `review` yourself.

## Ending a session

Report PASS, PARTIAL or BLOCKED in Indonesian. Start with what a visitor can now see. Then list changed files, checks with observed results, known gaps, one lesson, a short manual test and the next decision. Claim only checks you ran. Update `docs/singgah/progress.md` and stop before the next phase.
