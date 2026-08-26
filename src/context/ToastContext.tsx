import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { ToastContext, type Toast, type ToastContextValue, type ToastType } from './toast-context'

// Minimo 4s para errores/advertencias, 2-3s para exito/info (regla del profesor).
const DURATION_MS: Record<ToastType, number> = {
  success: 3000,
  info: 3000,
  warning: 4000,
  error: 4000,
}

// No acumular toasts indefinidamente: se apilan hasta este maximo.
const MAX_TOASTS = 4

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = crypto.randomUUID()
      setToasts((current) => [...current, { id, type, message }].slice(-MAX_TOASTS))
      setTimeout(() => dismissToast(id), DURATION_MS[type])
    },
    [dismissToast],
  )

  const value = useMemo<ToastContextValue>(
    () => ({ toasts, showToast, dismissToast }),
    [toasts, showToast, dismissToast],
  )

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}
