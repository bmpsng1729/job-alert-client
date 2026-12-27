import { useApi } from '../lib/useApi.js'
import JobForm from './JobForm.jsx'
import LoadError from './LoadError.jsx'

// Loads the whole job first, because the job list can leave out some of its posts.
export default function EditJob({ jobId, onClose }) {
  const { data, error, tryAgain } = useApi(`/admin/jobs/${encodeURIComponent(jobId)}`)

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Edit job</h2>
        <button type="button" onClick={onClose} className="btn-ghost btn-small">Back to jobs</button>
      </div>
      {!data && !error && <p role="status" className="text-mute">Loading the job...</p>}
      {error && <LoadError error={error} text="The job could not be loaded." onTryAgain={tryAgain} />}
      {data && <JobForm key={data.id} job={data} onSaved={onClose} />}
    </>
  )
}
