import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Check, CircleAlert, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback(id => setToasts(current => current.filter(item => item.id !== id)), []);
  const toast = useCallback((message, tone = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts(current => [...current, { id, message, tone }]);
    window.setTimeout(() => dismiss(id), 3800);
  }, [dismiss]);
  const value = useMemo(() => ({ toast }), [toast]);
  return <ToastContext.Provider value={value}>
    {children}
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map(item => <div className={`toast toast--${item.tone}`} key={item.id}>
        {item.tone === 'error' ? <CircleAlert size={18} /> : <Check size={18} />}
        <span>{item.message}</span>
        <button type="button" aria-label="Dismiss notification" onClick={() => dismiss(item.id)}><X size={16} /></button>
      </div>)}
    </div>
  </ToastContext.Provider>;
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast must be used inside ToastProvider.');
  return value.toast;
}
