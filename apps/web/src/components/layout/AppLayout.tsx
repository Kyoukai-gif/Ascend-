import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { ThemeToggle } from './ThemeToggle';
import { ToastStack } from '../ui/Toast';
import { useToastStore } from '../../store/toast';

/** Coquille applicative : sidebar desktop, nav mobile, toggle de thème, toasts. */
export function AppLayout() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-bg/80 px-4 backdrop-blur">
          <span className="font-extrabold tracking-tight text-text-primary lg:hidden">ASCEND</span>
          <span className="hidden text-sm text-text-secondary lg:block">Phase 1 — squelette de l'application</span>
          <ThemeToggle />
        </header>
        <main className="flex-1 px-4 pb-24 pt-6 lg:px-8 lg:pb-12">
          <Outlet />
        </main>
        <MobileNav />
        <ToastStack toasts={toasts} dismiss={dismiss} />
      </div>
    </div>
  );
}
