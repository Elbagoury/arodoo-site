# Research: Arab world network map

## R1. Converting the image to SVG
- **Decision**: a one-off Node script samples the reference PNG on its dot grid (pitch ≈ 19 px) with `sharp`, keeps the cells whose centre is dark/coloured, and writes the coordinates to `arabMapDots.ts`. The component renders one `<circle>` per dot, about 600 dots. The script and its output are committed. The PNG stays in `specs/` only.
- **Rationale**: this keeps the reference's exact silhouette and makes the dots individually addressable (hubs, highlights). There's no runtime image and no new dependency.
- **Alternatives**: auto-trace (potrace) gives blobs, not dots. A hand-drawn path is inaccurate. An `<img>` of an SVG can't be themed with tokens or animated per node.
- **Size control**: emit one `<path>` of zero-length round-capped segments (`M x y h0`) instead of 600 `<circle>`s if the inline size exceeds 25 KB.

## R2. Colour and themes
- **Decision**: an SVG `linearGradient` whose `stop-color` is `var(--color-map-from)` / `var(--color-map-to)`. The reference is blue → teal; it's mapped to arodoo greens (arodoo-dark → arodoo-light in light, arodoo-soft → arodoo-light at lower opacity in dark). Hubs use `--color-map-hub` (arodoo-light) with the existing `--color-arodoo-glow`.
- **Rationale**: CSS variables inside SVG follow `data-theme`. The brand stays green, as the dga-design rule requires.
- **Alternative**: keep the reference's blue/teal. That's off-brand; offer it if the user prefers it.

## R3. RTL / LTR
- **Decision**: never mirror the map (a mirrored map is wrong geography). Position it with logical utilities (`-end-*`). Reverse only the pulse direction with `[dir='rtl'] .arodoo-map-link { animation-direction: reverse }`.

## R4. Motion
- **Decision**: the hubs "breathe" (scale 1 → 1.15, 4 s). Six city nodes drift by ±3 units (`translate`, 9–14 s, staggered). Connectors are quadratic curves with `pathLength=100` and a dash pulse moving along `stroke-dashoffset`, 6 s, staggered. Everything is wrapped in `@media (prefers-reduced-motion: no-preference)`.
- **Rationale**: only compositor-friendly properties are animated, and the slow cycles meet the "slowly moving" request.

## R5. Hub positions
- **Decision**: Riyadh ≈ (x 820, y 300) and Alexandria ≈ (x 600, y 205) in the 1000 × 560 viewBox. The script snaps them to the nearest grid dot. They're rendered after the dots so they're always drawn on top, regardless of the theme or breakpoint.
