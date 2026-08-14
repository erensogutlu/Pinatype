import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastTip = 'success' | 'error' | 'info';

interface ToastMesaj {
  id: string;
  tip: ToastTip;
  mesaj: string;
}

interface ToastContextTip {
  toastEkle: (mesaj: string, tip?: ToastTip) => void;
}

const ToastContext = createContext<ToastContextTip | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toastlar, setToastlar] = useState<ToastMesaj[]>([]);

  const toastEkle = useCallback((mesaj: string, tip: ToastTip = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToastlar(prev => [...prev, { id, tip, mesaj }]);

    setTimeout(() => {
      setToastlar(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const toastSil = (id: string) => {
    setToastlar(prev => prev.filter(t => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toastEkle }}>
      {children}

      {/* Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none select-none">
        {toastlar.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto p-4 rounded-xl shadow-2xl border backdrop-blur-md flex items-center justify-between gap-3 animate-scaleUp transition-all ${
              t.tip === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
                : t.tip === 'error'
                ? 'bg-rose-950/90 border-rose-500/40 text-rose-200'
                : 'bg-blue-950/90 border-blue-500/40 text-blue-200'
            }`}
          >
            <div className="flex items-center gap-3">
              {t.tip === 'success' && <CheckCircle2 size={20} className="text-emerald-400 shrink-0" />}
              {t.tip === 'error' && <AlertCircle size={20} className="text-rose-400 shrink-0" />}
              {t.tip === 'info' && <Info size={20} className="text-blue-400 shrink-0" />}
              <span className="text-xs font-bold leading-tight">{t.mesaj}</span>
            </div>
            <button
              onClick={() => toastSil(t.id)}
              className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all shrink-0"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast, ToastProvider içerisinde kullanılmalıdır.');
  }
  return context;
};
