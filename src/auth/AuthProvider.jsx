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
    let ended = true
    try {
      await api('/auth/logout', { method: 'POST' })
    } catch {
      ended = false
    }
    window.google?.accounts.id.disableAutoSelect()
    setUser(null)
    return ended
  }, [])

  // Call this after a change that affects the user, such as saving the profile.
  const refreshUser = useCallback(async () => {
    const data = await api('/auth/me')
    setUser(data.user)
  }, [])

  const value = useMemo(
    () => ({ user, loading, signInWithGoogle, signOut, refreshUser }),
    [user, loading, signInWithGoogle, signOut, refreshUser],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
