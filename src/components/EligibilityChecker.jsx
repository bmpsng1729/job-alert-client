import { useState } from 'react'

// Made-up posts, only to show how matching works. Replace with API data later.
const samplePosts = [
  { name: 'Multi-tasking staff', level: 1, minAge: 18, maxAge: 25 },
  { name: 'Lower division clerk', level: 2, minAge: 18, maxAge: 27 },
  { name: 'Assistant section officer', level: 3, minAge: 20, maxAge: 30 },
  { name: 'Probationary officer', level: 3, minAge: 21, maxAge: 30 },
]

const levels = [
  { value: 1, label: '10th pass' },
  { value: 2, label: '12th pass' },
  { value: 3, label: 'Graduate' },
]

export default function EligibilityChecker() {
  const [level, setLevel] = useState(3)
  const [age, setAge] = useState(22)

  return (
    <div className="rounded-3xl border border-line bg-panel p-6 sm:p-7">
      <h2 className="text-xl font-extrabold">Try the eligibility check</h2>

      <fieldset className="mt-5">
        <legend className="text-sm text-mute">Your qualification</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {levels.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={level === item.value}
              onClick={() => setLevel(item.value)}
              className={`rounded-xl border px-2 py-2.5 text-sm font-bold transition ${
                level === item.value ? 'border-saffron bg-saffron text-ink' : 'border-line hover:border-mute'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-5 block text-sm text-mute">
        Your age: <span className="font-bold text-white">{age}</span>
        <input
          type="range"
          min="18"
          max="35"
          value={age}
          onChange={(e) => setAge(Number(e.target.value))}
          className="mt-2 w-full accent-saffron"
        />
      </label>

      <ul className="mt-5 divide-y divide-line">
        {samplePosts.map((post) => {
          const ok = level >= post.level && age >= post.minAge && age <= post.maxAge
          return (
            <li key={post.name} className={`flex items-center justify-between gap-3 py-3 ${ok ? '' : 'opacity-40'}`}>
              <div>
                <p className="font-bold">{post.name}</p>
                <p className="text-sm text-mute">
                  Age {post.minAge} to {post.maxAge}
                </p>
              </div>
              <span className={`text-sm font-bold ${ok ? 'text-mint' : 'text-mute'}`}>
                {ok ? 'Eligible' : 'Not eligible'}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-xs text-mute">Sample posts for demonstration, not real vacancies.</p>
    </div>
  )
}
