import { NavLink } from 'react-router-dom';
import { MAIN_NAV } from './navItems';
import { cn } from '../../lib/cn';

/** Navigation basse mobile (priorité mobile-first, spec §22). */
export function MobileNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-between gap-1 border-t border-border bg-bg-secondary/95 px-1 py-1.5 backdrop-blur lg:hidden"
      aria-label="Navigation mobile"
    >
      {MAIN_NAV.slice(0, 5).map(({ path, label, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/'}
          className={({ isActive }) =>
            cn(
              'flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-btn px-1 py-1.5 text-[10px] font-medium',
              isActive ? 'text-primary' : 'text-text-secondary',
            )
          }
        >
          <Icon size={20} />
          <span className="truncate">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
