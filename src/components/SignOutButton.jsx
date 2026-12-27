import { useRef } from 'react'
import { useAuth } from '../auth/AuthContext.js'
import { useToast } from '../toast/ToastContext.js'

// Asks "Do you really want to sign out?" before signing out.
// <dialog> is built into the browser: it keeps the keyboard inside and closes on Escape.
export default function SignOutButton({ className }) {
  const { signOut } = useAuth()
  const showToast = useToast()
  const dialogRef = useRef(null)

  async function handleSignOut() {
    const ended = await signOut()
    if (ended) showToast('You are signed out.')
    else showToast('Sign-out did not finish. Sign in and sign out again.', 'error')
  }

  return (
    <>
      <button type="button" onClick={() => dialogRef.current.showModal()} className={className}>
        Sign out
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="sign-out-title"
        className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-2xl border border-line bg-panel p-6 text-left text-base text-ink backdrop:bg-black/50"
      >
        <h2 id="sign-out-title" className="text-2xl font-medium">Do you really want to sign out?</h2>
        <p className="mt-2 text-mute">This signs you out on all your devices. You will need to sign in with Google again.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => dialogRef.current.close()} className="btn-ghost">
            Stay signed in
          </button>
          <button type="button" onClick={handleSignOut} className="btn-primary">
            Sign out
          </button>
        </div>
      </dialog>
    </>
  )
}
