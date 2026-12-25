import { Link, useLocation, useOutletContext, useParams } from 'react-router-dom'
import AppliedStamp from '../components/AppliedStamp.jsx'
import DateTile from '../components/DateTile.jsx'
import { daysUntil, deadlineText, formatDate, formatRupees, isUrgent, jobView } from '../lib/studentJobs.js'

function payText({ salary_min, salary_max, pay_level }) {
  if (salary_min == null) return 'Pay not stated'
  const range = salary_max == null ? `From ${formatRupees(salary_min)}` : `${formatRupees(salary_min)} to ${formatRupees(salary_max)}`
  return `${range} basic pay a month${pay_level ? ` (${pay_level})` : ''}`
}

function feeText(fee) {
  if (fee == null) return 'Not stated'
  return fee === 0 ? 'No fee' : formatRupees(fee)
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
  const { jobs, today, toggleApplied } = useOutletContext()
  const { id } = useParams()
  // Set by the list, so going back keeps the same tab and sorting
  const back = `/jobs${useLocation().state?.search ?? ''}`
  const job = jobs.find((item) => String(item.id) === id)

  if (!job) {
    return (
      <section className="py-14">
        <h1 className="text-4xl font-medium">Job not found</h1>
        <p className="mt-3 text-mute">It may have been removed, or it does not match your profile.</p>
        <Link to={back} className="btn-primary mt-6">Back to My jobs</Link>
      </section>
    )
  }

  const view = jobView(job, today)
  const days = daysUntil(job.apply_end, today)
  const urgent = isUrgent(view, days)
  const facts = [
    { label: 'Opened', value: formatDate(job.apply_start) },
    { label: 'Last date', value: formatDate(job.apply_end) },
    { label: 'Exam date', value: job.exam_date ? formatDate(job.exam_date) : 'Not announced' },
    { label: 'Your application fee', value: feeText(job.fee) },
  ]

  return (
    <section className="py-10">
      <Link to={back} className="text-mute underline hover:text-ink">Back to My jobs</Link>
      <h1 className="mt-6 text-4xl leading-tight font-medium text-balance sm:text-5xl">{job.title}</h1>
      <p className="mt-2 text-lg text-mute">{job.organisation}, advertisement {job.advt_no}</p>
      <p className="mt-2 text-sm text-stamp">Sample job, not a real vacancy. The official links open a placeholder site.</p>

      <div className="mt-8 grid items-start gap-x-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <aside aria-label="Dates and actions" className="rounded-2xl border border-line bg-panel p-6 lg:sticky lg:top-24 lg:order-last">
          <div className="flex items-center gap-4">
            <DateTile date={job.apply_end} urgent={urgent} />
            <p className={`text-xl font-medium ${urgent ? 'text-stamp' : ''}`}>{deadlineText(days)}</p>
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
            {view === 'todo' && (
              <a href={job.official_url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Apply on the official site
              </a>
            )}
            {view !== 'missed' && (
              <button type="button" onClick={() => toggleApplied(job)} className="btn-ghost">
                {view === 'applied' ? 'Undo applied' : 'Mark as applied'}
              </button>
            )}
            <a href={job.notification_pdf_url} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              Read the notification
            </a>
          </div>
        </aside>

        <div>
          <Section title={job.eligible_posts.length === 1 ? 'The post you can apply for' : 'Posts you can apply for'}>
            <ul className="mt-4 space-y-4">
              {job.eligible_posts.map((post) => (
                <li key={post.id} className="rounded-2xl border border-line bg-panel p-6">
                  <h3 className="text-xl font-medium">{post.post_name}</h3>
                  <p className="mt-1">{payText(post)}</p>
                  <p className="text-mute">{post.vacancies} vacancies</p>
                  <h4 className="mt-5 font-medium text-leaf">Why you are eligible</h4>
                  <dl className="mt-2 divide-y divide-line border-t border-line">
                    {post.checks.map((check) => (
                      <div key={check.label} className="grid gap-x-4 py-3 sm:grid-cols-[8rem_1fr_9rem]">
                        <dt className="font-medium">{check.label}</dt>
                        <dd className="text-mute">Needs: {check.rule}</dd>
                        <dd>You: {check.yours}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Documents to keep ready">
            <ul className="mt-4 list-disc space-y-2 pl-5">
              {job.documents_required.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </Section>
          <Section title="How to apply">
            <ol className="mt-4 list-decimal space-y-2 pl-5">
              {job.how_to_apply.map((item) => <li key={item}>{item}</li>)}
            </ol>
          </Section>
          <p className="mt-10 text-sm text-mute">
            This is not a government website. Confirm eligibility, dates and fees in the official notification before you apply.
          </p>
        </div>
      </div>
    </section>
  )
}
