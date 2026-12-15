# Feature Specification: Arab world network map

**Feature Branch**: `feat/002-arab-map-network`
**Created**: 2026-10-20
**Status**: Draft
**Input**: "Update the design and convert this Arab world map image to SVG to replace the bloodlines. It should have slowly moving nodes and moving connectors between nodes, work with the dark and light themes, RTL and LTR. Egypt and Saudi Arabia should always appear, with one big node in Saudi Arabia and one in Egypt."
**Reference**: [arab-map-reference.png](./arab-map-reference.png) (a dotted map of the Arab world, blue in the west fading to teal in the east)

## User Scenarios & Testing

### User Story 1: The visitor sees arodoo's region at a glance (P1)
On the home page, a visitor sees a dotted map of the Arab world where the bloodlines used to be. Two large nodes, one in Saudi Arabia (Riyadh) and one in Egypt (Alexandria), mark arodoo's offices. Connectors carry a slow pulse between them and other cities.

**Acceptance**
1. Given `/` or `/en/`, when the home page loads, then the map is shown in the hero and no bloodlines remain anywhere on the site.
2. Given either language, then the map is geographically correct (it is never mirrored), and the Saudi and Egypt nodes are always present and larger than any other node.
3. Given light or dark theme, then dots, nodes and connectors stay visible against the background, and no colour is hardcoded in a component.

### User Story 2: The motion is calm and optional (P2)
1. Given motion is allowed, then a few nodes drift slowly (a cycle of 8 s or more) and a pulse travels along each connector. In Arabic the pulses read right to left (east to west); in English, left to right.
2. Given `prefers-reduced-motion: reduce`, then the map is static and complete.
3. Given JavaScript is disabled, then the map renders in full (pure SVG and CSS).

### Edge cases
- Narrow screens: on mobile the map shrinks and fades behind the content. It never causes horizontal scroll.
- Screen readers: the map is decoration (`aria-hidden`). The offices are already listed as text in the footer.

## Requirements
- **FR-001**: Replace `Bloodlines.astro` and its uses (Hero, Sectors, PricingDemo) with one `ArabMap.astro`. Delete the bloodline CSS.
- **FR-002**: The dots are traced from the reference image into static coordinates committed to the repo. There is no runtime image.
- **FR-003**: There are exactly two "hub" nodes (Riyadh, Alexandria). They are always rendered, at radius ≥ 2.5× a dot.
- **FR-004**: 4–6 connectors link the hubs to city nodes (e.g. Dubai, Amman, Casablanca, Khartoum) and to each other. Each carries an animated pulse.
- **FR-005**: Colours come from tokens only: a gradient between two theme tokens, redefined for dark.
- **FR-006**: Animation is CSS only and is disabled under reduced motion.
- **FR-007**: A test asserts the map is `aria-hidden`, has the two hubs, is not mirrored in RTL, and that no `[data-bloodlines]` remains.

## Success Criteria
- **SC-001**: The typecheck, tests and build pass. The SVG adds ≤ 25 KB to the home HTML.
- **SC-002**: No layout shift or horizontal scroll at 360 px width in either language.
