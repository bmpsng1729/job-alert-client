import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import AppliedCheckbox from '../components/AppliedCheckbox.jsx'
import AppliedStamp from '../components/AppliedStamp.jsx'
import DateTile from '../components/DateTile.jsx'
import LoadError from '../components/LoadError.jsx'
import { api } from '../lib/api.js'
import { checkRows } from '../lib/jobChecks.js'
import { daysUntil, deadlineText, formatDate, formatRupees, isUrgent, opensLater, todayInIndia } from '../lib/studentJobs.js'

function payText({ salaryMin, salaryMax, payLevel }) {
  const level = payLevel ? ` (${payLevel})` : ''
  if (salaryMin === null && salaryMax === null) return `Pay not stated${level}`

  let range = `${formatRupees(salaryMin ?? 0)} to ${formatRupees(salaryMax ?? 0)}`
  if (salaryMax === null) range = `From ${formatRupees(salaryMin)}`
  if (salaryMin === null) range = `Up to ${formatRupees(salaryMax)}`
  return `${range} basic pay a month${level}`
}

function feeText(fee) {
  if (fee === null) return 'Not stated'
  return fee === 0 ? 'No fee' : formatRupees(fee)
}

function dateText(date, missingText) {
  return date ? formatDate(date) : missingText
}

// To do and missed are worked out by the backend's `closed`. Only "applied" is stored.
function viewOf(job) {
  if (job.appliedAt) return 'applied'
  return job.closed ? 'missed' : 'todo'
}

function Section({ title, children }) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-medium">{title}</h2>
      {children}
    </section>
  )
}

export default function JobDetails() {
  const { user, loading } = useAuth()
  const { id } = useParams()
  // Set by the list, so going back keeps the same tab and sorting
  const back = `/jobs${useLocation().state?.search ?? ''}`

  if (loading) return <p role="status" className="py-14 text-mute">Checking your session...</p>
  if (!user) {
    return (
      <section className="py-14">
        <h1 className="text-4xl font-medium">Job details</h1>
        <p className="mt-3 text-mute">Sign in to see this job and why you are eligible.</p>
        <Link to="/register" className="btn-primary mt-6">Sign in</Link>
      </section>
    )
  }
  // The key starts afresh for another job, so an old job is never shown under a new address
  return <JobLoader key={id} id={id} back={back} />
}

function JobLoader({ id, back }) {
  const [job, setJob] = useState(null)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    // Set when the student leaves the page before the answer arrives
    let ignore = false

    async function load() {
      try {
        const data = await api(`/me/jobs/${encodeURIComponent(id)}`)
        if (!ignore) setJob(data)
      } catch (failure) {
        if (!ignore) setError(failure)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [id, attempt])

  function tryAgain() {
    setError(null)
    setAttempt(attempt + 1)
  }

  // 400 means the ID in the address is not a number
  if (error?.status === 404 || error?.status === 400) {
    return (
      <section className="py-14">
        <h1 className="text-4xl font-medium">Job not found</h1>
        <p className="mt-3 text-mute">It may have been removed, or it does not match your profile.</p>
        <Link to={back} className="btn-primary mt-6">Back to My jobs</Link>
      </section>
    )
  }
  if (error) {
    return (
      <section className="py-14">
        <h1 className="mb-6 text-4xl font-medium">Job details</h1>
        <LoadError error={error} text="This job could not be loaded." onTryAgain={tryAgain} />
      </section>
    )
  }
  if (!job) return <p role="status" className="py-14 text-mute">Loading the job...</p>
  
  function changeApplied(applied) {
    setJob({ ...job, appliedAt: applied ? new Date().toISOString() : null })
  }
  return <JobPage job={job} back={back} onAppliedChange={changeApplied} />
}

function JobPage({ job, back, onAppliedChange }) {
  const view = viewOf(job)
  const days = job.applyEnd ? daysUntil(job.applyEnd, todayInIndia()) : null
  const urgent = days !== null && isUrgent(view, days)
  const notOpenYet = opensLater(job, todayInIndia())
  const canApply = view === 'todo' && !notOpenYet

  let deadline = 'Last date not stated'
  if (days !== null) deadline = deadlineText(days)
  if (notOpenYet) deadline = `Opens on ${formatDate(job.applyStart)}`
  // An admin can close a job before its last date
  if (job.closed) deadline = 'Closed'

  const facts = [
    { label: 'Applications open', value: dateText(job.applyStart, 'Not stated') },
    { label: 'Last date', value: dateText(job.applyEnd, 'Not stated') },
    { label: 'Exam date', value: dateText(job.examDate, 'Not announced') },
    { label: 'Your application fee', value: feeText(job.fee) },
  ]

  return (
    <section className="py-10">
      <Link to={back} className="inline-block py-2.5 text-mute underline hover:text-ink">Back to My jobs</Link>
      <h1 className="mt-4 text-3xl leading-tight font-medium text-balance sm:text-5xl">{job.title}</h1>
      <p className="mt-2 text-lg text-mute">{job.organisation}, advertisement {job.advtNo}</p>

      <div className="mt-8 grid grid-cols-1 items-start gap-x-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <aside aria-label="Dates and actions" className="rounded-2xl border border-line bg-panel p-6 lg:sticky lg:top-24 lg:order-last">
          <div className="flex items-center gap-4">
            <DateTile date={job.applyEnd} urgent={urgent} />
            <p className={`text-xl font-medium ${urgent ? 'text-stamp-text' : ''}`}>{deadline}</p>
            {view === 'applied' && <span className="ml-auto"><AppliedStamp /></span>}
          </div>
          <dl className="mt-6 space-y-3">
            {facts.map((fact) => (
              <div key={fact.label} className="flex justify-between gap-4">
                <dt className="text-mute">{fact.label}</dt>
                <dd className="text-right font-medium tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 grid gap-3">
            <a href={job.officialUrl} target="_blank" rel="noopener noreferrer" className={canApply ? 'btn-primary' : 'btn-ghost'}>
              {canApply ? 'Apply on the official site' : 'Open the official site'}
            </a>
            {job.notificationPdfUrl && (
              <a href={job.notificationPdfUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                Read the notification
              </a>
            )}
          </div>
          <div className="mt-4">
            <AppliedCheckbox job={job} applied={job.appliedAt !== null} onSaved={onAppliedChange} showLabel />
          </div>
        </aside>

        <div>
          <Section title={job.eligiblePosts.length === 1 ? 'The post you can apply for' : 'Posts you can apply for'}>
            {job.eligiblePosts.length === 0 && (
              <p className="mt-4 text-mute">This job no longer matches your profile. It is shown because you applied for it.</p>
            )}
            <ul className="mt-4 space-y-4">
              {job.eligiblePosts.map((post) => <PostCard key={post.id} post={post} />)}
            </ul>
          </Section>
          {job.documentsRequired.length > 0 && (
            <Section title="Documents to keep ready">
              <ul className="mt-4 list-disc space-y-2 pl-5">
                {job.documentsRequired.map((item, index) => <li key={index}>{item}</li>)}
              </ul>
            </Section>
          )}
          {job.howToApply.length > 0 && (
            <Section title="How to apply">
              <ol className="mt-4 list-decimal space-y-2 pl-5">
                {job.howToApply.map((item, index) => <li key={index}>{item}</li>)}
              </ol>
            </Section>
          )}
          <p className="mt-10 text-sm text-mute">
            This is not a government website. Confirm eligibility, dates and fees in the official notification before you apply.
          </p>
        </div>
      </div>
    </section>
  )
}

function PostCard({ post }) {
  return (
    <li className="rounded-2xl border border-line bg-panel p-6">
      <h3 className="text-xl font-medium">{post.postName}</h3>
      <p className="mt-1">{payText(post)}</p>
      <p className="text-mute">
        {post.vacancies === null ? 'Vacancies not stated' : `Vacancies: ${post.vacancies.toLocaleString('en-IN')}`}
      </p>
      <h4 className="mt-5 font-medium text-leaf">Why you are eligible</h4>
      <dl className="mt-2 divide-y divide-line border-t border-line">
        {checkRows(post.checks).map((row) => (
          <div key={row.label} className="grid gap-x-4 py-3 sm:grid-cols-[8rem_1fr_9rem]">
            <dt className="font-medium">{row.label}</dt>
            <dd className="text-mute">Needs: {row.rule}</dd>
            {row.yours && <dd>You: {row.yours}</dd>}
          </div>
        ))}
      </dl>
    </li>
  )
}
