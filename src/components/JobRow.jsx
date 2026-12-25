import { daysUntil, deadlineText, formatRupees, isUrgent } from '../lib/studentJobs.js'
import AppliedStamp from './AppliedStamp.jsx'
import DateTile from './DateTile.jsx'

// `job` is one row of GET /me/jobs. Some notifications state no last date, so applyEnd can be null.
export default function JobRow({ job, view, today }) {
  const days = job.applyEnd ? daysUntil(job.applyEnd, today) : null
  const urgent = days !== null && isUrgent(view, days)
  const postNames = job.eligiblePosts.map((post) => post.postName).join(', ')

  // TODO: link the title to /jobs/:id when GET /me/jobs/:id exists, and add "Mark as applied"
  // when PUT and DELETE /me/jobs/:id/application exist
  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-5 gap-y-4 py-6 lg:grid-cols-[4rem_minmax(0,1fr)_9rem_10rem] lg:items-center">
      <DateTile date={job.applyEnd} urgent={urgent} />

      <div>
        <h2 className="text-xl font-medium">{job.title}</h2>
        <p className="text-mute">{job.organisation}</p>
        <p className="mt-1">
          {postNames ? `You can apply for: ${postNames}` : 'This job no longer matches your profile.'}
        </p>
        <p className={`mt-1 text-sm font-medium ${urgent ? 'text-stamp' : 'text-mute'}`}>
          {days === null ? 'Last date not stated' : deadlineText(days)}
        </p>
      </div>

      <div className="col-start-2 lg:col-start-auto">
        {/* With no matching post there is no pay to show, which is not the same as "not stated" */}
        {postNames && job.startingPay === null && <p className="text-mute">Pay not stated</p>}
        {job.startingPay !== null && (
          <>
            <p className="text-xl font-medium tabular-nums">{formatRupees(job.startingPay)}</p>
            <p className="text-sm text-mute">basic pay a month</p>
          </>
        )}
      </div>

      {view === 'applied' && (
        <div className="col-start-2 lg:col-start-auto lg:justify-self-end">
          <AppliedStamp />
        </div>
      )}
    </li>
  )
}
