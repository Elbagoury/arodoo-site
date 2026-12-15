---
name: dga-design
description: Saudi DGA design language combined with Microsoft Dynamics 365 Business Central layout and interaction patterns for the existing React and Tailwind frontend.
---

# DGA design for the arodoo website

**UI/UX = Microsoft Dynamics 365 Business Central. Colours, typography, accessibility and RTL = Saudi DGA.**

Apply these where they fit the page. The website's existing design is the baseline: preserve it, and change a page only when a rule below is broken.

## Rules

- Use shared components and design tokens. No page-specific styling workarounds and no global CSS overrides.
- Accessible contrast, spacing, keyboard navigation, visible focus and semantic HTML.
- Arabic and English. RTL and LTR must be correct wherever a string is localised.
- IBM Plex Sans Arabic is the typeface (self-hosted in `src/assets/fonts`).
- Icons: the site currently uses `lucide-react`. The brief's `Icon` component with Google Material Symbols does not exist in this repository. Do not introduce Material Symbols or another icon set without an explicit decision recorded in the PR.
- Never hardcode hex colours in a component. Use the tokens in `src/styles/global.css` through the Tailwind names in `tailwind.config.mjs`.
- Do not import `platformscode-new-react`: its global CSS reset conflicts with the Tailwind design.
- Do not redesign working pages, and do not replace the component system with a large UI framework.
- Do not read `web/dga_examples` unless the user explicitly asks. That directory is not part of this repository.

## Tokens (use the role, not the palette step)

| Role | Class | Notes |
|---|---|---|
| Heading and body text | `text-ink`, `text-ink-muted` | Never `neutral-400` or lighter as text |
| Help and metadata | `text-ink-subtle` | Passes contrast on white |
| Page and card surfaces | `bg-white`, `bg-surface-muted`, `bg-surface-sunken` | |
| Hairline border | `border-border` | |
| Control border | `border-border-strong` | At least 3:1 |
| Action | `bg-primary`, `hover:bg-primary-hover`, `active:bg-primary-active`, `text-primary-text` | One solid primary action per screen |
| Dark band and header | `bg-surface-inverse`, `arodoo-gradient-deep`, `arodoo-dot-grid` | White text only |
| Status | `success`, `warning`, `danger`, `info` with `-surface` and `-border` | Never colour alone: pair with text or an icon |
| Accent | `gold-*`, `lavender-*` | Highlights only. Never a button fill or text on white below step 700 |

Palette steps are defined in `src/styles/global.css` as `--color-*` custom properties. The articles' dark theme (`data-theme="dark"` on `<html>`, applied inside `.arodoo-themed`) redefines the semantic roles above; it only works for components that use those roles, so use `bg-surface`, not `bg-white`, on anything that can appear on an article page. Do not add opacity modifiers to tokens (`bg-primary/50` emits nothing).

## Shared primitives (`src/components/ui`)

| Need | Use |
|---|---|
| Action | `Button` (React; `variant` primary, secondary, danger, ghost; `size`; `loading`). A link that looks like a button: `buttonClass()` on the `<a>`. Never nest a `<button>` in a link |
| Container | `Card.astro` (`padding`, `as`) |
| Page title | `PageHeader.astro` |
| Form field | `FormField` (label, `hint`, `error`, `required`) wrapping `Input`. It wires `aria-invalid` and `aria-describedby` for you |
| Feedback | `Alert` (`error` is assertive; `info`, `success`, `warning` are polite) |
| Brand | `Logo.astro` (inline SVG, follows `currentColor`) |
| Paged list | `Pagination.astro` (links with `aria-current="page"`; renders nothing for one page) |
| Language | `LanguageSwitcher.astro` (in `components/layout`; links to the page in each language) |
| Dark theme switch | `ThemeToggle.astro` (in `components/layout`, for the dark site header) |
| Rendered Markdown | the `arodoo-prose` class in `global.css` |

Static pieces are `.astro` components; the form controls (`Button`, `FormField`, `Input`, `Label`, `Alert`) are React, for the registration and wave-checker islands, and exported from `index.ts`. If a needed component is missing, add it once in `components/ui` and use it. Do not write one-off versions in a page.

## Typography and scale

- Page title `h1`: `text-4xl font-bold` on the hero, `text-3xl` in sections. Section headings `h2`: `text-3xl font-bold` (`sm:text-4xl`). Card headings `h3`: `text-base font-semibold`.
- Body: `text-sm` in cards, `text-lg` for hero sub-copy.
- Spacing on a 4px grid. Sections use `py-16 sm:py-20` and `px-4`, with content up to `max-w-6xl`.
- Radius: controls 4px (`rounded`), panels 8px (`rounded-md`), cards 16px (`rounded-lg`), circles for icon chips.
- Shadows: `shadow-xs` on cards and FAQ panels only.
- Motion: respect `prefers-reduced-motion` (already global in `global.css`).

## RTL

- Use logical utilities only: `ms/me`, `ps/pe`, `start/end`, `text-start/end`, `border-s/e`, `rounded-s/e`. Never `ml/mr/pl/pr/left/right/text-left`.
- Directional icons (arrows, back chevrons) get `rtl:rotate-180`.
- LTR values inside Arabic text (email addresses, phone numbers, codes): `dir="ltr"` on the element, or the `arodoo-ltr` class.
- The document direction is set by `I18nProvider` on `<html>`. Components do not switch direction themselves.

## Accessibility floor (WCAG 2.1 AA)

- Small text: 4.5:1 contrast. Large text and controls: 3:1.
- Every control has an accessible name (`<label>` or `aria-label`).
- Global `:focus-visible` outline is the focus style. Do not add a second ring.
- Errors: a message in text, `aria-invalid="true"`, and `aria-describedby` (`FormField` does this).
- Heading order: one `h1` per page, then `h2`, then `h3`.
- Skip link: `.arodoo-skip-link` exists in `global.css`. Use it on pages that have a repeated header.

## Do and do not

- Do reuse a primitive, and give every interactive element hover, focus, disabled and error states.
- Do not use hex colours, physical left/right spacing, token opacity, gold or lavender as a button, Saudi Font on body text, or a second icon library.
- Do not nest interactive elements (button in link, link in button).

## Verify

- `npm run typecheck && npm run test && npm run build`.
- Check Arabic (RTL) and English (LTR) visually when a layout changes. There is no screenshot harness in this repository.
