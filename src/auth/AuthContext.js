import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

// { user, loading, signInWithGoogle(credential), signOut(), refreshUser() }
export function useAuth() {
  return useContext(AuthContext)
}
