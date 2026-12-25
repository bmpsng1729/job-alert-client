import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import { site } from '../config/site.js'
import { api, errorText } from '../lib/api.js'
import { emptyQualification, toChoices, toForm, toProfileRequest } from '../lib/profileForm.js'
import { states } from '../lib/states.js'
import { todayInIndia } from '../lib/studentJobs.js'
import QualificationFields from './QualificationFields.jsx'

const MAX_QUALIFICATIONS = 20

const consentBoxes = [
  { name: 'profile', text: 'I am 18 or older and agree to my profile being used to match jobs.' },
  { name: 'emailAlerts', text: 'Send me job alerts by email.' },
  { name: 'whatsappAlerts', text: 'Send me job alerts on WhatsApp from Job Alert.' },
]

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
  const { refreshUser } = useAuth()
  const [form, setForm] = useState(() => toForm(profile))
  const [choices, setChoices] = useState(() => toChoices(consents, site.privacyNoticeVersion))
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

  function setChoice(name, value) {
    setResult(null)
    setChoices({ ...choices, [name]: value })
  }

  function setQualification(key, name, value) {
    const rows = form.qualifications.map((row) => (row.key === key ? { ...row, [name]: value } : row))
    setField('qualifications', rows)
  }

  function addQualification() {
    setField('qualifications', [...form.qualifications, emptyQualification()])
  }

  function removeQualification(key) {
    setField('qualifications', form.qualifications.filter((row) => row.key !== key))
  }

  async function save(event) {
    event.preventDefault()
    setResult(null)
    setSaving(true)
    try {
      // Step 1: save the consent choices. The backend refuses a profile without consent.
      await api('/me/consents', { method: 'PUT', body: { noticeVersion: site.privacyNoticeVersion, ...choices } })
      setHasConsent(choices.profile)

      // Step 2: save the profile, unless the student has just withdrawn consent.
      if (choices.profile) {
        await api('/me/profile', { method: 'PUT', body: toProfileRequest(form) })
        // The first save makes the account active, so load the user again.
        await refreshUser()
        setResult({ type: 'saved', text: 'Your profile is saved.' })
      } else {
        setResult({
          type: 'withdrawn',
          text: 'You have withdrawn your consent, so we no longer match you with jobs. Changes to your details were not saved.',
        })
      }
    } catch (err) {
      setResult({ type: 'error', text: errorText(err) })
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

      <fieldset className="space-y-3 text-sm sm:col-span-2">
        <legend className="mb-3 text-mute">Tick if it applies to you. Some posts allow extra years of age.</legend>
        <CheckBox checked={form.pwbd} onChange={(value) => setField('pwbd', value)}>
          I am a person with a benchmark disability (PwBD).
        </CheckBox>
        <CheckBox checked={form.exServiceman} onChange={(value) => setField('exServiceman', value)}>
          I am an ex-serviceman.
        </CheckBox>
      </fieldset>

      <section className="space-y-4 sm:col-span-2">
        <h2 className="text-xl font-medium">Qualifications</h2>
        <p className="text-sm text-mute">
          Add each one, from 10th to your highest. Some posts ask for minimum marks or a subject in 10th or 12th.
        </p>
        {form.qualifications.map((row, index) => (
          <QualificationFields
            key={row.key}
            row={row}
            number={index + 1}
            thisYear={thisYear}
            onChange={(name, value) => setQualification(row.key, name, value)}
            onRemove={form.qualifications.length > 1 ? () => removeQualification(row.key) : null}
          />
        ))}
        {form.qualifications.length < MAX_QUALIFICATIONS && (
          <button type="button" onClick={addQualification} className="btn-ghost btn-small">Add another qualification</button>
        )}
      </section>

      <fieldset className="space-y-3 text-sm sm:col-span-2">
        <legend className="mb-3 text-xl font-medium">Your consent</legend>
        <p className="text-mute">
          Read the <Link to="/privacy" target="_blank" className="text-stamp underline">privacy notice</Link> before you agree.
          You can change these choices here at any time.
        </p>
        {noticeChanged && <p className="text-stamp">Our privacy notice has changed. Please read it and choose again.</p>}
        {consentBoxes.map((box) => (
          <CheckBox
            key={box.name}
            // Needed to save a profile. A student who agreed before can untick it to withdraw.
            required={box.name === 'profile' && !hasConsent}
            checked={choices[box.name]}
            onChange={(value) => setChoice(box.name, value)}
          >
            {box.text}
          </CheckBox>
        ))}
        <p className="text-mute">Alerts have not started yet. We will ask for your WhatsApp number later.</p>
      </fieldset>

      <div className="sm:col-span-2">
        <button type="submit" disabled={saving} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
          {saving ? 'Saving...' : choices.profile || !hasConsent ? 'Save profile' : 'Withdraw consent'}
        </button>
        <div aria-live="polite" className="mt-3 text-center text-sm">
          {result && (
            <p className={result.type === 'saved' ? 'text-leaf' : 'text-stamp'}>
              {result.text}{' '}
              {result.type === 'saved' && <Link to="/jobs" className="underline">See my jobs</Link>}
            </p>
          )}
        </div>
      </div>
    </form>
  )
}

function CheckBox({ checked, required = false, onChange, children }) {
  return (
    <label className="flex items-start gap-3">
      <input type="checkbox" required={required} checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 size-4 shrink-0 accent-stamp" />
      <span>{children}</span>
    </label>
  )
}
