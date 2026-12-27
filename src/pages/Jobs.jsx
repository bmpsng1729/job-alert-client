import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import JobRow from '../components/JobRow.jsx'
import LoadError from '../components/LoadError.jsx'
import Pager from '../components/Pager.jsx'
import { todayInIndia } from '../lib/studentJobs.js'
import { useApi } from '../lib/useApi.js'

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
  const sort = params.get('sort') === 'salary' ? 'salary' : 'last_date'
  const page = readPage(params.get('page'))
  const path = `/me/jobs?view=all&sort=${sort}&page=${page}`
  const { data, error, tryAgain } = useApi(path)
  const listRef = useRef(null)

  // A new sort order starts at the first page again
  function changeSort(newSort) {
    setParams({ sort: newSort }, { replace: true })
  }

  function goToPage(newPage) {
    setParams({ sort, page: newPage })
    // Bring the top of the new page into view, for keyboard users too
    listRef.current.focus()
  }

  return (
    <>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-lg text-mute">
          Jobs that match your profile. Apply on the official site, then tick the job here.{' '}
          <Link to="/register" className="text-stamp-text underline">Edit profile</Link>
        </p>
        <label className="w-full text-sm text-mute sm:w-64">
          Sort by
          <select className="field !bg-panel" value={sort} onChange={(e) => changeSort(e.target.value)}>
            <option value="last_date">Last date, soonest first</option>
            <option value="salary">Pay, highest first</option>
          </select>
        </label>
      </div>

      <div ref={listRef} tabIndex={-1} aria-label="Your jobs" role="region" className="mt-6 scroll-mt-24 outline-none">
        {!data && !error && <p role="status" className="p-8 text-mute">Loading your jobs...</p>}
        {error && <LoadError error={error} text="Your jobs could not be loaded." onTryAgain={tryAgain} />}
        {/* The key starts afresh for another page or sort order */}
        {data && data.totalJobs === 0 && <NoJobs user={user} />}
        {data && data.totalJobs > 0 && <JobTable key={path} data={data} />}
        {data && <Pager page={data.page} totalPages={data.totalPages} onGoToPage={goToPage} />}
      </div>
    </>
  )
}

function NoJobs({ user }) {
  const profileMissing = user.status === 'ONBOARDING'
  return (
    <p className="rounded-2xl border border-line bg-panel p-8 text-mute">
      {profileMissing
        ? 'Your profile is not complete yet. Matching jobs will show here once it is saved.'
        : 'No matching jobs right now. New ones will show here.'}
    </p>
  )
}

function JobTable({ data }) {
  // Copies of the loaded data, so a tick shows at once and the row stays where it is
  const [jobs, setJobs] = useState(data.jobs)
  const [appliedCount, setAppliedCount] = useState(data.counts.applied)
  const today = todayInIndia()

  function changeApplied(jobId, applied) {
    const appliedAt = applied ? new Date().toISOString() : null
    setJobs((old) => old.map((job) => (job.id === jobId ? { ...job, appliedAt } : job)))
    setAppliedCount((old) => (applied ? old + 1 : old - 1))
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap justify-between gap-x-6 gap-y-1">
        <p aria-live="polite" className="text-mute tabular-nums">
          Applied for {appliedCount} of {data.totalJobs} jobs
        </p>
        {/* The backend does not check minimum marks for now (see EligibilityPolicy) */}
        <p className="text-sm text-stamp-text">Minimum marks are not checked. Check them before you apply.</p>
      </div>
      {jobs.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-line bg-panel">
          <table className="w-full text-left">
            <thead className="border-b border-line text-sm text-mute">
              <tr>
                <th scope="col" className="w-18 py-3 pl-4 font-medium sm:w-24 sm:pl-6">Applied</th>
                <th scope="col" className="px-3 py-3 font-medium">Job</th>
                <th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">Last date</th>
                <th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">Basic pay</th>
                <th scope="col" className="hidden py-3 pr-6 font-medium sm:table-cell">Official site</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {jobs.map((job) => (
                <JobRow key={job.id} job={job} today={today} onAppliedChange={changeApplied} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
