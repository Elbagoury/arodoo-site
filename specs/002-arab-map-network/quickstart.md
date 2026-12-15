# Quickstart: validate the Arab world network map

1. `node scripts/trace-arab-map.mjs specs/002-arab-map-network/arab-map-reference.png` regenerates `src/partials/home/arabMapDots.ts`. The diff should be empty on a clean tree.
2. `npm run test`: the home-page test finds `[data-arab-map]` with both hubs, no mirroring, and no `[data-bloodlines]`.
3. `npm run dev`, then open `/` and `/en/`:
   - The map isn't mirrored, and the pulses run right→left on `/` and left→right on `/en/`.
   - Toggling the theme keeps the dots and hubs visible.
   - With DevTools set to emulate `prefers-reduced-motion: reduce`, the map is static.
   - At 360 px wide there's no horizontal scroll.
4. `npm run build`: the home HTML grows by ≤ 25 KB.
