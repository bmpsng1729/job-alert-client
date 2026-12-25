import { useState } from 'react'
import { sampleJobs, sampleStudents } from '../data/adminSample.js'
import {
  highestQualifications,
  jobsForLevel,
  qualificationLabel,
  qualifications,
  studentsForLevel,
} from '../lib/qualifications.js'

const describe = (q) => (q.discipline ? `${qualificationLabel(q.level)} (${q.discipline})` : qualificationLabel(q.level))
const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export default function QualificationBrowser() {
  const [level, setLevel] = useState('')

  // TODO: load from the backend once it exists, only for signed-in admins
  const jobs = jobsForLevel(sampleJobs, level)
  const students = studentsForLevel(sampleStudents, level)

  return (
    <div className="mt-8 rounded-2xl border border-line bg-panel p-6">
      <h2 className="text-2xl font-semibold">Jobs and students by qualification</h2>
      <p className="mt-2 text-sm text-stamp">Sample data, not real jobs or students. Real records will show once the backend is connected.</p>

      <label className="mt-5 block max-w-sm text-sm text-mute">
        Educational qualification
        <select className="field" value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">All qualifications</option>
          {qualifications.map((q) => (
            <option key={q.value} value={q.value}>{q.label}</option>
          ))}
        </select>
      </label>

      <h3 className="mt-8 text-xl font-semibold" aria-live="polite">Eligible jobs ({jobs.length})</h3>
      <p className="mt-1 text-sm text-mute">
        Matched on qualification level only. Subject, marks, age, gender and state still need checking.
      </p>
      {jobs.length === 0 && <p className="mt-4 text-mute">No jobs for this qualification.</p>}
      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {jobs.map((job) => (
          <li key={job.id} className="rounded-2xl border border-line bg-paper p-5">
            <p className="font-semibold">{job.title}</p>
            <p className="text-sm text-mute">{job.organisation} · Apply by {formatDate(job.apply_end)}</p>
            <ul className="mt-3 divide-y divide-line text-sm">
              {job.posts.map((post) => (
                <li key={post.id} className="py-3">
                  <p className="font-semibold">{post.post_name}</p>
                  <p className="text-mute">Needs {post.qualifications.map(describe).join(' or ')}</p>
                  <p className="text-mute">{post.vacancies} vacancies · Age {post.min_age} to {post.max_age}</p>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <h3 className="mt-10 text-xl font-semibold" aria-live="polite">Students ({students.length})</h3>
      <p className="mt-1 text-sm text-mute">Listed by highest completed qualification.</p>
      {students.length === 0 ? (
        <p className="mt-4 text-mute">No students with this qualification.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-paper">
          <table className="w-full min-w-xl text-left text-sm">
            <thead className="text-mute">
              <tr>
                {['Name', 'Qualification', 'State', 'Email'].map((heading) => (
                  <th key={heading} scope="col" className="px-4 py-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line border-t border-line">
              {students.map((student) => (
                <tr key={student.id}>
                  <td className="px-4 py-3 font-semibold">{student.full_name}</td>
                  <td className="px-4 py-3">{highestQualifications(student).map(describe).join(', ')}</td>
                  <td className="px-4 py-3">{student.state}</td>
                  <td className="px-4 py-3">{student.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
