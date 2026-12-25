import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { sampleStudentJobs } from '../data/studentSample.js'
import { todayInIndia } from '../lib/studentJobs.js'

// Holds the sample jobs for the details page. The list page already uses the real API.
export default function StudentJobs() {
  // TODO: load from GET /me/jobs/:id, save with PUT and DELETE /me/jobs/:id/application, and require sign-in
  const [jobs, setJobs] = useState(sampleStudentJobs)
  const today = todayInIndia()

  function toggleApplied(job) {
    const updated = { ...job, applied_at: job.applied_at ? null : today }
    setJobs((current) => current.map((item) => (item.id === job.id ? updated : item)))
    return updated
  }

  return <Outlet context={{ jobs, today, toggleApplied }} />
}
