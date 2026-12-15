import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * DGA emphasis levels: `primary` solid (one per screen), `secondary` outline,
   * `ghost` tertiary, `danger` destructive.
   */
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  /** DGA `lg` (40px) is the default; `sm` (32px) is for dense rows and toolbars. */
  size?: 'sm' | 'md';
  /** Renders a spinner and disables the button while an action is in flight. */
  loading?: boolean;
  /**
   * Icon-only control. The accessible name must come from `aria-label`. Always a 44×44
   * square — the minimum touch target for interactive icons — at any size.
   */
  iconOnly?: boolean;
}

const sizes = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
} as const;

/*
 * Geometry is the DGA button: radius 4, medium weight, 4px icon gap. Focus is the global
 * `:focus-visible` outline in index.css, so no variant declares its own ring.
 */
const baseStyle =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50';

/* Every state is a token (DGA default → hovered → pressed), never an opacity filter. */
const variants = {
  primary: 'bg-primary text-white hover:bg-primary-hover active:bg-primary-active',
  secondary:
    'border border-border-strong bg-surface text-ink shadow-xs hover:bg-surface-muted active:bg-surface-sunken',
  danger: 'bg-danger-fill text-white hover:bg-danger-fill-hover active:bg-danger-fill-active',
  ghost: 'bg-transparent text-ink-muted hover:bg-surface-sunken hover:text-ink active:bg-border',
} as const;

/**
 * The button look as a class string, for the one case `Button` cannot cover: a real link
 * (`<a href download>`, router `<Link>`) that must look like a button. Nesting a `<button>`
 * inside a link is invalid HTML, so the link takes the classes instead.
 */
export function buttonClass({
  variant = 'secondary',
  size = 'md',
  iconOnly = false,
}: Pick<ButtonProps, 'variant' | 'size' | 'iconOnly'> = {}): string {
  return `${baseStyle} ${variants[variant]} ${iconOnly ? 'h-11 w-11 p-0' : sizes[size]}`;
}

const Spinner = () => (
  <span
    aria-hidden="true"
    className="inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
  />
);

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className = '', variant = 'secondary', size = 'md', iconOnly = false, loading, disabled, children, type = 'button', ...props },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      /* The label stays mounted while busy so the button never loses its accessible name. */
      aria-busy={loading || undefined}
      className={`${buttonClass({ variant, size, iconOnly })} ${className}`}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  ),
);

Button.displayName = 'Button';
