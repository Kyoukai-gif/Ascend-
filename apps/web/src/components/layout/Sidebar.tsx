import { NavLink } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { cn } from '../../lib/cn';
import { MAIN_NAV, FOOTER_NAV } from './navItems';

/** Barre latérale desktop avec l'identité visuelle ASCEND. */
export function Sidebar() {
  return (
    <aside className="hidden lg:flex h-screen w-64 flex-col border-r border-border bg-bg-secondary px-4 py-6 sticky top-0">
      <div className="mb-8 flex items-center gap-3 px-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-card bg-primary shadow-glow">
          <GraduationCap size={22} className="text-white" />
        </span>
        <div>
          <p className="text-lg font-extrabold tracking-tight text-text-primary">ASCEND</p>
          <p className="text-xs text-text-secondary">Apprendre autrement</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1" aria-label="Navigation principale">
        {MAIN_NAV.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-btn px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/15 text-primary'
                  : 'text-text-secondary hover:bg-surface hover:text-text-primary',
              )
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <nav className="space-y-1 border-t border-border pt-4" aria-label="Navigation secondaire">
        {FOOTER_NAV.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-btn px-3 py-2 text-sm transition-colors',
                isActive ? 'text-primary' : 'text-text-secondary hover:text-text-primary',
              )
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
