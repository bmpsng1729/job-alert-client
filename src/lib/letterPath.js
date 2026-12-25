export const LETTER = { width: 300, height: 384 }

const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)

const mixPose = (a, b, t) => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
  scale: mix(a.scale, b.scale, t),
  rotate: mix(a.rotate, b.rotate, t),
  tilt: mix(a.tilt, b.tilt, t),
})

// Reads where the letter should rest, in coordinates relative to `root`.
export function measureStops(root) {
  const origin = root.getBoundingClientRect()
  const pageTop = origin.top + window.scrollY
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight
  const stops = [...root.querySelectorAll('[data-letter-stop]')]
    .filter((el) => el.offsetWidth > 0)
    .map((el, index) => {
      const box = el.getBoundingClientRect()
      const y = box.top - origin.top + box.height / 2
      return {
        x: box.left - origin.left + box.width / 2,
        y,
        scale: box.width / LETTER.width,
        rotate: Number(el.dataset.letterStop),
        tilt: 0,
        // The page scroll at which this stop is in the middle of the screen
        scroll: index === 0 ? 0 : clamp(pageTop + y - window.innerHeight / 2, 0, maxScroll - 8),
      }
    })
  const env = root.querySelector('[data-letter-origin]').getBoundingClientRect()
  const envelope = { x: env.left - origin.left + env.width / 2, top: env.top - origin.top, width: env.width, height: env.height }
  return { stops, envelope }
}

// The resting pose for a scroll position, with a swing while in transit.
export function travelPose(stops, scroll) {
  let i = 0
  while (i < stops.length - 2 && scroll > stops[i + 1].scroll) i++
  const from = stops[i]
  const to = stops[i + 1]
  const raw = clamp((scroll - from.scroll) / Math.max(1, to.scroll - from.scroll))
  const t = clamp((raw - 0.12) / 0.76)
  const pose = mixPose(from, to, smooth(t))
  // Cross sideways only in the middle of the trip, in the gap between sections
  pose.x = mix(from.x, to.x, smooth(clamp((t - 0.25) / 0.5)))
  const swing = Math.sin(Math.PI * t)
  pose.rotate += swing * (i % 2 ? -16 : 14)
  pose.tilt = swing * 32
  pose.scale *= 1 - swing * 0.15
  return { ...pose, leg: i, arrived: i === stops.length - 2 && raw >= 0.97 }
}

// Load animation: up out of the envelope, then down in front of it.
export function introPose(envelope, rest, p) {
  const inside = { x: envelope.x, y: envelope.top + envelope.height / 2, scale: (envelope.height * 0.9) / LETTER.height, rotate: 0, tilt: 0 }
  const peakScale = rest.scale * 0.8
  const above = { x: envelope.x, y: envelope.top - (LETTER.height * peakScale) / 2 - 8, scale: peakScale, rotate: 3, tilt: 14 }
  if (p < 0.6) return { ...mixPose(inside, above, smooth(p / 0.6)), front: false }
  return { ...mixPose(above, rest, smooth((p - 0.6) / 0.4)), front: true }
}
