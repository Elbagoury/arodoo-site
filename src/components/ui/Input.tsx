import React from 'react';
import { useFieldProps } from './FormField';
import { controlClass } from './controlStyles';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

/**
 * The standard text input: the DGA 40px field (see `controlStyles.ts`).
 *
 * States are all declared: hover, focus, disabled, and invalid. `aria-invalid` is what
 * selects the error treatment, and `FormField` wires it from the field's error, so a
 * failing field is red *and* announced rather than merely red.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className = '', ...props }, ref) => {
  const fieldProps = useFieldProps(props as Record<string, unknown>);
  return (
    <input
      ref={ref}
      className={`${controlClass} flex h-10 px-3 file:border-0 file:bg-transparent file:text-sm file:font-medium ${className}`}
      {...fieldProps}
    />
  );
});

Input.displayName = 'Input';
