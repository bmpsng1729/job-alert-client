import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import EligibilityChecker from '../components/EligibilityChecker.jsx'
import OfferLetter from '../components/OfferLetter.jsx'
import { isEligible, samplePosts } from '../data/samplePosts.js'

const steps = [
  { title: 'Sign in with Google', text: 'No new password to remember' },
  { title: 'Fill your profile once', text: 'Qualification, date of birth, category and state' },
  { title: 'Get matching jobs', text: 'Links, dates and documents on email or WhatsApp' },
]

const container = 'mx-auto w-full max-w-6xl px-5'
// The letter paints at z-index 5 or 20 (see OfferLetter), so content it must not cover sits above that.
// data-letter-stop marks where the letter rests. Its value is the angle in degrees.
const stop = 'aspect-[300/384]'

function Envelope() {
  return (
    <div data-letter-origin className="absolute inset-x-0 bottom-0 aspect-[440/280]">
      <svg viewBox="0 0 440 280" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        <path d="M6 4 206-124q14-9 28 0L434 4z" fill="#cc9c55" />
        <rect width="440" height="280" rx="8" fill="#b58443" />
      </svg>
      <svg viewBox="0 0 440 280" className="absolute inset-0 z-10 size-full" aria-hidden="true">
        <path d="M0 8 190 150v130H8q-8 0-8-8zM440 8 250 150v130h182q8 0 8-8z" fill="#d9aa62" />
        <path d="M3 277 204 128q16-12 32 0l201 149q-2 3-5 3H8q-3 0-5-3z" fill="var(--color-manila)" stroke="#c4934b" />
      </svg>
    </div>
  )
}

function Letterbox() {
  return (
    <div className="relative mx-auto h-[440px] w-64">
      <div data-letter-stop="0" className={`${stop} absolute top-0 left-1/2 w-40 -translate-x-1/2`} />
      {/* The letter passes between the back of the box and the front plate */}
      <div className="absolute inset-x-0 top-[90px] bottom-0 rounded-t-[128px] bg-stamp-dark" />
      <div className="absolute inset-x-6 top-[208px] h-4 rounded-t-sm bg-[#0c1428]" />
      <div className="absolute inset-x-0 top-[218px] bottom-0 z-10 bg-stamp">
        <div className="mx-6 h-2 rounded-b-sm bg-stamp-dark" />
        <div className="mx-auto mt-12 w-32 white-paper rounded-md bg-white py-3 text-center text-ink">
          <p className="font-medium">Your letters</p>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-5 bg-[#0c1428]" />
      </div>
    </div>
  )
}

export default function Home() {
  const rootRef = useRef(null)
  const [level, setLevel] = useState(3)
  const [age, setAge] = useState(22)
  const match = samplePosts.findLast((post) => isEligible(post, level, age))

  return (
    <div ref={rootRef} className="relative isolate overflow-x-clip">
      <OfferLetter rootRef={rootRef} post={match?.name} />

      <section className="bg-sky">
        <div className={`${container} grid items-center gap-12 py-12 lg:min-h-[calc(100svh-61px)] lg:grid-cols-[1.15fr_0.85fr]`}>
          <div className="relative z-10">
            <h1 className="text-[2.75rem] leading-[1.02] font-medium tracking-[-0.02em] text-balance sm:text-6xl lg:text-7xl">
              Only the government jobs you can apply for
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-7 text-ink/80">
              Stop reading every notification. Tell us about yourself once and we match the age and
              qualification rules for you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary">Create your profile</Link>
              <a href="#how" className="btn-ghost">See how it works</a>
            </div>
          </div>
          <div className="relative mx-auto aspect-[440/550] w-full max-w-[280px] sm:max-w-[400px]">
            <div data-letter-stop="-5" className={`${stop} absolute top-0 left-[16%] w-[68%]`} />
            <Envelope />
          </div>
        </div>
      </section>

      <section className={`${container} grid items-center gap-12 py-16 lg:grid-cols-[1.5fr_1fr] lg:py-32`}>
        <div className="relative z-[25]">
          <EligibilityChecker level={level} age={age} onLevelChange={setLevel} onAgeChange={setAge} />
        </div>
        <div data-letter-stop="4" className={`${stop} mx-auto w-52 lg:w-[300px]`} />
      </section>

      <section id="how" className="scroll-mt-16 border-t border-line">
        <div className={`${container} grid gap-10 py-16 lg:grid-cols-[1fr_1.5fr] lg:py-32`}>
          <div>
            <h2 className="relative z-10 bg-paper text-4xl lg:bg-transparent font-medium sm:text-5xl">How it works</h2>
            <div data-letter-stop="-8" className={`${stop} mt-12 ml-6 hidden w-52 lg:block`} />
          </div>
          <ol className="relative z-10 divide-y divide-line self-center rounded-2xl border border-line bg-panel px-6 sm:px-8">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-6 py-8">
                <span className="w-8 shrink-0 text-5xl leading-none font-medium text-stamp-text tabular-nums">{index + 1}</span>
                <div>
                  <h3 className="text-2xl font-medium">{step.title}</h3>
                  <p className="mt-1 text-lg text-mute">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-navy text-white">
        <div className={`${container} grid items-end gap-12 pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:pt-24`}>
          <div className="relative z-10 bg-navy lg:self-center lg:bg-transparent lg:pb-24">
            <h2 className="max-w-xl text-4xl leading-[1.08] font-medium text-balance sm:text-5xl">
              The letter starts with a form sent on time
            </h2>
            <p className="mt-4 max-w-md text-lg leading-7 text-white/80">
              Set up your profile and we will send you the jobs you qualify for, with the last date to apply.
            </p>
            <Link to="/register" className="btn-light mt-8">Create your profile</Link>
          </div>
          <Letterbox />
        </div>
      </section>
    </div>
  )
}
