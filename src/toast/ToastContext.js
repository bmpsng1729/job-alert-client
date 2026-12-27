import { createContext, useContext } from 'react'

export const ToastContext = createContext(null)

// Returns showToast(text), which shows a green message for a few seconds.
// showToast(text, 'error') shows a red one, for something that failed.
export function useToast() {
  return useContext(ToastContext)
}
