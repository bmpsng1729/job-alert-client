import { useCallback, useState } from 'react'
import { useAuth } from '../auth/AuthContext.js'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'
import ProfileForm from '../components/ProfileForm.jsx'
import { errorText } from '../lib/api.js'

export default function Register() {
  const { user, loading, signInWithGoogle, signOut } = useAuth()
  const [error, setError] = useState('')
  const [signingIn, setSigningIn] = useState(false)

  const handleCredential = useCallback(
    async (credential) => {
      setError('')
      setSigningIn(true)
      try {
        await signInWithGoogle(credential)
      } catch (err) {
        setError(errorText(err))
      } finally {
        setSigningIn(false)
      }
    },
    [signInWithGoogle],
  )

  return (
    <section className="mx-auto max-w-xl py-14">
      <h1 className="text-4xl font-semibold">{user ? 'Your profile' : 'Create your profile'}</h1>
      <p className="mt-3 text-mute">{user ? 'We use these details only to match you with jobs.' : 'Sign in with Google first, then fill in your details.'}</p>

      <div className="mt-8">
        {loading ? (
          <p className="text-center text-sm text-mute">Checking your session...</p>
        ) : user ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-panel p-4 text-sm">
            <span>
              Signed in as <strong>{user.email}</strong>
            </span>
            <button type="button" onClick={signOut} className="text-stamp underline">
              Sign out
            </button>
          </div>
        ) : (
          <>
            <GoogleSignInButton onSuccess={handleCredential} onError={() => setError('Google sign-in failed to load.')} />
            {signingIn && <p className="mt-2 text-center text-sm text-mute">Signing you in...</p>}
          </>
        )}
        {error && <p role="alert" className="mt-2 text-center text-sm text-stamp">{error}</p>}
      </div>

      {/* The key gives a different user a fresh form */}
      {user && <ProfileForm key={user.id} />}
    </section>
  )
}
