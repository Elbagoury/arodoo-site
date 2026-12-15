# Data model: Arab world network map

Static build-time data only.

- **Dot**: `[x: number, y: number]` in a 1000 × 560 viewBox. Generated into `arabMapDots.ts` (`export const DOTS: readonly (readonly [number, number])[]`).
- **Node**: `{ id: string; x: number; y: number; kind: 'hub' | 'city' }`. There are exactly two hubs: `riyadh`, `alexandria`. They're validated by a test.
- **Link**: `{ from: Node['id']; to: Node['id'] }`. Both ends must exist; it's rendered as a quadratic curve bowed upward.

Rule: a hub is never filtered out at any breakpoint. The component takes no prop that could hide it.
