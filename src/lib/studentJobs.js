const DAY = 24 * 60 * 60 * 1000

// Today's date in India as yyyy-mm-dd, whatever the device's time zone is.
export const todayInIndia = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())

// Whole days until a yyyy-mm-dd date. 0 means today, negative means it has passed.
export const daysUntil = (date, today) => Math.round((Date.parse(date) - Date.parse(today)) / DAY)

// To do and missed are worked out from the last date. Only "applied" is stored.
export function jobView(job, today) {
  if (job.applied_at) return 'applied'
  return daysUntil(job.apply_end, today) < 0 ? 'missed' : 'todo'
}

export const formatDate = (date, options = { dateStyle: 'long' }) =>
  new Date(date).toLocaleDateString('en-IN', { timeZone: 'UTC', ...options })

export const formatRupees = (amount) => `₹${amount.toLocaleString('en-IN')}`

export function deadlineText(days) {
  if (days < 0) return 'Closed'
  if (days === 0) return 'Last day today'
  return days === 1 ? '1 day left' : `${days} days left`
}

export const isUrgent = (view, days) => view === 'todo' && days <= 3
