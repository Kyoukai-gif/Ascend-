import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'success' | 'reward';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-primary text-white hover:bg-primary/90 active:bg-primary/80 shadow-glow focus-visible:ring-primary',
  secondary:
    'bg-surface text-text-primary border border-border hover:bg-bg-secondary focus-visible:ring-text-secondary',
  ghost: 'bg-transparent text-text-secondary hover:bg-surface hover:text-text-primary focus-visible:ring-text-secondary',
  success: 'bg-success text-[#052e21] hover:bg-success/90 focus-visible:ring-success',
  reward: 'bg-reward text-[#3d2704] hover:bg-reward/90 focus-visible:ring-reward',
};

const sizeClasses: Record<Size, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

/** Bouton du design system : états hover, active, focus et disabled gérés. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-btn font-semibold transition-colors duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        'disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = 'Button';
