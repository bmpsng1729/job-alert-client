import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import AdminJobs from '../components/AdminJobs.jsx'
import AdminStudents from '../components/AdminStudents.jsx'
import EditJob from '../components/EditJob.jsx'
import JobForm from '../components/JobForm.jsx'

const tabs = [
  { value: 'jobs', label: 'Jobs' },
  { value: 'students', label: 'Students' },
  { value: 'add', label: 'Add a job' },
]

// This check only hides the page. The backend refuses /admin requests from anyone who is not an admin.
export default function Admin() {
  const { user, loading } = useAuth()

  return (
    <section className="py-14">
      <h1 className="text-4xl font-semibold">Admin panel</h1>
      {loading && <p className="mt-3 text-mute">Checking your session...</p>}
      {!loading && !user && (
        <>
          <p className="mt-3 text-mute">Sign in with an admin account to open this page.</p>
          <Link to="/register" className="btn-primary mt-6">Sign in</Link>
        </>
      )}
      {!loading && user && !user.adminRole && <p className="mt-3 text-mute">Only admins can open this page.</p>}
      {!loading && user?.adminRole && <AdminTabs />}
    </section>
  )
}

function AdminTabs() {
  const [params, setParams] = useSearchParams()
  const tab = tabs.find((item) => item.value === params.get('tab')) ?? tabs[0]
  // The job being edited, such as /admin?tab=jobs&edit=5
  const editId = params.get('edit')

  return (
    <>
      <div role="group" aria-label="Admin sections" className="mt-8 grid w-full grid-cols-3 gap-1 rounded-xl border border-line bg-panel p-1 sm:w-fit">
        {tabs.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={tab === item}
            onClick={() => setParams({ tab: item.value })}
            className={`min-h-11 rounded-lg px-3 font-medium transition-colors duration-150 sm:px-5 ${
              tab === item ? 'bg-navy text-white' : 'text-mute hover:bg-sky hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {tab.value === 'jobs' && !editId && <AdminJobs onEdit={(jobId) => setParams({ tab: 'jobs', edit: jobId })} />}
        {tab.value === 'jobs' && editId && <EditJob jobId={editId} onClose={() => setParams({ tab: 'jobs' })} />}
        {tab.value === 'students' && <AdminStudents />}
        {tab.value === 'add' && <JobForm />}
      </div>
    </>
  )
}
