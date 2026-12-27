import { useEffect, useRef, useState } from 'react'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID
const SCRIPT_URL = 'https://accounts.google.com/gsi/client'

let scriptPromise
function loadGoogleScript() {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = resolve
    script.onerror = () => {
      scriptPromise = undefined
      reject(new Error('Could not load Google sign-in'))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

// Google allows initialize() once per page, so the latest callback is kept here.
let onCredential = () => {}
let initialized = false

export default function GoogleSignInButton({ onSuccess, onError }) {
  const container = useRef(null)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    onCredential = (response) => onSuccess(response.credential)
  }, [onSuccess])

  useEffect(() => {
    if (!CLIENT_ID) return
    let cancelled = false
    loadGoogleScript()
      .then(() => {
        if (cancelled || !container.current) return
        if (!initialized) {
          window.google.accounts.id.initialize({
            client_id: CLIENT_ID,
            callback: (response) => onCredential(response),
            ux_mode: 'popup',
            use_fedcm_for_button: true,
          })
          initialized = true
        }
        window.google.accounts.id.renderButton(container.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          text: 'continue_with',
          width: Math.min(container.current.offsetWidth || 400, 400),
        })
      })
      .catch((err) => {
        setLoadError(err.message)
        onError?.(err)
      })
    return () => {
      cancelled = true
    }
  }, [onError])

  if (!CLIENT_ID) {
    return (
      <p className="rounded-xl border border-line p-3 text-sm text-mute">
        Google sign-in is not set up. Add <code>VITE_GOOGLE_CLIENT_ID</code> to <code>.env</code> and restart the dev server.
      </p>
    )
  }
  return (
    <div>
      <div ref={container} className="flex min-h-11 justify-center" />
      {loadError && <p className="mt-2 text-center text-sm text-stamp-text">{loadError}</p>}
    </div>
  )
}
