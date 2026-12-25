import { qualifications as levels } from '../lib/qualifications.js'

// One qualification in the profile form. `onChange(name, value)` updates a field of this row.
export default function QualificationFields({ row, number, thisYear, onChange, onRemove }) {
  const completed = row.status === 'COMPLETED'

  return (
    <fieldset className="grid gap-4 rounded-xl border border-line p-4 sm:grid-cols-2">
      <legend className="px-1 text-sm font-medium">Qualification {number}</legend>
      <label className="text-sm text-mute">
        Level
        <select className="field" required value={row.level} onChange={(e) => onChange('level', e.target.value)}>
          <option value="" disabled>Select</option>
          {levels.map((level) => (
            <option key={level.value} value={level.value}>{level.label}</option>
          ))}
        </select>
      </label>
      <label className="text-sm text-mute">
        Status
        <select className="field" value={row.status} onChange={(e) => onChange('status', e.target.value)}>
          <option value="COMPLETED">Completed</option>
          <option value="PURSUING">Still studying</option>
        </select>
      </label>
      <label className="text-sm text-mute sm:col-span-2">
        Subject or trade (optional)
        <input type="text" className="field" maxLength={150} placeholder="Civil Engineering" value={row.discipline} onChange={(e) => onChange('discipline', e.target.value)} />
      </label>
      <label className="text-sm text-mute">
        Marks in % (optional)
        <input type="number" inputMode="decimal" className="field" min="0" max="100" step="0.01" value={row.percentage} onChange={(e) => onChange('percentage', e.target.value)} />
      </label>
      <label className="text-sm text-mute">
        {completed ? 'Passing year (optional)' : 'Expected passing year (optional)'}
        <input type="number" inputMode="numeric" className="field" min="1940" max={completed ? thisYear : 2100} value={row.passingYear} onChange={(e) => onChange('passingYear', e.target.value)} />
      </label>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove qualification ${number}`} className="btn-ghost btn-small justify-self-start">
          Remove
        </button>
      )}
    </fieldset>
  )
}
