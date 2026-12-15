/**
 * The DGA form-field look, shared by Input, Select and Textarea so the three can never drift.
 *
 * Radius 4, 1px border, white fill. The border is neutral-500 (4.8:1) rather than DGA's
 * neutral-400 (2.5:1), because WCAG requires 3:1 for a control boundary.
 * Hover darkens to neutral-700; focus is the global outline; `aria-invalid` turns it red.
 */
export const controlClass =
  'w-full rounded border border-border-strong bg-white text-sm text-ink transition-colors placeholder:text-ink-subtle hover:border-neutral-700 disabled:cursor-not-allowed disabled:border-neutral-300 disabled:bg-surface-sunken disabled:text-ink-subtle aria-[invalid=true]:border-danger';
