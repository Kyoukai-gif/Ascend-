import {
  BookOpen,
  Compass,
  Dumbbell,
  Gamepad2,
  Home,
  Library,
  Repeat,
  Settings,
  ShieldQuestion,
  User,
  BarChart3,
  Gift,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
  /** Phase où le module sera réellement implémenté. */
  phase: number;
}

/** Navigation principale (spec §4) — chaque entrée correspond à une vraie route. */
export const MAIN_NAV: NavItem[] = [
  { path: '/', label: 'Accueil', icon: Home, phase: 3 },
  { path: '/apprendre', label: 'Apprendre', icon: BookOpen, phase: 4 },
  { path: '/cours', label: 'Mes cours', icon: Library, phase: 3 },
  { path: '/parcours', label: 'Parcours', icon: Compass, phase: 4 },
  { path: '/revisions', label: 'Révisions', icon: Repeat, phase: 8 },
  { path: '/exercices', label: 'Exercices', icon: Dumbbell, phase: 4 },
  { path: '/statistiques', label: 'Statistiques', icon: BarChart3, phase: 7 },
  { path: '/recompenses', label: 'Récompenses', icon: Gift, phase: 6 },
  { path: '/boutique', label: 'Boutique', icon: Gamepad2, phase: 6 },
  { path: '/profil', label: 'Profil', icon: User, phase: 2 },
];

/** Navigation secondaire, en bas du menu (spec §4). */
export const FOOTER_NAV: NavItem[] = [
  { path: '/parametres', label: 'Paramètres', icon: Settings, phase: 2 },
  { path: '/aide', label: "Centre d'aide", icon: ShieldQuestion, phase: 2 },
];
