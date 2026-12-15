# UI contract: `ArabMap.astro`

Props: `class?: string`, `faint?: boolean` (lower opacity, for section edges). This is the same surface as `Bloodlines`, so the call sites only change the import.

Rendered output:
- `<svg aria-hidden="true" data-arab-map viewBox="0 0 1000 560">`, with no `rtl:-scale-x-100`
- `[data-hub="riyadh"]` and `[data-hub="alexandria"]`, each always present
- `.arodoo-map-link` paths with `pathLength="100"`
- no hex colours; fills reference `url(#…gradient)` or `currentColor`/tokens
