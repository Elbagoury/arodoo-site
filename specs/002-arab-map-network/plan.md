# Implementation Plan: Arab world network map

**Branch**: `feat/002-arab-map-network` | **Date**: 2026-10-20 | **Spec**: [spec.md](./spec.md)

## Summary
Replace the bloodlines decoration with a static, inline SVG dotted map of the Arab world. The dots come from the reference image, traced once by a script into a committed data file. A small overlay draws two always-present hub nodes (Riyadh, Alexandria), a few city nodes, and curved connectors with travelling pulses. All motion is CSS keyframes, themed by tokens, and switched off under reduced motion.

## Technical Context
- **Language/Version**: TypeScript, Astro 7, Node 24
- **Primary Dependencies**: none added. `sharp`, already installed through Astro, is used only by the one-off tracing script.
- **Storage**: a static data file, `src/partials/home/arabMapDots.ts`
- **Testing**: Vitest with the Astro container API (`src/test/pages.test.ts`)
- **Target Platform**: static HTML on Cloudflare Pages, in evergreen browsers
- **Project Type**: static website
- **Performance Goals**: ≤ 25 KB of added HTML. Only `transform` and `opacity` / `stroke-dashoffset` are animated (no layout work).
- **Constraints**: works without JS, under reduced motion, in RTL and LTR, and in both themes
- **Scale/Scope**: 1 component, 3 call sites, 1 CSS block, 1 script, 1 test

## Constitution Check
`.specify/memory/constitution.md` is an unfilled template, so the gates come from the rules in `.claude/CLAUDE.md`:

| Gate | Status |
|---|---|
| Static only, no fetch/adapter | ✅ The map is inline SVG |
| Page works without JS; motion respects reduced motion | ✅ CSS only, `@media (prefers-reduced-motion)` |
| No hex in components; tokens per the dga-design skill | ✅ New tokens `--color-map-from/-to/-hub/-link` in `global.css` for light and dark |
| Both languages | ✅ The map isn't mirrored; only the pulse direction flips with `[dir=rtl]` |
| Behaviour change ships with a test | ✅ FR-007 |
| No dependency change | ✅ |

Re-check after design: no violations.

## Project Structure
```text
specs/002-arab-map-network/      spec, plan, research, data-model, contracts/, quickstart, reference png
scripts/trace-arab-map.mjs       one-off: reads the reference png with sharp and writes the dot grid
src/partials/home/arabMapDots.ts generated [x, y][] in a 0..1000 × 0..560 viewBox
src/partials/home/ArabMap.astro  replaces Bloodlines.astro
src/partials/home/{Hero,Sectors,PricingDemo}.astro   swap the import
src/styles/global.css            remove .arodoo-flow-*, add .arodoo-map-* and the map tokens
src/test/pages.test.ts           replace the bloodlines test
```
**Structure Decision**: this follows the existing partials/home layout. There is no new directory.

## Complexity Tracking
None.
