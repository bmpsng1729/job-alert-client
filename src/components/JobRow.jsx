import { Link, useLocation } from 'react-router-dom'
import { daysUntil, deadlineText, formatDate, formatRupees, isUrgent, opensLater } from '../lib/studentJobs.js'
import AppliedCheckbox from './AppliedCheckbox.jsx'

// One row of the My jobs table. `job` comes from GET /me/jobs.
export default function JobRow({ job, today, onAppliedChange }) {
  const { search } = useLocation()
  const applied = job.appliedAt !== null
  const notOpenYet = opensLater(job, today)
  const postNames = job.eligiblePosts.map((post) => post.postName).join(', ')

  // Some notifications state no last date
  let lastDate = 'Not stated'
  let deadline = ''
  let urgent = false
  if (job.applyEnd) {
    const days = daysUntil(job.applyEnd, today)
    lastDate = formatDate(job.applyEnd, { dateStyle: 'medium' })
    deadline = deadlineText(days)
    urgent = !applied && isUrgent('todo', days)
  }

  // With no matching post there is no pay to show, which is not the same as "not stated"
  let pay = ''
  if (job.startingPay !== null) pay = `${formatRupees(job.startingPay)} a month`
  else if (postNames) pay = 'Not stated'

  const deadlineColour = urgent ? 'font-medium text-stamp-text' : 'text-mute'

  const canApply = !applied && !notOpenYet

  // Used twice: phones show it under the job, wider screens in the last column
  const siteLink = (
    <a
      href={job.officialUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Official site for ${job.title}`}
      className={`btn-small whitespace-nowrap ${canApply ? 'btn-primary' : 'btn-ghost'}`}
    >
      {canApply ? 'Apply' : 'Open'}
    </a>
  )

  return (
    <tr className={applied ? 'bg-paper' : ''}>
      <td className="py-3 pl-4 align-top sm:pl-6">
        <AppliedCheckbox job={job} applied={applied} onSaved={(value) => onAppliedChange(job.id, value)} />
      </td>
      <td className="px-3 py-5 align-top">
        {/* The details page uses `search` to go back to the same sorting and page */}
        <Link to={`/jobs/${job.id}`} state={{ search }} className="text-lg leading-6 font-medium underline hover:text-stamp-text">
          {job.title}
        </Link>
        <p className="text-mute">{job.organisation}</p>
        <p className="mt-1 text-sm">{postNames ? `Posts: ${postNames}` : 'This job no longer matches your profile.'}</p>
        {notOpenYet && <p className="mt-1 text-sm font-medium">Opens on {formatDate(job.applyStart, { dateStyle: 'medium' })}</p>}
        {/* Phones have no room for the date and pay columns */}
        <div className="mt-2 text-sm md:hidden">
          <p className={deadlineColour}>Last date: {lastDate}{deadline && ` (${deadline})`}</p>
          {pay && <p className="text-mute">Basic pay: {pay}</p>}
        </div>
        <div className="mt-3 sm:hidden">{siteLink}</div>
      </td>
      <td className="hidden px-3 py-5 align-top whitespace-nowrap tabular-nums md:table-cell">
        <p>{lastDate}</p>
        <p className={`text-sm ${deadlineColour}`}>{deadline}</p>
      </td>
      <td className="hidden px-3 py-5 align-top whitespace-nowrap tabular-nums md:table-cell">{pay}</td>
      <td className="hidden py-4 pr-6 align-top sm:table-cell">{siteLink}</td>
    </tr>
  )
}
