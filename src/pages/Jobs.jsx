import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import JobRow from '../components/JobRow.jsx'
import { api } from '../lib/api.js'
import { todayInIndia } from '../lib/studentJobs.js'

const views = [
  { value: 'todo', label: 'To do', empty: 'Nothing left to apply for. New matching jobs will show here.' },
  { value: 'applied', label: 'Applied', empty: 'Jobs you have applied for will show here.' },
  { value: 'missed', label: 'Missed', empty: 'You have not missed any last dates.' },
]

// The page number in the address bar starts at 0, like the API. Anything else counts as the first page.
function readPage(text) {
  const page = Number(text)
  return Number.isInteger(page) && page > 0 ? page : 0
}

export default function Jobs() {
  const { user, loading } = useAuth()

  return (
    <section className="py-14">
      <h1 className="text-4xl font-medium sm:text-5xl">My jobs</h1>
      {loading && <p className="mt-3 text-mute">Checking your session...</p>}
      {!loading && !user && (
        <>
          <p className="mt-3 text-mute">Sign in to see the jobs that match your profile.</p>
          <Link to="/register" className="btn-primary mt-6">Sign in</Link>
        </>
      )}
      {!loading && user && <JobList user={user} />}
    </section>
  )
}

function JobList({ user }) {
  const [params, setParams] = useSearchParams()
  const view = views.find((item) => item.value === params.get('view')) ?? views[0]
  const sort = params.get('sort') === 'salary' ? 'salary' : 'last_date'
  const page = readPage(params.get('page'))
  const path = `/me/jobs?view=${view.value}&sort=${sort}&page=${page}`

  const [counts, setCounts] = useState(null)
  // The last answer from the backend: { path, data } or { path, error }
  const [answer, setAnswer] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const listRef = useRef(null)

  useEffect(() => {
    // Set when the student moves to another tab before the answer arrives
    let ignore = false

    async function load() {
      try {
        const data = await api(path)
        if (ignore) return
        setCounts(data.counts)
        setAnswer({ path, data })
      } catch (error) {
        if (ignore) return
        setAnswer({ path, error })
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [path, attempt])

  // An answer for another tab or page is out of date, so show "Loading" instead
  const current = answer?.path === path ? answer : null

  // A new tab or sort order starts at the first page again
  function setParam(name, value) {
    setParams((old) => {
      old.set(name, value)
      old.delete('page')
      return old
    }, { replace: true })
  }

  function goToPage(newPage) {
    setParams((old) => {
      old.set('page', newPage)
      return old
    })
    // Bring the top of the new page into view, for keyboard users too
    listRef.current.focus()
  }

  function tryAgain() {
    setAnswer(null)
    setAttempt(attempt + 1)
  }

  return (
    <>
      <p className="mt-3 text-mute">
        Jobs that match your profile.{' '}
        <Link to="/register" className="text-stamp underline">Edit profile</Link>
      </p>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div role="group" aria-label="Show jobs" className="grid w-full grid-cols-3 gap-1 rounded-xl border border-line bg-panel p-1 sm:w-auto">
          {views.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={view === item}
              onClick={() => setParam('view', item.value)}
              className={`min-h-11 rounded-lg px-3 font-medium transition-colors duration-150 sm:px-5 ${
                view === item ? 'bg-ink text-white' : 'text-mute hover:bg-sky hover:text-ink'
              }`}
            >
              {item.label} {counts && <span className="tabular-nums">({counts[item.value]})</span>}
            </button>
          ))}
        </div>
        <label className="w-full text-sm text-mute sm:w-64">
          Sort by
          <select className="field !bg-panel" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
            <option value="last_date">Last date, soonest first</option>
            <option value="salary">Pay, highest first</option>
          </select>
        </label>
      </div>

      <div ref={listRef} tabIndex={-1} aria-label={`${view.label} jobs`} role="region" className="mt-6 scroll-mt-24 outline-none">
        {!current && <p role="status" className="p-8 text-mute">Loading your jobs...</p>}
        {current?.error && <LoadError error={current.error} onTryAgain={tryAgain} />}
        {current?.data && (
          <Results data={current.data} view={view} user={user} onGoToPage={goToPage} />
        )}
      </div>
    </>
  )
}

function LoadError({ error, onTryAgain }) {
  // The session ended after this page was opened
  if (error.status === 401) {
    return (
      <div role="alert" className="rounded-2xl border border-line bg-panel p-8">
        <p>Your session has ended. Please sign in again.</p>
        {/* A full page load, so the app also forgets the old session */}
        <a href="/register" className="btn-primary mt-4">Sign in</a>
      </div>
    )
  }
  return (
    <div role="alert" className="rounded-2xl border border-line bg-panel p-8">
      <p>{error.status ? 'Your jobs could not be loaded.' : 'Could not reach the server. Check your connection.'}</p>
      <button type="button" onClick={onTryAgain} className="btn-ghost mt-4">Try again</button>
    </div>
  )
}

function Results({ data, view, user, onGoToPage }) {
  const { jobs, page, totalPages } = data
  const today = todayInIndia()

  if (jobs.length === 0) {
    // The list got shorter, or the page number in the address is too high
    if (totalPages > 0) {
      return (
        <div className="rounded-2xl border border-line bg-panel p-8 text-mute">
          <p>There are no jobs on this page.</p>
          <button type="button" onClick={() => onGoToPage(0)} className="btn-ghost mt-4">Go to the first page</button>
        </div>
      )
    }
    const profileMissing = user.status === 'ONBOARDING' && view.value !== 'applied'
    return (
      <p className="rounded-2xl border border-line bg-panel p-8 text-mute">
        {profileMissing ? 'Your profile is not complete yet. Matching jobs will show here once it is saved.' : view.empty}
      </p>
    )
  }

  return (
    <>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-panel px-5 sm:px-8">
        {jobs.map((job) => <JobRow key={job.id} job={job} view={view.value} today={today} />)}
      </ul>
      {totalPages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4">
          <button type="button" disabled={page === 0} onClick={() => onGoToPage(page - 1)} className="btn-ghost btn-small disabled:cursor-not-allowed disabled:opacity-50">
            Previous
          </button>
          <p className="text-mute tabular-nums">Page {page + 1} of {totalPages}</p>
          <button type="button" disabled={page + 1 >= totalPages} onClick={() => onGoToPage(page + 1)} className="btn-ghost btn-small disabled:cursor-not-allowed disabled:opacity-50">
            Next
          </button>
        </nav>
      )}
    </>
  )
}
