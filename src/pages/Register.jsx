import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'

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
        setError(err.status ? err.message : 'Could not reach the server. Is the backend running?')
      } finally {
        setSigningIn(false)
      }
    },
    [signInWithGoogle],
  )

  return (
    <section className="mx-auto max-w-xl py-14">
      <h1 className="text-4xl font-extrabold">Create your profile</h1>
      <p className="mt-3 text-mute">We use these details only to match you with jobs.</p>

      <div className="mt-8">
        {loading ? (
          <p className="text-center text-sm text-mute">Checking your session...</p>
        ) : user ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-panel p-4 text-sm">
            <span>
              Signed in as <strong>{user.email}</strong>
            </span>
            <button type="button" onClick={signOut} className="text-saffron underline">
              Sign out
            </button>
          </div>
        ) : (
          <>
            <GoogleSignInButton onSuccess={handleCredential} onError={() => setError('Google sign-in failed to load.')} />
            {signingIn && <p className="mt-2 text-center text-sm text-mute">Signing you in...</p>}
          </>
        )}
        {error && <p role="alert" className="mt-2 text-center text-sm text-red-400">{error}</p>}
      </div>

      {/* TODO: save the form to the backend (needs /me/profile) */}

      <form onSubmit={(e) => e.preventDefault()} className="mt-6 grid gap-5 rounded-3xl border border-line bg-panel p-6 sm:grid-cols-2">
        <label className="text-sm text-mute">
          Date of birth
          <input type="date" className="field" />
        </label>
        <label className="text-sm text-mute">
          Gender
          <select className="field" defaultValue="">
            <option value="" disabled>Select</option>
            <option>Female</option>
            <option>Male</option>
            <option>Transgender</option>
          </select>
        </label>
        <label className="text-sm text-mute">
          Category
          <select className="field" defaultValue="">
            <option value="" disabled>Select</option>
            <option>General</option>
            <option>EWS</option>
            <option>OBC (non-creamy layer)</option>
            <option>OBC (creamy layer)</option>
            <option>SC</option>
            <option>ST</option>
          </select>
        </label>
        <label className="text-sm text-mute">
          Highest qualification
          <select className="field" defaultValue="">
            <option value="" disabled>Select</option>
            {['10th', '12th', 'ITI', 'Diploma', 'Graduation', 'Post graduation', 'PhD'].map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
        <label className="text-sm text-mute">
          Home state
          <input type="text" className="field" placeholder="Jharkhand" />
        </label>
        <label className="text-sm text-mute">
          WhatsApp number
          <input type="tel" className="field" placeholder="10-digit mobile number" />
        </label>
        <fieldset className="space-y-3 text-sm sm:col-span-2">
          <legend className="sr-only">Consent</legend>
          {[
            'I am 18 or older and agree to my profile being used to match jobs.',
            'Send me job alerts by email.',
            'Send me job alerts on WhatsApp from Job Alert.',
          ].map((text) => (
            <label key={text} className="flex items-start gap-3">
              <input type="checkbox" className="mt-1 size-4 shrink-0 accent-saffron" />
              <span>{text}</span>
            </label>
          ))}
          <p className="text-mute">
            Read the <Link to="/privacy" className="text-saffron underline">privacy notice</Link> before you agree.
          </p>
        </fieldset>
        <button type="submit" disabled className="btn-primary cursor-not-allowed opacity-60 sm:col-span-2">
          Save profile (needs backend)
        </button>
      </form>
    </section>
  )
}
