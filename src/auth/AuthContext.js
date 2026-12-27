import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

// { user, loading, signInWithGoogle(credential), signOut(), refreshUser() }
// signOut() gives true if the backend also ended the session
export function useAuth() {
  return useContext(AuthContext)
}
