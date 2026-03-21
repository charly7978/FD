import { useEffect, useState, useCallback } from 'react';
import { Zap, X, Bell } from 'lucide-react';

interface Toast {
  id: string;
  message: string;
  type: 'opportunity' | 'info';
}

type AddToastFn = (message: string, type: 'opportunity' | 'info') => void;

let addToastExternal: AddToastFn | null = null;

export function showToast(message: string, type: 'opportunity' | 'info' = 'info') {
  if (addToastExternal) {
    addToastExternal(message, type);
  }
}

export function NotificationToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    addToastExternal = (message: string, type: 'opportunity' | 'info') => {
      const id = Date.now().toString();
      setToasts((prev) => [...prev, { message, type, id }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    };
    return () => {
      addToastExternal = null;
    };
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[60] space-y-3 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`animate-slide-up rounded-xl shadow-2xl p-4 flex items-start gap-3 ${
            toast.type === 'opportunity'
              ? 'bg-emerald-600 text-white'
              : 'bg-gray-900 text-white'
          }`}
        >
          {toast.type === 'opportunity' ? (
            <Zap className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <Bell className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <p className="text-sm font-medium flex-1">{toast.message}</p>
          <button onClick={() => dismiss(toast.id)} className="opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
