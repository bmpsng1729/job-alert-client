import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api.js'
import { introPose, LETTER, measureStops, travelPose } from '../lib/letterPath.js'

const INTRO_MS = 1800
const POST_MS = 600
// Shown until the backend answers, and when it cannot be reached. The backend's text is in its settings.
const defaultLetter = {
  message: 'Keep going. One form filled on time can change your whole life.',
  shayari: ['Raat ki padhai rang zaroor layegi,', 'Ek din teri bhi chitthi aayegi.'],
}
const smoothing = (dt) => 1 - Math.exp(-dt / 110)

// One sample letter that rests on each [data-letter-stop] inside `rootRef` as the page scrolls.
// The last stop is the letterbox, where it drops through the slot.
export default function OfferLetter({ rootRef }) {
  const letterRef = useRef(null)
  const [text, setText] = useState(defaultLetter)

  useEffect(() => {
    api('/letter')
      .then((data) => setText(data))
      .catch(() => {}) // The default letter stays
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const letter = letterRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let layout = measureStops(root)
    let frame = 0
    let last = 0
    let intro = window.scrollY > 40 ? 1 : 0
    let posted = 0
    let current = null

    const paint = (pose, zIndex) => {
      letter.style.transform =
        `translate3d(${pose.x - LETTER.width / 2}px, ${pose.y - LETTER.height / 2}px, 0) ` +
        `perspective(900px) rotate(${pose.rotate}deg) rotateX(${pose.tilt}deg) scale(${pose.scale})`
      letter.style.zIndex = zIndex
      letter.style.visibility = 'visible'
    }

    const step = (now) => {
      frame = 0
      const { stops, envelope } = layout
      if (reduced.matches) {
        current = null
        paint(stops[0], 20)
        return
      }
      const dt = last ? Math.min(now - last, 50) : 16
      last = now

      const target = travelPose(stops, window.scrollY)
      if (intro < 1) {
        // Scrolling away early finishes the load animation
        intro = window.scrollY > 40 ? 1 : Math.min(1, intro + dt / INTRO_MS)
        current = introPose(envelope, stops[0], intro)
        // Content sits at z-index 10, so 5 is behind it and 20 in front
        paint(current, current.front ? 20 : 5)
        requestFrame()
        return
      }

      const goal = target.arrived ? 1 : 0
      posted += Math.sign(goal - posted) * Math.min(Math.abs(goal - posted), dt / POST_MS)
      const k = current ? smoothing(dt) : 1
      const next = {}
      let moving = posted !== goal
      for (const key of ['x', 'y', 'scale', 'rotate', 'tilt']) {
        const from = current?.[key] ?? target[key]
        next[key] = from + (target[key] - from) * k
        if (Math.abs(target[key] - next[key]) > (key === 'scale' ? 0.001 : 0.1)) moving = true
      }
      current = next
      const drop = posted * posted * (3 - 2 * posted) * LETTER.height * next.scale * 0.45
      paint({ ...next, y: next.y + drop }, target.leg === 0 ? 20 : 5)
      if (moving) requestFrame()
      else last = 0
    }

    function requestFrame() {
      if (!frame) frame = requestAnimationFrame(step)
    }
    const remeasure = () => {
      layout = measureStops(root)
      requestFrame()
    }

    const observer = new ResizeObserver(remeasure)
    observer.observe(root)
    window.addEventListener('resize', remeasure)
    window.addEventListener('scroll', requestFrame, { passive: true })
    reduced.addEventListener('change', requestFrame)
    requestFrame()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', remeasure)
      window.removeEventListener('scroll', requestFrame)
      reduced.removeEventListener('change', requestFrame)
    }
  }, [rootRef])

  return (
    <div
      ref={letterRef}
      aria-hidden="true"
      style={{ width: LETTER.width, height: LETTER.height, visibility: 'hidden' }}
      className="white-paper pointer-events-none absolute top-0 left-0 rounded-xs bg-white p-7 font-typed text-[13px] leading-5 text-ink shadow-[0_1px_2px_rgba(20,33,61,0.16),0_16px_32px_rgba(20,33,61,0.16)] will-change-transform"
    >
      {/* Two creases where the sheet was folded */}
      <div className="absolute inset-x-0 top-1/3 h-3 border-t border-ink/10 bg-ink/[0.025]" />
      <div className="absolute inset-x-0 top-2/3 h-3 border-t border-ink/10 bg-ink/[0.025]" />
      <div className="relative flex h-full flex-col">
        <p className="flex justify-between text-mute">
          <span>Ref. 0001</span>
          <span>Sample</span>
        </p>
        <p className="mt-5 text-lg leading-6 font-bold">Your offer letter</p>
        <p className="mt-4">To: You</p>
        <p className="mt-2 line-clamp-3">{text.message}</p>
        <div className="mt-3 line-clamp-4 font-bold">
          {text.shayari.map((line) => <p key={line}>{line}</p>)}
        </div>
        <svg viewBox="0 0 120 32" className="mt-auto w-28 text-ink" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M4 22c8-18 14-20 13-9s-8 15-6 6 14-12 16-6-4 9 2 6 8-12 12-9-3 10 3 8 9-9 14-8 2 7 9 5 20-8 46-9" />
        </svg>
        <svg viewBox="0 0 100 100" className="absolute -right-2 -bottom-2 w-24 -rotate-12 text-stamp-text" fill="none" stroke="currentColor">
          <circle cx="50" cy="50" r="46" strokeWidth="3" />
          <circle cx="50" cy="50" r="31" strokeWidth="1.5" />
          <path id="stamp-ring" d="M50 50m-35 0a35 35 0 1 1 70 0a35 35 0 1 1 -70 0" stroke="none" />
          <text fill="currentColor" stroke="none" fontSize="10.5" fontWeight="700">
            <textPath href="#stamp-ring" textLength="212">Sample letter · Job Alert · </textPath>
          </text>
          <path d="M36 51l10 10 19-22" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  )
}
