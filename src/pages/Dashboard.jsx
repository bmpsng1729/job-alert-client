import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import Avatar from '../components/Avatar.jsx'
import LoadError from '../components/LoadError.jsx'
import { firstNameOf } from '../lib/names.js'
import { daysUntil, deadlineText, formatDate, opensLater, todayInIndia } from '../lib/studentJobs.js'
import { useApi } from '../lib/useApi.js'

const JOBS_SHOWN = 3

// The student's first page after sign-in.
export default function Dashboard() {
  const { user, loading } = useAuth()

  if (loading) return <p className="py-14 text-mute">Checking your session...</p>
  if (!user) {
    return (
      <section className="py-14">
        <h1 className="text-4xl font-semibold">Your dashboard</h1>
        <p className="mt-3 text-mute">Sign in to see your dashboard.</p>
        <Link to="/register" className="btn-primary mt-6">Sign in</Link>
      </section>
    )
  }
  if (user.adminRole) return <Navigate to="/admin" replace />

  const firstName = firstNameOf(user)
  return (
    <section className="py-14">
      <div className="flex items-center gap-4">
        <Avatar user={user} className="size-16 text-2xl" />
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold break-words sm:text-4xl">{firstName ? `Welcome, ${firstName}` : 'Welcome'}</h1>
          <p className="break-words text-mute">
            {user.fullName && `${user.fullName}, `}
            {user.email}
          </p>
        </div>
      </div>
      {user.status === 'ONBOARDING' && (
        <p className="mt-4 text-sm"><Link to="/my-data" className="text-stamp-text underline">See or delete my data</Link></p>
      )}
      <div className="mt-8">{user.status === 'ONBOARDING' ? <RegisterCard /> : <JobSummary />}</div>
    </section>
  )
}

// Shown until the profile is saved for the first time.
function RegisterCard() {
  return (
    <div className="rounded-2xl border border-line bg-panel p-6 sm:p-8">
      <h2 className="text-2xl font-medium">Complete your registration</h2>
      <p className="mt-2 max-w-lg text-mute">
        Tell us your date of birth, category, home state and qualifications. We then show the government jobs you can apply for.
      </p>
      <Link to="/register" className="btn-primary mt-6">Register now</Link>
    </div>
  )
}

function JobSummary() {
  const { data, error, tryAgain } = useApi('/me/jobs?view=todo&sort=last_date&page=0')

  if (error) return <LoadError error={error} text="Your jobs could not be loaded." onTryAgain={tryAgain} />
  if (!data) return <p role="status" className="text-mute">Loading your jobs...</p>

  const today = todayInIndia()
  const nextJobs = data.jobs.slice(0, JOBS_SHOWN)
  return (
    <div className="rounded-2xl border border-line bg-panel p-6 sm:p-8">
      <h2 className="text-2xl font-medium">Jobs to apply for</h2>
      <p className="mt-1 text-mute tabular-nums">
        {data.counts.todo} to apply for, {data.counts.applied} applied
      </p>
      {nextJobs.length === 0 && <p className="mt-4">No jobs to apply for right now. New ones will show here.</p>}
      {nextJobs.length > 0 && (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {nextJobs.map((job) => (
            <li key={job.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
              <div>
                <Link to={`/jobs/${job.id}`} className="font-medium underline hover:text-stamp-text">{job.title}</Link>
                <p className="text-sm text-mute">{job.organisation}</p>
              </div>
              <p className="text-sm text-mute tabular-nums">
                {opensLater(job, today) && `Opens on ${formatDate(job.applyStart, { dateStyle: 'medium' })}. `}
                {job.applyEnd
                  ? `Last date: ${formatDate(job.applyEnd, { dateStyle: 'medium' })} (${deadlineText(daysUntil(job.applyEnd, today))})`
                  : 'Last date: Not stated'}
              </p>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/jobs" className="btn-primary">See all my jobs</Link>
        <Link to="/register" className="btn-ghost">Edit profile</Link>
        <Link to="/my-data" className="btn-ghost">My data</Link>
      </div>
    </div>
  )
}
