import { Moon, Sun } from 'lucide-react';
import { useUiStore } from '../../store/ui';

/** Bascule thème sombre / clair, persistée (localStorage). */
export function ThemeToggle() {
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex h-9 w-9 items-center justify-center rounded-btn border border-border bg-surface text-text-secondary hover:text-text-primary"
      aria-label={theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'}
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
