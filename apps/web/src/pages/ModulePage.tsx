import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Construction } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ModulePageProps {
  title: string;
  description: string;
  phase: number;
  icon: LucideIcon;
}

/**
 * Module en attente de sa phase d'implémentation.
 * Aucun faux bouton ni fausse donnée : l'état est explicite.
 */
export function ModulePage({ title, description, phase, icon: Icon }: ModulePageProps) {
  return (
    <div className="mx-auto max-w-2xl">
      <Card className="flex flex-col items-center gap-4 p-10 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-card bg-primary/15 text-primary">
          <Icon size={26} />
        </span>
        <div>
          <h1 className="text-xl font-bold text-text-primary">{title}</h1>
          <p className="mt-2 text-sm text-text-secondary">{description}</p>
        </div>
        <Badge tone="reward">
          <Construction size={12} /> Livré en phase {phase}
        </Badge>
      </Card>
    </div>
  );
}
