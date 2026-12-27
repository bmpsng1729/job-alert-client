import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import LoadError from '../components/LoadError.jsx'
import { api, errorText } from '../lib/api.js'
import { dataRows } from '../lib/myData.js'
import { useApi } from '../lib/useApi.js'
import { useToast } from '../toast/ToastContext.js'

// The student sees, downloads or deletes everything stored about them.
export default function MyData() {
  const { user, loading } = useAuth()

  return (
    <section className="mx-auto max-w-2xl py-14">
      <h1 className="text-4xl font-semibold">My data</h1>
      {loading && <p className="mt-3 text-mute">Checking your session...</p>}
      {!loading && !user && (
        <>
          <p className="mt-3 text-mute">Sign in to see the data we hold about you.</p>
          <Link to="/register" className="btn-primary mt-6">Sign in</Link>
        </>
      )}
      {!loading && user && <DataPage isAdmin={Boolean(user.adminRole)} />}
    </section>
  )
}

// Saves the data as a file on the student's device
function download(data) {
  const file = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const address = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = address
  link.download = 'my-job-alert-data.json'
  link.click()
  URL.revokeObjectURL(address)
}

function DataPage({ isAdmin }) {
  const { data, error, tryAgain } = useApi('/me/data')

  if (error) return <div className="mt-6"><LoadError error={error} text="Your data could not be loaded." onTryAgain={tryAgain} /></div>
  if (!data) return <p role="status" className="mt-6 text-mute">Loading your data...</p>

  return (
    <>
      <p className="mt-3 text-mute">
        This is everything we hold about you. Your name, email and photo come from Google and are updated when you sign in.
      </p>
      <dl className="mt-6 divide-y divide-line rounded-2xl border border-line bg-panel px-6">
        {dataRows(data).map((row) => (
          <div key={row.label} className="grid gap-x-4 py-3 sm:grid-cols-[12rem_1fr]">
            <dt className="text-mute">{row.label}</dt>
            <dd className="min-w-0 break-words whitespace-pre-line">{row.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={() => download(data)} className="btn-primary">Download my data</button>
        {!isAdmin && <Link to="/register" className="btn-ghost">Correct my profile</Link>}
        {!isAdmin && <DeleteAccountButton />}
      </div>
      <p className="mt-6 text-sm text-mute">
        For a complaint, or to choose someone to act for you, see{' '}
        <Link to="/contact" className="text-stamp-text underline">Contact and grievances</Link>.
      </p>
    </>
  )
}

// Asks first, because a deleted account cannot be brought back.
function DeleteAccountButton() {
  const { forgetUser } = useAuth()
  const showToast = useToast()
  const navigate = useNavigate()
  const dialogRef = useRef(null)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  async function deleteAccount() {
    setError('')
    setDeleting(true)
    try {
      await api('/me', { method: 'DELETE' })
      dialogRef.current.close()
      showToast('Your account and data are deleted.')
      navigate('/')
      forgetUser()
    } catch (err) {
      setError(errorText(err))
      setDeleting(false)
    }
  }

  return (
    <>
      <button type="button" onClick={() => dialogRef.current.showModal()} className="btn-ghost">Delete my account</button>
      <dialog
        ref={dialogRef}
        aria-labelledby="delete-account-title"
        className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-2xl border border-line bg-panel p-6 text-left text-base text-ink backdrop:bg-black/50"
      >
        <h2 id="delete-account-title" className="text-2xl font-medium">Delete your account?</h2>
        <p className="mt-2 text-mute">
          Your account, profile, consents and applied marks will be deleted. This cannot be undone. Download your data first if
          you want a copy.
        </p>
        <p role="alert" className="mt-3 text-sm text-stamp-text">{error}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => dialogRef.current.close()} className="btn-ghost">Keep my account</button>
          <button type="button" onClick={deleteAccount} disabled={deleting} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
            {deleting ? 'Deleting...' : 'Delete account'}
          </button>
        </div>
      </dialog>
    </>
  )
}
