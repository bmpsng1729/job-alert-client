import { useState } from 'react'
import { api, errorText } from '../lib/api.js'
import { useToast } from '../toast/ToastContext.js'

// A tick box that saves "I have applied for this job". `onSaved` gets the new value: true or false.
// `showLabel` is false in the table, where the column heading already says "Applied".
export default function AppliedCheckbox({ job, applied, onSaved, showLabel }) {
  const showToast = useToast()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save() {
    // Ignore a second click until the first one is saved
    if (saving) return
    setSaving(true)
    setError('')
    try {
      const method = applied ? 'DELETE' : 'PUT'
      await api(`/me/jobs/${job.id}/application`, { method })
      onSaved(!applied)
    } catch (failure) {
      setError(errorText(failure))
      showToast('Your tick could not be saved.', 'error')
    }
    setSaving(false)
  }

  // Show the new value while it is being saved. If saving fails, the old value comes back.
  const checked = saving ? !applied : applied

  return (
    <div>
      <label className="inline-flex min-h-11 min-w-11 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={checked}
          onChange={save}
          aria-label={showLabel ? undefined : `Applied for ${job.title}`}
          className="size-5 cursor-pointer accent-leaf"
        />
        {showLabel && 'I have applied for this job'}
      </label>
      {error && <p role="alert" className="text-sm text-stamp-text">{error}</p>}
    </div>
  )
}
