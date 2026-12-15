import React from 'react';

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** Renders a required marker and wires aria-required for assistive tech. */
  required?: boolean;
  /** Accessible label when the visible text is an abbreviation or icon. */
  srOnly?: boolean;
}

/**
 * A form label, always associated with its control via `htmlFor`.
 *
 * DGA field label: 14px medium in the default text colour (`form-field-text-label`).
 */
export const Label = ({ className = '', children, required, srOnly, ...props }: LabelProps) => (
  <label
    className={`text-sm font-medium leading-5 text-ink peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${
      srOnly ? 'sr-only' : ''
    } ${className}`}
    {...props}
  >
    {children}
    {/* The required state is conveyed to assistive tech via aria-required, so
        the visible asterisk can stay purely decorative. */}
    {required ? (
      <span aria-hidden="true" className="ms-0.5 text-danger">
        *
      </span>
    ) : null}
  </label>
);
