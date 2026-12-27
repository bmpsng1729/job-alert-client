import { emptyNeed, hiddenPostWarning } from '../lib/jobForm.js'
import { relaxationGroups } from '../lib/options.js'
import { qualifications as levels } from '../lib/qualifications.js'
import { states } from '../lib/states.js'
import { SelectField, TextField } from './Fields.jsx'

const genderOptions = [
  { value: 'ANY', label: 'Everyone' },
  { value: 'FEMALE', label: 'Women only' },
  { value: 'MALE', label: 'Men only' },
]
const stateOptions = states.map((state) => ({ value: state.code, label: state.name }))

// One post in the job form. `onChange(name, value)` updates a field of this post.
export default function PostFields({ post, number, onChange, onRemove }) {
  const warning = hiddenPostWarning(post)
  const hasAgeLimit = post.minAge !== '' || post.maxAge !== ''

  function setNeed(key, name, value) {
    onChange('qualifications', post.qualifications.map((need) => (need.key === key ? { ...need, [name]: value } : need)))
  }

  function removeNeed(key) {
    onChange('qualifications', post.qualifications.filter((need) => need.key !== key))
  }

  return (
    <fieldset className="grid gap-4 rounded-xl border border-line p-4 sm:grid-cols-2 lg:grid-cols-3">
      <legend className="px-1 font-medium">Post {number}</legend>
      <TextField label="Post name" required maxLength={255} value={post.postName} onChange={(value) => onChange('postName', value)} />
      <TextField label="Vacancies (optional)" type="number" min="0" value={post.vacancies} onChange={(value) => onChange('vacancies', value)} />
      <TextField label="Pay level (optional)" maxLength={20} placeholder="Level 2" value={post.payLevel} onChange={(value) => onChange('payLevel', value)} />
      <TextField label="Starting basic pay in ₹ a month (optional)" type="number" min="0" value={post.salaryMin} onChange={(value) => onChange('salaryMin', value)} />
      <TextField label="Maximum basic pay in ₹ a month (optional)" type="number" min={post.salaryMin || 0} value={post.salaryMax} onChange={(value) => onChange('salaryMax', value)} />
      <SelectField label="Who can apply" options={genderOptions} value={post.genderAllowed} onChange={(value) => onChange('genderAllowed', value)} />
      <SelectField label="Students from" emptyLabel="All India" options={stateOptions} value={post.stateCode} onChange={(value) => onChange('stateCode', value)} />

      <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3 lg:col-span-3">
        <TextField label="Minimum age (optional)" type="number" min="0" max="100" value={post.minAge} onChange={(value) => onChange('minAge', value)} />
        <TextField label="Maximum age (optional)" type="number" min={post.minAge || 0} max="100" value={post.maxAge} onChange={(value) => onChange('maxAge', value)} />
        <TextField label={hasAgeLimit ? 'Age counted on' : 'Age counted on (optional)'} type="date" required={hasAgeLimit} value={post.ageAsOn} onChange={(value) => onChange('ageAsOn', value)} />
      </div>

      <div className="sm:col-span-2 lg:col-span-3">
        <h3 className="font-medium">Extra years of age</h3>
        <p className="text-sm text-mute">Leave empty if there is no relaxation. Only the largest one that applies is used.</p>
        <div className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {relaxationGroups.map((group) => (
            <TextField
              key={group.value}
              label={group.label}
              type="number"
              min="0"
              max="50"
              value={post.extraYears[group.value] ?? ''}
              onChange={(value) => onChange('extraYears', { ...post.extraYears, [group.value]: value })}
            />
          ))}
        </div>
      </div>

      <div className="space-y-3 sm:col-span-2 lg:col-span-3">
        <h3 className="font-medium">Qualifications</h3>
        <p className="text-sm text-mute">A student needs any one of these. Marks are shown to students but not checked.</p>
        {post.qualifications.map((need, index) => (
          <div key={need.key} className="grid items-end gap-4 sm:grid-cols-[1fr_2fr_1fr_auto]">
            <SelectField label="Level" required emptyLabel="Select" options={levels} value={need.level} onChange={(value) => setNeed(need.key, 'level', value)} />
            <TextField label="Subject or trade (empty = any)" maxLength={150} value={need.discipline} onChange={(value) => setNeed(need.key, 'discipline', value)} />
            <TextField label="Minimum marks in %" type="number" min="0" max="100" step="0.01" value={need.minPercentage} onChange={(value) => setNeed(need.key, 'minPercentage', value)} />
            {post.qualifications.length > 1 && (
              <button type="button" onClick={() => removeNeed(need.key)} aria-label={`Remove qualification ${index + 1} of post ${number}`} className="btn-ghost btn-small">
                Remove
              </button>
            )}
          </div>
        ))}
        <p role="status" className="text-sm font-medium text-stamp-text">{warning}</p>
        {post.qualifications.length < 20 && (
          <button type="button" onClick={() => onChange('qualifications', [...post.qualifications, emptyNeed()])} className="btn-ghost btn-small">
            Add another qualification
          </button>
        )}
      </div>

      {onRemove && (
        <button type="button" onClick={onRemove} className="btn-ghost btn-small justify-self-start">Remove post {number}</button>
      )}
    </fieldset>
  )
}
