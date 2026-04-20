import { useState, useCallback } from 'react'

export interface ToastMsg { id: number; text: string }

export function useToast() {
  const [toasts, setToasts] = useState<ToastMsg[]>([])

  const show = useCallback((text: string) => {
    const id = Date.now()
    setToasts(t => [...t, { id, text }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500)
  }, [])

  return { toasts, show }
}

export function ToastContainer({ toasts }: { toasts: ToastMsg[] }) {
  if (!toasts.length) return null
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className="toast">{t.text}</div>
      ))}
    </div>
  )
}
