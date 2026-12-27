import { useRef, useState } from 'react'
import { api, errorText } from '../lib/api.js'
import { useToast } from '../toast/ToastContext.js'

// Asks before deleting, because a deleted job cannot be brought back. `onDeleted` runs after it is gone.
export default function DeleteJobButton({ job, onDeleted }) {
  const showToast = useToast()
  const dialogRef = useRef(null)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const titleId = `delete-job-${job.id}`

  function openDialog() {
    setError('')
    dialogRef.current.showModal()
  }

  async function deleteJob() {
    setError('')
    setDeleting(true)
    try {
      await api(`/admin/jobs/${job.id}`, { method: 'DELETE' })
      dialogRef.current.close()
      showToast(`"${job.title}" is deleted.`)
      onDeleted()
    } catch (err) {
      // Shown inside the dialog, which covers the toasts
      setError(errorText(err))
      setDeleting(false)
    }
  }

  return (
    <>
      <button type="button" onClick={openDialog} aria-label={`Delete ${job.title}`} className="btn-ghost btn-small">
        Delete
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-2xl border border-line bg-panel p-6 text-left text-base text-ink backdrop:bg-black/50"
      >
        <h2 id={titleId} className="text-2xl font-medium">Delete this job?</h2>
        <p className="mt-2 text-mute">
          "{job.title}" from {job.organisation} and all its posts will be deleted. This cannot be undone.
        </p>
        <p role="alert" className="mt-3 text-sm text-stamp-text">{error}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => dialogRef.current.close()} className="btn-ghost">Keep job</button>
          <button type="button" onClick={deleteJob} disabled={deleting} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
            {deleting ? 'Deleting...' : 'Delete job'}
          </button>
        </div>
      </dialog>
    </>
  )
}
