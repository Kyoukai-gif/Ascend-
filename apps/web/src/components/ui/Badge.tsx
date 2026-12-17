import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn';

type Tone = 'primary' | 'success' | 'reward' | 'cyan' | 'neutral';

const toneClasses: Record<Tone, string> = {
  primary: 'bg-primary/15 text-primary border-primary/30',
  success: 'bg-success/15 text-success border-success/30',
  reward: 'bg-reward/15 text-reward border-reward/30',
  cyan: 'bg-cyan/15 text-cyan border-cyan/30',
  neutral: 'bg-bg-secondary text-text-secondary border-border',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

/** Petit libellé d'état (difficulté, rareté, mission…). */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ tone = 'neutral', className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  ),
);
Badge.displayName = 'Badge';
