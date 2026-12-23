import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import { AuthContext } from './AuthContext.js'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // On page load, ask the backend whether the session cookie is still valid.
  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  // `credential` is the Google ID token. The backend verifies it and sets the JWT cookie.
  const signInWithGoogle = useCallback(async (credential) => {
    const data = await api('/auth/google', { method: 'POST', body: { credential } })
    setUser(data.user)
    return data.user
  }, [])

  const signOut = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {})
    window.google?.accounts.id.disableAutoSelect()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, signInWithGoogle, signOut }),
    [user, loading, signInWithGoogle, signOut],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
