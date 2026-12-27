import { useCallback, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'
import ProfileForm from '../components/ProfileForm.jsx'
import SignOutButton from '../components/SignOutButton.jsx'
import { errorText } from '../lib/api.js'
import { firstNameOf } from '../lib/names.js'
import { useToast } from '../toast/ToastContext.js'

export default function Register() {
  const { user, loading, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const showToast = useToast()
  const [error, setError] = useState('')
  const [signingIn, setSigningIn] = useState(false)
  // Not ticked at first. Nothing is sent to us before the student ticks it.
  const [confirmed, setConfirmed] = useState(false)

  const handleCredential = useCallback(
    async (credential) => {
      setError('')
      setSigningIn(true)
      try {
        const signedInUser = await signInWithGoogle(credential)
        const firstName = firstNameOf(signedInUser)
        showToast(firstName ? `Signed in. Welcome, ${firstName}!` : 'You are signed in.')
        // Admins are sent to the admin panel below
        if (!signedInUser.adminRole) navigate('/dashboard')
      } catch (err) {
        setError(errorText(err))
        showToast('Sign-in failed. Please try again.', 'error')
        setSigningIn(false)
      }
    },
    [signInWithGoogle, navigate, showToast],
  )

  // Admins have no student profile, so they go straight to the admin panel
  if (user?.adminRole) {
    return <Navigate to="/admin" replace />
  }

  // Nothing of the profile form should show while the dashboard opens
  if (user && signingIn) return null

  return (
    <section className="mx-auto max-w-xl py-14">
      <h1 className="text-4xl font-semibold">{user ? 'Your profile' : 'Create your profile'}</h1>
      <p className="mt-3 text-mute">{user ? 'We use these details only to match you with jobs.' : 'Sign in with Google first, then fill in your details.'}</p>

      <div className="mt-8">
        {loading ? (
          <p className="text-center text-sm text-mute">Checking your session...</p>
        ) : user ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-panel p-4 text-sm">
            <span className="min-w-0">
              Signed in as <strong>{user.email}</strong>
            </span>
            <SignOutButton className="min-h-11 shrink-0 cursor-pointer text-stamp-text underline" />
          </div>
        ) : (
          <>
            <p className="text-sm text-mute">
              When you sign in, Google gives us your name, email address, Google account ID and profile photo. We use them to
              create your account and show who is signed in.
            </p>
            <label className="my-5 flex min-h-11 items-start gap-3">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-1 size-5 shrink-0 accent-stamp"
              />
              <span>
                I am 18 or older. I have read the{' '}
                <Link to="/privacy" target="_blank" className="text-stamp-text underline">privacy notice</Link> and agree to
                this use of my Google account details.
              </span>
            </label>
            {!confirmed && <p className="text-center text-sm text-mute">Tick the box to continue with Google.</p>}
            {confirmed && <GoogleSignInButton onSuccess={handleCredential} onError={() => setError('Google sign-in failed to load.')} />}
            {signingIn && <p className="mt-2 text-center text-sm text-mute">Signing you in...</p>}
          </>
        )}
        {error && <p role="alert" className="mt-2 text-center text-sm text-stamp-text">{error}</p>}
      </div>

      {/* The key gives a different user a fresh form */}
      {user && <ProfileForm key={user.id} />}
    </section>
  )
}
