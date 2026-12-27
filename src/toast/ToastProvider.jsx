import { useCallback, useEffect, useState } from 'react'
import { ToastContext } from './ToastContext.js'

const SUCCESS_MS = 5000
// People need more time to read what went wrong
const ERROR_MS = 8000

// Shows one message at a time, green for success and red for an error. A new one replaces the old one.
export default function ToastProvider({ children }) {
  // { text, type }. A new object each time, so the same text twice also starts the timer again
  const [toast, setToast] = useState(null)

  const showToast = useCallback((text, type = 'success') => setToast({ text, type }), [])

  useEffect(() => {
    if (!toast) return
    const time = toast.type === 'error' ? ERROR_MS : SUCCESS_MS
    const timer = setTimeout(() => setToast(null), time)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {/* This box is always on the page, so screen readers notice when a message appears in it */}
      <div role="status" className="pointer-events-none fixed inset-x-5 top-20 z-40 flex justify-center sm:justify-end">
        {toast && (
          <div className={`pointer-events-auto flex max-w-sm items-center gap-3 rounded-lg py-2 pr-2 pl-4 font-medium text-white shadow-lg ${toast.type === 'error' ? 'bg-stamp' : 'bg-success'}`}>
            <span className="min-w-0 break-words">{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close message"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg outline-white hover:bg-white/15"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
