import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '../../lib/cn';

export interface Toast {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

const toneClasses: Record<Toast['tone'], string> = {
  success: 'border-success/40 text-success',
  error: 'border-red-500/40 text-red-400',
  info: 'border-cyan/40 text-cyan',
};

/** File de notifications affichée en bas à droite, animée. */
export function ToastStack({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: string) => void }) {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className={cn(
              'pointer-events-auto flex items-center gap-3 rounded-card border bg-surface px-4 py-3 text-sm shadow-card',
              toneClasses[toast.tone],
            )}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="text-text-secondary hover:text-text-primary"
              aria-label="Fermer la notification"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
