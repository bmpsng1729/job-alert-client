import { useState } from 'react'
import { api, errorText } from '../lib/api.js'
import { emptyFee, emptyJob, emptyPost, toJobForm, toJobRequest } from '../lib/jobForm.js'
import { categories, genders } from '../lib/options.js'
import { SelectField, TextArea, TextField } from './Fields.jsx'
import { useToast } from '../toast/ToastContext.js'
import PostFields from './PostFields.jsx'

const feeCategories = [{ value: 'ANY', label: 'All categories' }, ...categories]
const feeGenders = [{ value: 'ANY', label: 'All genders' }, ...genders]

// The two save buttons for each status. The first one is also the one the Enter key presses,
// so it must be the safe choice: it keeps the status as it is.
const saveButtons = {
  DRAFT: [
    { status: 'DRAFT', label: 'Save as draft' },
    { status: 'PUBLISHED', label: 'Publish job' },
  ],
  PUBLISHED: [
    { status: 'PUBLISHED', label: 'Save changes' },
    { status: 'CLOSED', label: 'Save and close job' },
  ],
  CLOSED: [
    { status: 'CLOSED', label: 'Save changes' },
    { status: 'PUBLISHED', label: 'Save and publish again' },
  ],
}

const statusHelp = {
  DRAFT: 'Matching students see a published job at once. A draft stays hidden. No alerts are sent.',
  PUBLISHED: 'Students see your changes at once. A closed job leaves My jobs, except for students who applied. No alerts are sent.',
  CLOSED: 'This job is closed. If you publish it again, matching students see it at once. No alerts are sent.',
}

function savedText(title, oldStatus, newStatus) {
  if (oldStatus === newStatus && newStatus !== 'DRAFT') return `Changes to "${title}" are saved.`
  if (newStatus === 'PUBLISHED') return `"${title}" is published.`
  if (newStatus === 'CLOSED') return `"${title}" is closed.`
  return `"${title}" is saved as a draft.`
}

// Without `job` the form adds a new one. With `job` it edits that job, and `onSaved` runs after saving.
export default function JobForm({ job, onSaved }) {
  const oldStatus = job ? job.status : 'DRAFT'
  // Publishing is the main step for a draft. For other jobs it is saving the changes.
  const mainLabel = oldStatus === 'DRAFT' ? 'Publish job' : 'Save changes'
  const showToast = useToast()
  const [form, setForm] = useState(() => (job ? toJobForm(job) : emptyJob()))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function setField(name, value) {
    setError('')
    setForm({ ...form, [name]: value })
  }

  // `list` is 'posts' or 'fees'
  function setRow(list, key, name, value) {
    setField(list, form[list].map((row) => (row.key === key ? { ...row, [name]: value } : row)))
  }

  function removeRow(list, key) {
    setField(list, form[list].filter((row) => row.key !== key))
  }

  async function save(event) {
    event.preventDefault()
    // The button that was pressed says which status to save
    const status = event.nativeEvent.submitter?.value || oldStatus
    setError('')
    setSaving(true)
    try {
      const body = toJobRequest(form, status)
      if (job) {
        const saved = await api(`/admin/jobs/${job.id}`, { method: 'PUT', body })
        showToast(savedText(saved.title, oldStatus, status))
        onSaved()
      } else {
        const saved = await api('/admin/jobs', { method: 'POST', body })
        showToast(savedText(saved.title, oldStatus, status))
        setForm(emptyJob())
      }
    } catch (err) {
      setError(errorText(err))
      showToast('The job could not be saved.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="grid gap-5 rounded-2xl border border-line bg-panel p-6 sm:grid-cols-2">
      <TextField label="Organisation" required maxLength={255} value={form.organisation} onChange={(value) => setField('organisation', value)} />
      <TextField label="Advertisement number" required maxLength={100} value={form.advtNo} onChange={(value) => setField('advtNo', value)} />
      <TextField label="Job title" required maxLength={255} className="sm:col-span-2" value={form.title} onChange={(value) => setField('title', value)} />
      <div className="grid gap-5 sm:col-span-2 sm:grid-cols-3">
        <TextField label="First date to apply (optional)" type="date" value={form.applyStart} onChange={(value) => setField('applyStart', value)} />
        <TextField label="Last date to apply (optional)" type="date" min={form.applyStart} value={form.applyEnd} onChange={(value) => setField('applyEnd', value)} />
        <TextField label="Exam date (optional)" type="date" value={form.examDate} onChange={(value) => setField('examDate', value)} />
      </div>
      <TextField label="Official website link" type="url" required maxLength={2048} placeholder="https://" value={form.officialUrl} onChange={(value) => setField('officialUrl', value)} />
      <TextField label="Notification PDF link (optional)" type="url" maxLength={2048} placeholder="https://" value={form.notificationPdfUrl} onChange={(value) => setField('notificationPdfUrl', value)} />
      <TextArea label="Documents needed, one on each line" value={form.documentsRequired} onChange={(value) => setField('documentsRequired', value)} />
      <TextArea label="How to apply, one step on each line" value={form.howToApply} onChange={(value) => setField('howToApply', value)} />

      <section className="space-y-4 sm:col-span-2">
        <h2 className="text-xl font-medium">Posts</h2>
        {form.posts.map((post, index) => (
          <PostFields
            key={post.key}
            post={post}
            number={index + 1}
            onChange={(name, value) => setRow('posts', post.key, name, value)}
            onRemove={form.posts.length > 1 ? () => removeRow('posts', post.key) : null}
          />
        ))}
        {form.posts.length < 100 && (
          <button type="button" onClick={() => setField('posts', [...form.posts, emptyPost()])} className="btn-ghost btn-small">Add another post</button>
        )}
      </section>

      <section className="space-y-4 sm:col-span-2">
        <h2 className="text-xl font-medium">Application fees</h2>
        <p className="text-sm text-mute">
          Add the general fee first, then the groups that pay less. Enter 0 if it is free. With no rows, students see that the fee is not stated.
        </p>
        {form.fees.map((fee, index) => (
          <div key={fee.key} className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <SelectField label="Category" options={feeCategories} value={fee.category} onChange={(value) => setRow('fees', fee.key, 'category', value)} />
            <SelectField label="Gender" options={feeGenders} value={fee.gender} onChange={(value) => setRow('fees', fee.key, 'gender', value)} />
            <TextField label="Fee in ₹" type="number" min="0" required value={fee.amount} onChange={(value) => setRow('fees', fee.key, 'amount', value)} />
            <button type="button" onClick={() => removeRow('fees', fee.key)} aria-label={`Remove fee ${index + 1}`} className="btn-ghost btn-small">Remove</button>
          </div>
        ))}
        {form.fees.length < 28 && (
          <button type="button" onClick={() => setField('fees', [...form.fees, emptyFee()])} className="btn-ghost btn-small">Add a fee</button>
        )}
      </section>

      <div className="sm:col-span-2">
        <p className="text-sm text-mute">
          {statusHelp[oldStatus]}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {saveButtons[oldStatus].map((button) => (
            <button
              key={button.status}
              type="submit"
              value={button.status}
              disabled={saving}
              className={`${button.label === mainLabel ? 'btn-primary' : 'btn-ghost'} disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {button.label}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="mt-3 text-sm">
          {saving && <p className="text-mute">Saving...</p>}
          {error && <p className="text-stamp-text">{error}</p>}
        </div>
      </div>
    </form>
  )
}
