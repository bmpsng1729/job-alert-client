import { useState } from 'react'
import { jobStatuses, labelOf } from '../lib/options.js'
import { describeQualification, qualifications } from '../lib/qualifications.js'
import { formatDate } from '../lib/studentJobs.js'
import { pathWithParams, useApi } from '../lib/useApi.js'
import DeleteJobButton from './DeleteJobButton.jsx'
import { SelectField } from './Fields.jsx'
import LoadError from './LoadError.jsx'
import Pager from './Pager.jsx'

function ageText(post) {
  if (post.minAge === null && post.maxAge === null) return 'No age limit'
  if (post.maxAge === null) return `Age ${post.minAge} or above`
  if (post.minAge === null) return `Age up to ${post.maxAge}`
  return `Age ${post.minAge} to ${post.maxAge}`
}

// `onEdit(jobId)` opens the job in the form
export default function AdminJobs({ onEdit }) {
  const [filters, setFilters] = useState({ status: '', level: '', page: 0 })
  const { data, error, tryAgain } = useApi(pathWithParams('/admin/jobs', filters))

  // A new filter starts at the first page again
  function setFilter(name, value) {
    setFilters({ ...filters, [name]: value, page: 0 })
  }

  function reloadAfterDelete() {
    // The page is empty now if this was its only job, so go back one
    if (data.jobs.length === 1 && filters.page > 0) setFilters({ ...filters, page: filters.page - 1 })
    else tryAgain()
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Status" emptyLabel="All" options={jobStatuses} value={filters.status} onChange={(value) => setFilter('status', value)} />
        <SelectField label="Student's qualification" emptyLabel="All" options={qualifications} value={filters.level} onChange={(value) => setFilter('level', value)} />
      </div>
      {filters.level && (
        <p className="mt-3 text-sm text-mute">
          Shows the posts this level can apply for. Subject, marks, age, gender and state are not checked.
        </p>
      )}

      <div className="mt-6">
        {!data && !error && <p role="status" className="text-mute">Loading jobs...</p>}
        {error && <LoadError error={error} text="The jobs could not be loaded." onTryAgain={tryAgain} />}
        {data && (
          <>
            <h2 className="text-xl font-semibold" aria-live="polite">Jobs ({data.totalJobs})</h2>
            {data.totalJobs === 0 && <p className="mt-4 text-mute">No jobs to show.</p>}
            <ul className="mt-4 grid gap-4 md:grid-cols-2">
              {data.jobs.map((job) => <JobCard key={job.id} job={job} onEdit={onEdit} onDeleted={reloadAfterDelete} />)}
            </ul>
            <Pager page={data.page} totalPages={data.totalPages} onGoToPage={(page) => setFilters({ ...filters, page })} />
          </>
        )}
      </div>
    </>
  )
}

function JobCard({ job, onEdit, onDeleted }) {
  return (
    <li className="rounded-2xl border border-line bg-panel p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="font-semibold">{job.title}</p>
        <span className={`text-sm font-medium ${job.status === 'PUBLISHED' ? 'text-leaf' : 'text-mute'}`}>
          {labelOf(jobStatuses, job.status)}
        </span>
      </div>
      <p className="text-sm text-mute">{job.organisation} · Advt no. {job.advtNo}</p>
      <p className="text-sm text-mute">{job.applyEnd ? `Apply by ${formatDate(job.applyEnd)}` : 'Last date not stated'}</p>
      <ul className="mt-3 divide-y divide-line text-sm">
        {job.posts.map((post) => (
          <li key={post.id} className="py-3">
            <p className="font-semibold">{post.postName}</p>
            <p className="text-mute">Needs {post.qualifications.map(describeQualification).join(' or ')}</p>
            <p className="text-mute">
              {post.vacancies === null ? 'Vacancies not stated' : `${post.vacancies} vacancies`} · {ageText(post)}
            </p>
          </li>
        ))}
      </ul>
      <a href={job.officialUrl} target="_blank" rel="noreferrer" className="text-sm text-stamp-text underline">Official website</a>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => onEdit(job.id)} aria-label={`Edit ${job.title}`} className="btn-ghost btn-small">Edit</button>
        <DeleteJobButton job={job} onDeleted={onDeleted} />
      </div>
    </li>
  )
}
