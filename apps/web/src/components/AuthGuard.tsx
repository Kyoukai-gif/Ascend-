import { ReactNode, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/auth';

/**
 * Protège les routes de l'application : renvoie vers /login si aucune session,
 * affiche un écran de chargement pendant la vérification.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const status = useAuthStore((s) => s.status);
  const init = useAuthStore((s) => s.init);

  useEffect(() => {
    if (status === 'loading') void init();
  }, [status, init]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <Loader2 size={28} className="animate-spin text-primary" />
      </div>
    );
  }

  if (status === 'signedOut') {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
