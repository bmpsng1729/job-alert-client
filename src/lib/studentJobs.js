const DAY = 24 * 60 * 60 * 1000

// Today's date in India as yyyy-mm-dd, whatever the device's time zone is.
export const todayInIndia = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())

// Whole days until a yyyy-mm-dd date. 0 means today, negative means it has passed.
export const daysUntil = (date, today) => Math.round((Date.parse(date) - Date.parse(today)) / DAY)

export const formatDate = (date, options = { dateStyle: 'long' }) =>
  new Date(date).toLocaleDateString('en-IN', { timeZone: 'UTC', ...options })

export const formatRupees = (amount) => `₹${amount.toLocaleString('en-IN')}`

export function deadlineText(days) {
  if (days < 0) return 'Closed'
  if (days === 0) return 'Last day today'
  return days === 1 ? '1 day left' : `${days} days left`
}

// True while the first date to apply is still to come.
export const opensLater = (job, today) => job.applyStart !== null && daysUntil(job.applyStart, today) > 0

export const isUrgent = (view, days) => view === 'todo' && days <= 3
