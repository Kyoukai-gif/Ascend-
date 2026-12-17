import { cn } from '../../lib/cn';

/** Skeleton de chargement, à afficher pendant les requêtes (Phase 2+). */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-card bg-bg-secondary', className)} />;
}
