import { Link } from 'react-router-dom'

export default function Register() {
  return (
    <section className="mx-auto max-w-xl py-14">
      <h1 className="text-4xl font-extrabold">Create your profile</h1>
      <p className="mt-3 text-mute">We use these details only to match you with jobs.</p>

      {/* TODO: connect Google OAuth and save the form to the backend */}
      <button type="button" disabled className="btn-ghost mt-8 w-full cursor-not-allowed opacity-60">
        Continue with Google (coming soon)
      </button>

      <form onSubmit={(e) => e.preventDefault()} className="mt-6 grid gap-5 rounded-3xl border border-line bg-panel p-6 sm:grid-cols-2">
        <label className="text-sm text-mute">
          Date of birth
          <input type="date" className="field" />
        </label>
        <label className="text-sm text-mute">
          Gender
          <select className="field" defaultValue="">
            <option value="" disabled>Select</option>
            <option>Female</option>
            <option>Male</option>
            <option>Transgender</option>
          </select>
        </label>
        <label className="text-sm text-mute">
          Category
          <select className="field" defaultValue="">
            <option value="" disabled>Select</option>
            <option>General</option>
            <option>EWS</option>
            <option>OBC (non-creamy layer)</option>
            <option>OBC (creamy layer)</option>
            <option>SC</option>
            <option>ST</option>
          </select>
        </label>
        <label className="text-sm text-mute">
          Highest qualification
          <select className="field" defaultValue="">
            <option value="" disabled>Select</option>
            {['10th', '12th', 'ITI', 'Diploma', 'Graduation', 'Post graduation', 'PhD'].map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
        <label className="text-sm text-mute">
          Home state
          <input type="text" className="field" placeholder="Jharkhand" />
        </label>
        <label className="text-sm text-mute">
          WhatsApp number
          <input type="tel" className="field" placeholder="10-digit mobile number" />
        </label>
        <fieldset className="space-y-3 text-sm sm:col-span-2">
          <legend className="sr-only">Consent</legend>
          {[
            'I am 18 or older and agree to my profile being used to match jobs.',
            'Send me job alerts by email.',
            'Send me job alerts on WhatsApp from Job Alert.',
          ].map((text) => (
            <label key={text} className="flex items-start gap-3">
              <input type="checkbox" className="mt-1 size-4 shrink-0 accent-saffron" />
              <span>{text}</span>
            </label>
          ))}
          <p className="text-mute">
            Read the <Link to="/privacy" className="text-saffron underline">privacy notice</Link> before you agree.
          </p>
        </fieldset>
        <button type="submit" disabled className="btn-primary cursor-not-allowed opacity-60 sm:col-span-2">
          Save profile (needs backend)
        </button>
      </form>
    </section>
  )
}
