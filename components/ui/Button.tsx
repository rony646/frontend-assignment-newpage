import type { ButtonHTMLAttributes } from 'react';
import { FOCUS_RING } from './focus';

type ButtonVariant = 'primary' | 'quiet';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-card border-accent',
  quiet: 'bg-card text-ink border-line hover:bg-line-soft',
};

export function Button({ variant = 'quiet', type = 'button', className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center gap-1.5 rounded-control border px-3 py-1.5 text-body font-semibold transition-colors disabled:cursor-not-allowed disabled:text-faint ${FOCUS_RING} ${VARIANT_CLASSES[variant]} ${className ?? ''}`}
      {...props}
    />
  );
}
