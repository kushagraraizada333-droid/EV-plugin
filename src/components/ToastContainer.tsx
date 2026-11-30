import { CheckCircle2, Info, X } from 'lucide-react';
import type { ToastItem } from '../types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="print:hidden fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isEmerald = toast.tone === 'emerald';
        const isAmber = toast.tone === 'amber';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border shadow-lg backdrop-blur-xl text-sm font-bold transition ${
              isEmerald
                ? 'bg-emerald-50/95 border-emerald-200 text-[#065F46]'
                : isAmber
                ? 'bg-amber-50/95 border-amber-200 text-[#92400E]'
                : 'bg-white/95 border-[#F9D0E2] text-[#26131D]'
            }`}
          >
            <span className="flex items-center gap-2">
              {isEmerald ? (
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
              ) : (
                <Info className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
              )}
              <span>{toast.message}</span>
            </span>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-full hover:bg-black/5 cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
