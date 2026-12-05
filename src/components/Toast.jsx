import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])

  const push = useCallback((message, type = 'info', ms = 4200) => {
    const id = Math.random().toString(36).slice(2)
    setItems(prev => [...prev, { id, message, type }])
    setTimeout(() => setItems(prev => prev.filter(t => t.id !== id)), ms)
  }, [])

  const value = useMemo(() => ({
    toast: push,
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error'),
    info: (m) => push(m, 'info')
  }), [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="vp-toast-wrap" aria-live="polite" aria-atomic="true">
        {items.map(t => (
          <div key={t.id} className={`vp-toast ${t.type}`}>
            <div className="d-flex align-items-start gap-2">
              {t.type === 'success' ? <CheckCircle2 size={17} className="text-success mt-1" />
                : t.type === 'error' ? <AlertTriangle size={17} className="text-danger mt-1" />
                : <Info size={17} className="text-primary mt-1" />}
              <div className="flex-grow-1">{t.message}</div>
              <button className="btn btn-sm p-0 text-muted-2" onClick={() => setItems(prev => prev.filter(x => x.id !== t.id))} aria-label="Fechar aviso">
                <X size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast precisa estar dentro de ToastProvider')
  return ctx
}
