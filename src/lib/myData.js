// Turns the answer of GET /me/data into rows of text for the My data page.
import { categories, genders, labelOf } from './options.js'
import { qualificationLabel } from './qualifications.js'
import { states } from './states.js'

const purposes = { PROFILE: 'Profile matching', EMAIL_ALERTS: 'Email alerts', WHATSAPP_ALERTS: 'WhatsApp alerts' }

function timeText(time) {
  return new Date(time).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
}

function yesOrNo(value) {
  return value ? 'Yes' : 'No'
}

function stateName(code) {
  for (const state of states) {
    if (state.code === code) return state.name
  }
  return code
}

function qualificationLine(qualification) {
  const parts = [qualificationLabel(qualification.level)]
  if (qualification.status === 'PURSUING') parts.push('not completed')
  if (qualification.discipline) parts.push(qualification.discipline)
  if (qualification.institution) parts.push(qualification.institution)
  if (qualification.passingYear) parts.push(String(qualification.passingYear))
  if (qualification.percentage !== null) parts.push(`${qualification.percentage}%`)
  return parts.join(', ')
}

function consentLine(consent) {
  let line = `${purposes[consent.purpose]}, notice ${consent.noticeVersion}, given ${timeText(consent.grantedAt)}`
  if (consent.withdrawnAt) line = `${line}, withdrawn ${timeText(consent.withdrawnAt)}`
  return line
}

function appliedLine(job) {
  return `${job.title}, ${job.organisation} (${job.advtNo}), marked ${timeText(job.appliedAt)}`
}

// Each row is { label, value }. A value can have more than one line.
export function dataRows(data) {
  const rows = [
    { label: 'Name', value: data.fullName ?? 'None' },
    { label: 'Email', value: data.email },
    { label: 'Google account ID', value: data.googleAccountId },
    { label: 'Google photo address', value: data.photoUrl ?? 'None' },
    { label: 'Account created', value: timeText(data.accountCreatedAt) },
  ]
  if (data.profile) {
    const profile = data.profile
    rows.push({ label: 'Date of birth', value: profile.dob })
    rows.push({ label: 'Gender', value: labelOf(genders, profile.gender) })
    rows.push({ label: 'Category', value: labelOf(categories, profile.category) })
    rows.push({ label: 'Home state', value: stateName(profile.stateCode) })
    rows.push({ label: 'District', value: profile.district })
    rows.push({ label: 'PwBD', value: yesOrNo(profile.pwbd) })
    rows.push({ label: 'Ex-serviceman', value: yesOrNo(profile.exServiceman) })
    rows.push({ label: 'Qualifications', value: profile.qualifications.map(qualificationLine).join('\n') })
    rows.push({ label: 'Profile last changed', value: timeText(profile.updatedAt) })
  } else {
    rows.push({ label: 'Profile', value: 'None' })
  }
  rows.push({ label: 'Consents', value: data.consents.map(consentLine).join('\n') || 'None' })
  rows.push({ label: 'Jobs marked as applied', value: data.appliedJobs.map(appliedLine).join('\n') || 'None' })
  return rows
}
