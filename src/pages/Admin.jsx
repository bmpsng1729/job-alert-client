import QualificationBrowser from '../components/QualificationBrowser.jsx'

const fields = [
  { label: 'Organisation', type: 'text' },
  { label: 'Post name', type: 'text' },
  { label: 'Last date to apply', type: 'date' },
  { label: 'Official notification link', type: 'url' },
  { label: 'Minimum age', type: 'number' },
  { label: 'Maximum age', type: 'number' },
]

export default function Admin() {
  return (
    <section className="py-14">
      <h1 className="text-4xl font-semibold">Admin panel</h1>
      <p className="mt-3 text-mute">Add a job, check who is eligible, then send the alert.</p>

      <QualificationBrowser />

      <h2 className="mt-12 text-2xl font-semibold">Add a job</h2>
      {/* TODO: protect this route and connect it to the backend */}
      <form onSubmit={(e) => e.preventDefault()} className="mt-5 grid gap-5 rounded-2xl border border-line bg-panel p-6 md:grid-cols-2">
        {fields.map((field) => (
          <label key={field.label} className="text-sm text-mute">
            {field.label}
            <input type={field.type} className="field" />
          </label>
        ))}
        <div className="flex flex-wrap gap-3 md:col-span-2">
          <button type="submit" disabled className="btn-primary cursor-not-allowed opacity-60">Save job</button>
          <button type="button" disabled className="btn-ghost cursor-not-allowed opacity-60">Preview eligible students</button>
        </div>
        <p className="text-sm text-mute md:col-span-2">Buttons turn on once the backend is connected.</p>
      </form>
    </section>
  )
}
