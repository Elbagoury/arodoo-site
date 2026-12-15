# Tasks: Arab world network map

**Input**: `specs/002-arab-map-network/` (plan.md, spec.md, research.md, data-model.md, contracts/ArabMap.md, quickstart.md)
**Tests**: the spec requires them (FR-007).

## Phase 1: Setup

- [X] T001 Create `scripts/trace-arab-map.mjs`. It takes the PNG path as argv[2] and reads raw pixels with `sharp` (already installed, add no dependency). It estimates the dot grid pitch (≈19 px in the 1232 × 707 reference) and the origin, keeps grid cells whose centre pixel is non-white (luma < 230), scales them into a `1000 × 560` viewBox rounded to 1 decimal, and writes `src/partials/home/arabMapDots.ts` as `export const DOTS: readonly (readonly [number, number])[] = [...] as const;` with a header comment saying it is generated and how to regenerate it.
- [X] T002 Run `node scripts/trace-arab-map.mjs specs/002-arab-map-network/arab-map-reference.png` and commit the generated `src/partials/home/arabMapDots.ts`. Check that the dot count is about 550–650.

## Phase 2: Foundational

- [X] T003 In `src/styles/global.css`, add the map tokens beside the other arodoo tokens: `--color-map-from: var(--color-arodoo-dark)`, `--color-map-to: var(--color-arodoo-light)`, `--color-map-hub: var(--color-arodoo-light)` and `--color-map-link: var(--color-arodoo-green)`. Redefine `--color-map-from: var(--color-arodoo-soft)` and `--color-map-link: var(--color-arodoo-light)` under `:root[data-theme='dark']` and the existing dark `prefers-color-scheme` block. Use no hex values.

## Phase 3: User Story 1: the visitor sees arodoo's region (P1) 🎯 MVP

**Goal**: a static dotted map with two hubs and connectors replaces the bloodlines.
**Independent test**: render `/` and `/en/`. `[data-arab-map]` exists with both hubs, and `[data-bloodlines]` is gone.

- [X] T004 [US1] In `src/test/pages.test.ts`, replace the test "the bloodlines are decoration, mirrored for Arabic…" with "the Arab map is decoration and is not mirrored". For `/` and `/en/` it checks: `[data-arab-map]` length > 0; each one is `aria-hidden="true"` and its class does not contain `rtl:-scale-x-100`; each contains exactly one `[data-hub="riyadh"]` and one `[data-hub="alexandria"]`; the hub `r` is ≥ 2.5 × the dot radius; `.arodoo-map-link` elements have `pathLength="100"`; and `document.querySelector('[data-bloodlines]')` is null. Run it and see it fail.
- [X] T005 [US1] Create `src/partials/home/ArabMap.astro` per `contracts/ArabMap.md`:
  - Props are `class?: string` and `faint?: boolean`.
  - It renders `<svg aria-hidden="true" data-arab-map viewBox="0 0 1000 560" fill="none">` with a `<linearGradient id>` (unique per instance, e.g. from `crypto.randomUUID()`). Its stops use `style="stop-color: var(--color-map-from)"` / `var(--color-map-to)`, running horizontally west → east.
  - It renders DOTS from `./arabMapDots` as circles with `r="5"` and `fill="url(#id)"`. If the home HTML grows by more than 25 KB, emit a single `<path>` of `M x y h0` segments with `stroke-width="10" stroke-linecap="round"` instead.
  - The nodes are hubs `riyadh` (≈820, 300) and `alexandria` (≈600, 205), snapped to the nearest DOT, plus city nodes `casablanca`, `khartoum`, `amman` and `dubai`, each snapped to its nearest DOT.
  - Links: riyadh–alexandria, riyadh–dubai, riyadh–amman, alexandria–casablanca, alexandria–khartoum. Each is drawn as `M a Q mid-x (min-y − 60) b`, with `class="arodoo-map-link"`, `pathLength="100"` and `stroke="var(--color-map-link)"`.
  - Hubs are `<circle data-hub={id} r="14" class="arodoo-map-hub" fill="var(--color-map-hub)">`, drawn last so they're always on top. "There are exactly two hubs; a hub is never filtered out at any breakpoint." No prop hides them.
  - The root class list is `['pointer-events-none', faint && 'opacity-50', className]`. There's no mirroring.
- [X] T006 [P] [US1] In `src/partials/home/Hero.astro`, replace the `Bloodlines` import and its two uses with `ArabMap`. The desktop one is `class="absolute -end-10 top-16 hidden w-[40rem] lg:block"` (aspect from the viewBox). The mobile one is `faint`, `class="absolute -start-10 bottom-0 w-[28rem] max-w-none opacity-40 lg:hidden"`, inside a parent with `overflow-hidden` so there's no horizontal scroll at 360 px.
- [X] T007 [P] [US1] In `src/partials/home/Sectors.astro`, swap `Bloodlines` → `ArabMap` (`faint`, same placement classes, drop `h-96` in favour of `w-96`).
- [X] T008 [P] [US1] In `src/partials/home/PricingDemo.astro`, swap `Bloodlines` → `ArabMap` (`faint`, `w-80`).
- [X] T009 [US1] Delete `src/partials/home/Bloodlines.astro`, and the `.arodoo-flow-base`, `.arodoo-flow-trace`, `.arodoo-flow-node` rules and `@keyframes arodoo-flow-*` with their comment in `src/styles/global.css`. Run `grep -rn "Bloodlines\|arodoo-flow\|data-bloodlines" src` and expect nothing. Then T004 passes.

## Phase 4: User Story 2: calm, optional motion (P2)

**Goal**: slow drifting nodes and travelling pulses, reversed in RTL and off under reduced motion.
**Independent test**: the CSS rules exist inside `prefers-reduced-motion: no-preference`; with `dir=rtl`, the link animation is reversed.

- [X] T010 [US2] In `src/styles/global.css`, add a `.arodoo-map-*` block with a comment:
  - `.arodoo-map-link`: `stroke-width: 2; stroke-linecap: round; opacity: .35; stroke-dasharray: 12 88;` and `filter: drop-shadow(0 0 .25rem var(--color-arodoo-glow))`.
  - `.arodoo-map-node`: `transform-box: fill-box; transform-origin: center`.
  - `.arodoo-map-hub` gets the same and the glow filter.
  - Inside `@media (prefers-reduced-motion: no-preference)`:
    - `.arodoo-map-link { animation: arodoo-map-pulse 6s linear var(--map-delay,0s) infinite }`, where `@keyframes arodoo-map-pulse { from { stroke-dashoffset: 100 } to { stroke-dashoffset: 0 } }`
    - `.arodoo-map-node { animation: arodoo-map-drift var(--map-dur,11s) ease-in-out var(--map-delay,0s) infinite alternate }`, where the keyframes translate between `0 0` and `3px -3px`
    - `.arodoo-map-hub { animation: arodoo-map-breathe 4s ease-in-out infinite alternate }`, which scales from 1 to 1.15
    - `[dir='rtl'] .arodoo-map-link { animation-direction: reverse }`
- [X] T011 [US2] In `src/partials/home/ArabMap.astro`, give each link `style={`--map-delay: ${i * 1.2}s`}`. Give each city node `class="arodoo-map-node"` and `style={`--map-delay: ${i * 1.7}s; --map-dur: ${9 + i}s`}`. Each link's path starts at the hub, so LTR flows outward and RTL flows inward toward the hubs.
- [X] T012 [US2] In `src/test/pages.test.ts`, extend the T004 test: each city node has `class` containing `arodoo-map-node`, and each link has an inline `--map-delay`.

## Phase 5: Polish

- [X] T013 Run `npm run typecheck`, `npm run test` and `npm run build`. Compare the size of `dist/index.html` against main (≤ 25 KB growth). If it's over, apply the single-path fallback from T005.
- [X] T014 Walk through the steps in `specs/002-arab-map-network/quickstart.md`: both themes, both languages, reduced motion, and 360 px width.
- [X] T015 Run the `reviewer` agent on the diff, fix its findings, then commit on `feat/002-arab-map-network` and open the PR (`gh-pr` skill) with the test results.

## Dependencies
T001 → T002 → T005. T003 → T005. T004 comes before T005 (test first). T005 → T006–T008 [P] → T009. US2 (T010–T012) needs US1. T013–T015 run last.

## Parallel examples
- US1: T006, T007 and T008 edit different files and can run together once T005 is done.

## Strategy
MVP = Phases 1–3: a static map that already ships value without motion. Phase 4 adds the motion.
