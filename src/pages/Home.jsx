import { Link } from 'react-router-dom'
import EligibilityChecker from '../components/EligibilityChecker.jsx'

const steps = [
  { title: 'Sign in with Google', text: 'No new password to remember.' },
  { title: 'Fill your profile once', text: 'Qualification, date of birth, category and state.' },
  { title: 'Get matching jobs', text: 'Links, dates and documents on email or WhatsApp.' },
]

export default function Home() {
  return (
    <>
      <section className="relative grid items-center gap-12 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
        <div className="pointer-events-none absolute -left-40 -top-20 size-[32rem] rounded-full bg-violet-600/20 blur-3xl" />
        <div className="relative">
          <h1 className="text-5xl leading-[1.05] font-extrabold text-balance sm:text-6xl">
            Only the government jobs you can apply for.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-mute">
            Stop reading every notification. Tell us about yourself once and we match the age and
            qualification rules for you.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="btn-primary">Create your profile</Link>
            <a href="#how" className="btn-ghost">See how it works</a>
          </div>
        </div>
        <div className="relative">
          <EligibilityChecker />
        </div>
      </section>

      <section id="how" className="scroll-mt-24 pt-10">
        <h2 className="text-3xl font-extrabold sm:text-4xl">How it works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-3xl border border-line bg-panel p-6">
              <span className="font-display text-4xl font-extrabold text-saffron">{index + 1}</span>
              <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-mute">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
