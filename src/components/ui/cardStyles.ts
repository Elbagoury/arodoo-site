/**
 * The card look, shared by `Card.astro` and the React island so the two can never drift:
 * the surface colour (white), DGA card radius (16px), hairline border, `shadow-xs`.
 */
export const cardClass = 'rounded-lg border border-border bg-surface shadow-xs';

/** `md` (24px) is the DGA card padding; `sm` (16px) for compact tiles; `none` for content with its own edges. */
export const CARD_PADDING = { none: '', sm: 'p-4', md: 'p-6' } as const;
