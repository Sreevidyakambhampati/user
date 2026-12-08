import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const styles = {
  success: { icon: CheckCircle2, cls: 'bg-ok-bg text-ok' },
  error: { icon: AlertTriangle, cls: 'bg-err-bg text-err' },
  info: { icon: Info, cls: 'bg-maroon-50 text-maroon' },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const push = useCallback((type, title, message) => {
    const id = ++idRef.current
    setToasts((t) => [...t, { id, type, title, message }])
    setTimeout(() => dismiss(id), 4500)
  }, [dismiss])

  const api = useMemo(() => ({
    success: (title, message) => push('success', title, message),
    error: (title, message) => push('error', title, message),
    info: (title, message) => push('info', title, message),
  }), [push])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-24 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 md:bottom-6">
        <AnimatePresence>
          {toasts.map((t) => {
            const S = styles[t.type]
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8 }}
                className="pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-white p-3.5 shadow-soft"
              >
                <span className={`grid h-7 w-7 flex-none place-items-center rounded-lg ${S.cls}`}><S.icon size={15} /></span>
                <div className="flex-1 text-[13px]">
                  <b className="block font-semibold text-char">{t.title}</b>
                  {t.message && <span className="text-mute">{t.message}</span>}
                </div>
                <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="rounded p-1 text-mute hover:bg-ivory-2"><X size={14} /></button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
