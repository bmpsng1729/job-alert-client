import { isEligible, samplePosts } from '../data/samplePosts.js'

const levels = [
  { value: 1, label: '10th pass' },
  { value: 2, label: '12th pass' },
  { value: 3, label: 'Graduate' },
]

export default function EligibilityChecker({ level, age, onLevelChange, onAgeChange }) {
  return (
    <div className="rounded-2xl border border-line bg-panel p-6 sm:p-8">
      <h2 className="text-3xl font-medium sm:text-4xl">Try the eligibility check</h2>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <fieldset>
          <legend className="text-sm text-mute">Your qualification</legend>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-paper p-1">
            {levels.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={level === item.value}
                onClick={() => onLevelChange(item.value)}
                className={`min-h-11 rounded-lg px-1 text-sm font-medium transition-colors duration-150 ${
                  level === item.value ? 'bg-navy text-white' : 'text-mute hover:bg-sky hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="block text-sm text-mute">
          <span className="flex justify-between">
            Your age <span className="text-base font-semibold text-ink tabular-nums">{age}</span>
          </span>
          <input
            type="range"
            min="18"
            max="35"
            value={age}
            onChange={(e) => onAgeChange(Number(e.target.value))}
            className="mt-1 h-11 w-full accent-stamp"
          />
        </label>
      </div>

      <ul className="mt-6 divide-y divide-line border-t border-line">
        {samplePosts.map((post) => {
          const ok = isEligible(post, level, age)
          return (
            <li key={post.name} className="flex min-h-18 items-center justify-between gap-3 py-3">
              <div>
                <p className={`font-medium ${ok ? '' : 'text-mute'}`}>{post.name}</p>
                <p className="text-sm text-mute tabular-nums">Age {post.minAge} to {post.maxAge}</p>
              </div>
              <span
                className={`shrink-0 text-sm font-medium ${
                  ok ? '-rotate-3 rounded-md border-2 border-leaf px-2 py-0.5 text-leaf' : 'text-mute'
                }`}
              >
                {ok ? 'Eligible' : 'Not eligible'}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-sm text-mute">Sample posts for demonstration, not real vacancies</p>
    </div>
  )
}
