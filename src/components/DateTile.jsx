import { formatDate } from '../lib/studentJobs.js'

export default function DateTile({ date, urgent }) {
  // The row says "Last date not stated" in words, so this empty tile is only for looks
  if (!date) {
    return (
      <p aria-hidden="true" className="w-16 shrink-0 self-start overflow-hidden rounded-lg border border-line text-center">
        <span className="block bg-sky py-0.5 text-sm font-medium">Date</span>
        <span className="block py-1 text-2xl font-medium">?</span>
      </p>
    )
  }

  return (
    <p className={`w-16 shrink-0 self-start overflow-hidden rounded-lg border text-center ${urgent ? 'border-stamp' : 'border-line'}`}>
      <span className="sr-only">Last date to apply: {formatDate(date)}</span>
      <span aria-hidden="true" className={`block py-0.5 text-sm font-medium ${urgent ? 'bg-stamp text-white' : 'bg-sky'}`}>
        {formatDate(date, { month: 'short' })}
      </span>
      <span aria-hidden="true" className="block py-1 text-2xl font-medium tabular-nums">
        {formatDate(date, { day: 'numeric' })}
      </span>
    </p>
  )
}
