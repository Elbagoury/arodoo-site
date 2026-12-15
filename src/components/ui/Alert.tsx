import React from 'react';

export interface AlertProps {
  children: React.ReactNode;
  variant?: 'error' | 'info' | 'success' | 'warning';
  className?: string;
  /** Heading text, rendered as the alert's accessible title. */
  title?: string;
}

/**
 * Alert variants are semantic tokens rather than palette steps, so a screen asking for
 * "danger" keeps meaning the same thing if the palette changes. Each pairs a soft surface
 * with the full-strength colour for the text, which is what holds contrast at 14px.
 */
const VARIANTS = {
  error: 'border-danger-border bg-danger-surface text-danger',
  info: 'border-info-border bg-info-surface text-info',
  success: 'border-success-border bg-success-surface text-success',
  warning: 'border-warning-border bg-warning-surface text-warning',
} as const;

/**
 * Inline messages.
 *
 * A failed save, a failed business action and an empty result all need the same
 * "quiet box with a role that assistive tech announces" treatment. Writing it once means
 * a screen reader hears every error the same way, and a change to the styling reaches all
 * of them.
 *
 * `role="alert"` is an assertive live region: it interrupts. That is right for an error
 * the operator caused and needs to act on. It is not right for a success message, which
 * arrives unbidden — those should be `role="status"`, and a caller rendering a
 * confirmation should reach for the DGA inline alert rather than forcing this one to be
 * polite. The border is the real 3:1 boundary; the surface is decoration.
 */
export const Alert = ({ children, variant = 'error', className = '', title }: AlertProps) => {
  const isError = variant === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`rounded-md border px-4 py-3 text-sm ${VARIANTS[variant]} ${className}`}
    >
      {title ? <p className="mb-1 font-semibold">{title}</p> : null}
      {children}
    </div>
  );
};
