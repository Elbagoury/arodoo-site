# Contract: UI behaviour (what the tests assert)

## Direction and motion
- The hero bloodline SVG is `aria-hidden`. With `dir="rtl"` it carries the mirrored class, so traces run right to left; with `dir="ltr"` they run left to right.
- The business-flow card is an ordered list (`<ol>`) of four steps with visible text in each language. At most one step has `data-active` at a time.
- Under `prefers-reduced-motion: reduce`, no infinite animation runs (the CSS sets `animation: none`), and every trace and step is fully visible.

## Navigation
- The header nav contains links to products, industries, pricing, e-invoicing and resources (articles, glossary, docs, tools). It also has the language switch and the register CTA.
- On mobile, a "Menu" button with `aria-expanded` opens a drawer that contains the same links.
- The language switch on an unpaired entry links to the other language's section listing.

## Quick search
- A "Search" button (accessible name in both languages; shortcut Ctrl/⌘ K) opens a modal `dialog` with a labelled `searchbox`.
- Typing filters the results, which are shown as links. Esc closes the dialog and returns focus to the button.
- Without JS, the button is hidden and a link to `/articles` stands in for it.

## Glossary
- Letter chips are in-page links to `#letter-<x>`.
- A labelled filter input narrows the term list as the visitor types. A live region announces the result count, and an empty state shows "no matches".

## Long pages (articles, docs, glossary terms)
- A `nav` with a table-of-contents label lists the H2 and H3 headings. The heading in view gets `aria-current="true"`.
- A reading-progress bar is `aria-hidden` and is presentation only.

## Wave checker
- A labelled revenue input (or band `select`) and a result region with `aria-live="polite"`.
- Revenue 2,000,000 → "Wave 20"
- Revenue 400,000 → "Wave 24"
- Revenue 100,000 → "not yet announced"
- The page always shows the full wave table and the date of the last review.

## Registration
- Unchanged: `mailto:` to `VITE_CONTACT_EMAIL`, and the form says it cannot send when that variable is unset.
