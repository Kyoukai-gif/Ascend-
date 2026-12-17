import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Surbrillance violette subtile (cartes d'action principale). */
  accent?: boolean;
}

/** Carte de surface standard du design system. */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ accent = false, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-card bg-surface border border-border shadow-card',
        accent && 'ring-1 ring-primary/40',
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = 'Card';
