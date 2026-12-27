import { qualifications } from '../lib/qualifications.js'

// The student ticks every qualification they have completed.
// `ticked` is a list of levels such as ['10TH', 'UG'], and `onChange(newList)` replaces it.
export default function QualificationPicker({ ticked, onChange }) {
  function changeLevel(level, isTicked) {
    if (isTicked) onChange([...ticked, level])
    else onChange(ticked.filter((item) => item !== level))
  }

  return (
    <fieldset>
      <legend className="text-xl font-medium">Qualifications</legend>
      <p className="mt-1 text-sm text-mute">Tick every one you have completed, such as 10th, 12th, Diploma and Graduation.</p>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {qualifications.map(({ value, label }) => {
          const isTicked = ticked.includes(value)
          return (
            <label key={value} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm ${isTicked ? 'border-ink bg-sky' : 'border-line hover:border-ink/60'}`}>
              <input
                type="checkbox"
                checked={isTicked}
                onChange={(e) => changeLevel(value, e.target.checked)}
                className="size-4 shrink-0 accent-stamp"
              />
              {label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
