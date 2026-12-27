import { useState } from 'react'
import { categories, genders, labelOf } from '../lib/options.js'
import { describeQualification, qualifications } from '../lib/qualifications.js'
import { states } from '../lib/states.js'
import { pathWithParams, useApi } from '../lib/useApi.js'
import { SelectField } from './Fields.jsx'
import LoadError from './LoadError.jsx'
import Pager from './Pager.jsx'

const stateOptions = states.map((state) => ({ value: state.code, label: state.name }))
const headings = ['Name', 'Qualification', 'Category', 'Gender', 'Home', 'Email']

export default function AdminStudents() {
  const [filters, setFilters] = useState({ level: '', stateCode: '', category: '', gender: '', page: 0 })
  const { data, error, tryAgain } = useApi(pathWithParams('/admin/students', filters))

  // A new filter starts at the first page again
  function setFilter(name, value) {
    setFilters({ ...filters, [name]: value, page: 0 })
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField label="Highest qualification" emptyLabel="All" options={qualifications} value={filters.level} onChange={(value) => setFilter('level', value)} />
        <SelectField label="Home state" emptyLabel="All" options={stateOptions} value={filters.stateCode} onChange={(value) => setFilter('stateCode', value)} />
        <SelectField label="Category" emptyLabel="All" options={categories} value={filters.category} onChange={(value) => setFilter('category', value)} />
        <SelectField label="Gender" emptyLabel="All" options={genders} value={filters.gender} onChange={(value) => setFilter('gender', value)} />
      </div>
      <p className="mt-3 text-sm text-mute">
        Only students who agreed to the use of their profile are listed. Each view is recorded.
      </p>

      <div className="mt-6">
        {!data && !error && <p role="status" className="text-mute">Loading students...</p>}
        {error && <LoadError error={error} text="The students could not be loaded." onTryAgain={tryAgain} />}
        {data && (
          <>
            <h2 className="text-xl font-semibold" aria-live="polite">Students ({data.totalStudents})</h2>
            {data.totalStudents === 0 && <p className="mt-4 text-mute">No students to show.</p>}
            {data.students.length > 0 && <StudentTable students={data.students} />}
            <Pager page={data.page} totalPages={data.totalPages} onGoToPage={(page) => setFilters({ ...filters, page })} />
          </>
        )}
      </div>
    </>
  )
}

function StudentTable({ students }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-panel">
      <table className="w-full min-w-3xl text-left text-sm">
        <thead className="text-mute">
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-semibold">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line border-t border-line">
          {students.map((student) => (
            <tr key={student.id}>
              <td className="px-4 py-3 font-semibold">
                {student.fullName ?? 'No name'}
                {student.status === 'BLOCKED' && <span className="ml-2 font-normal text-stamp-text">Blocked</span>}
              </td>
              <td className="px-4 py-3">{student.highestQualifications.map(describeQualification).join(', ') || 'None completed'}</td>
              <td className="px-4 py-3">{labelOf(categories, student.category)}</td>
              <td className="px-4 py-3">{labelOf(genders, student.gender)}</td>
              <td className="px-4 py-3">{student.district}, {labelOf(stateOptions, student.stateCode)}</td>
              <td className="px-4 py-3">{student.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
