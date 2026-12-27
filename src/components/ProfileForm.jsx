import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import { site } from '../config/site.js'
import { api, errorText } from '../lib/api.js'
import { emptyForm, hasAgreed, toForm, toProfileRequest } from '../lib/profileForm.js'
import { states } from '../lib/states.js'
import { todayInIndia } from '../lib/studentJobs.js'
import { useToast } from '../toast/ToastContext.js'
import QualificationPicker from './QualificationPicker.jsx'

// Loads what is saved, then shows the form.
export default function ProfileForm() {
  const [saved, setSaved] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const [profile, consents] = await Promise.all([api('/me/profile'), api('/me/consents')])
        if (!ignore) setSaved({ profile, consents })
      } catch (err) {
        if (!ignore) setError(errorText(err))
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [attempt])

  function tryAgain() {
    setError('')
    setAttempt(attempt + 1)
  }

  if (error) {
    return (
      <div role="alert" className="mt-6 rounded-2xl border border-line bg-panel p-6">
        <p>Your profile could not be loaded. {error}</p>
        <button type="button" onClick={tryAgain} className="btn-ghost mt-4">Try again</button>
      </div>
    )
  }
  if (!saved) return <p role="status" className="mt-6 text-mute">Loading your profile...</p>
  return <Form profile={saved.profile} consents={saved.consents} />
}

function Form({ profile, consents }) {
  const { user, refreshUser } = useAuth()
  const showToast = useToast()
  const navigate = useNavigate()
  const dialogRef = useRef(null)
  const [form, setForm] = useState(() => toForm(profile))
  const [agreed, setAgreed] = useState(() => hasAgreed(consents, site.privacyNoticeVersion))
  // True while the backend holds the student's consent to use the profile
  const [hasConsent, setHasConsent] = useState(consents.profile.granted)
  const [saving, setSaving] = useState(false)
  // { type: 'saved' | 'withdrawn' | 'error', text }
  const [result, setResult] = useState(null)

  const today = todayInIndia()
  const thisYear = Number(today.slice(0, 4))
  const latestDob = `${thisYear - 18}${today.slice(4)}`
  const noticeChanged = consents.profile.granted && consents.profile.noticeVersion !== site.privacyNoticeVersion

  function setField(name, value) {
    setResult(null)
    setForm({ ...form, [name]: value })
  }

  function changeAgreed(value) {
    setResult(null)
    setAgreed(value)
  }

  // Email and WhatsApp alerts do not exist yet, so nobody is asked about them.
  function saveConsent(profile) {
    const body = { noticeVersion: site.privacyNoticeVersion, profile, emailAlerts: false, whatsappAlerts: false }
    return api('/me/consents', { method: 'PUT', body })
  }

  async function withdraw() {
    setResult(null)
    setSaving(true)
    try {
      await saveConsent(false)
      dialogRef.current.close()
      setHasConsent(false)
      setAgreed(false)
      setForm(emptyForm)
      await refreshUser()
      setResult({ type: 'withdrawn', text: 'You have withdrawn your consent. Your profile and applied marks are deleted.' })
    } catch (err) {
      dialogRef.current.close()
      setResult({ type: 'error', text: errorText(err) })
    } finally {
      setSaving(false)
    }
  }

  async function save(event) {
    event.preventDefault()
    setResult(null)
    if (form.qualifications.length === 0) {
      setResult({ type: 'error', text: 'Tick at least one qualification.' })
      showToast('Your profile is not saved. Tick at least one qualification.', 'error')
      return
    }
    setSaving(true)
    try {
      // Step 1: save the consent. The backend refuses a profile without it.
      await saveConsent(true)
      setHasConsent(true)

      // Step 2: save the profile.
      const firstSave = user.status === 'ONBOARDING'
      await api('/me/profile', { method: 'PUT', body: toProfileRequest(form) })
      showToast(firstSave ? 'Registration complete.' : 'Your profile is updated.')
      // The first save makes the account active, so load the user again.
      await refreshUser()
      setResult({ type: 'saved', text: 'Your profile is saved.' })
      // A new student goes straight to their jobs. Someone editing stays on the form.
      if (firstSave) navigate('/jobs')
    } catch (err) {
      setResult({ type: 'error', text: errorText(err) })
      showToast('Your profile could not be saved.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="mt-6 grid gap-5 rounded-2xl border border-line bg-panel p-6 sm:grid-cols-2">
      <label className="text-sm text-mute">
        Date of birth
        <input type="date" className="field" required max={latestDob} value={form.dob} onChange={(e) => setField('dob', e.target.value)} />
      </label>
      <label className="text-sm text-mute">
        Gender
        <select className="field" required value={form.gender} onChange={(e) => setField('gender', e.target.value)}>
          <option value="" disabled>Select</option>
          <option value="FEMALE">Female</option>
          <option value="MALE">Male</option>
          <option value="TRANSGENDER">Transgender</option>
        </select>
      </label>
      <label className="text-sm text-mute sm:col-span-2">
        Category
        <select className="field" required value={form.category} onChange={(e) => setField('category', e.target.value)}>
          <option value="" disabled>Select</option>
          <option value="GEN">General</option>
          <option value="EWS">EWS</option>
          <option value="OBC_NCL">OBC (non-creamy layer)</option>
          <option value="OBC_CL">OBC (creamy layer)</option>
          <option value="SC">SC</option>
          <option value="ST">ST</option>
        </select>
      </label>
      <label className="text-sm text-mute">
        Home state
        <select className="field" required value={form.stateCode} onChange={(e) => setField('stateCode', e.target.value)}>
          <option value="" disabled>Select</option>
          {states.map((state) => (
            <option key={state.code} value={state.code}>{state.name}</option>
          ))}
        </select>
      </label>
      <label className="text-sm text-mute">
        District
        {/* The pattern refuses a district made only of spaces */}
        <input type="text" className="field" required maxLength={100} pattern=".*\S.*" title="Enter your district" value={form.district} onChange={(e) => setField('district', e.target.value)} />
      </label>

      <fieldset className="text-sm sm:col-span-2">
        <legend className="mb-1 text-mute">Tick if it applies to you. Some posts allow extra years of age.</legend>
        <CheckBox checked={form.pwbd} onChange={(value) => setField('pwbd', value)}>
          I am a person with a benchmark disability (PwBD).
        </CheckBox>
        <CheckBox checked={form.exServiceman} onChange={(value) => setField('exServiceman', value)}>
          I am an ex-serviceman.
        </CheckBox>
      </fieldset>

      <div className="sm:col-span-2">
        <QualificationPicker ticked={form.qualifications} onChange={(levels) => setField('qualifications', levels)} />
      </div>

      <fieldset className="space-y-3 text-sm sm:col-span-2">
        <legend className="mb-3 text-xl font-medium">Your consent</legend>
        <p className="text-mute">
          Read the <Link to="/privacy" target="_blank" className="text-stamp-text underline">privacy notice</Link> before you agree.
          You can withdraw your consent here at any time.
        </p>
        {noticeChanged && <p className="text-stamp-text">Our privacy notice has changed. Please read it and agree again to keep using your profile.</p>}
        <CheckBox required checked={agreed} onChange={changeAgreed}>
          I am 18 or older and agree to my profile being used to match jobs.
        </CheckBox>
        {hasConsent && (
          <button type="button" onClick={() => dialogRef.current.showModal()} className="btn-ghost btn-small">
            Withdraw consent
          </button>
        )}
      </fieldset>

      <div className="sm:col-span-2">
        <button type="submit" disabled={saving} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
          {saving ? 'Saving...' : 'Save profile'}
        </button>
        <div aria-live="polite" className="mt-3 text-center text-sm">
          {result && (
            <p className={result.type === 'saved' ? 'text-leaf' : 'text-stamp-text'}>
              {result.text}{' '}
              {result.type === 'saved' && <Link to="/jobs" className="underline">See my jobs</Link>}
            </p>
          )}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="withdraw-title"
        className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-2xl border border-line bg-panel p-6 text-left text-base text-ink backdrop:bg-black/50"
      >
        <h2 id="withdraw-title" className="text-2xl font-medium">Withdraw your consent?</h2>
        <p className="mt-2 text-mute">
          We will stop matching you with jobs and delete your profile and applied marks. Your account stays, and you can fill in
          a new profile later.
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => dialogRef.current.close()} className="btn-ghost">Keep my profile</button>
          <button type="button" onClick={withdraw} disabled={saving} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
            Withdraw consent
          </button>
        </div>
      </dialog>
    </form>
  )
}

function CheckBox({ checked, required = false, onChange, children }) {
  return (
    <label className="flex items-start gap-3 py-2.5">
      <input type="checkbox" required={required} checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 accent-stamp" />
      <span>{children}</span>
    </label>
  )
}
