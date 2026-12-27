import { qualificationLabel } from './qualifications.js'
import { states } from './states.js'
import { formatDate } from './studentJobs.js'

// Turns the `checks` of an eligible post (GET /me/jobs/:id) into rows of text: the rule, and the student's value.

const genderNames = { MALE: 'Male', FEMALE: 'Female', TRANSGENDER: 'Transgender' }

const relaxationNames = {
  OBC_NCL: 'OBC (non-creamy layer)',
  SC: 'SC',
  ST: 'ST',
  PWBD: 'persons with disability',
  EX_SERVICEMAN: 'ex-servicemen',
}

function stateName(code) {
  const state = states.find((item) => item.code === code)
  return state ? state.name : code
}

function qualificationText(level, discipline) {
  const label = qualificationLabel(level)
  return discipline ? `${label} in ${discipline}` : label
}

function qualificationRow(checks) {
  let rule = qualificationText(checks.neededLevel, checks.neededDiscipline)
  let yours = qualificationText(checks.yourLevel, checks.yourDiscipline)
  // We do not check marks for now, so the student must compare them with the minimum
  if (checks.neededPercentage !== null) {
    rule = `${rule}, at least ${checks.neededPercentage}%`
    // yours = `${yours}, ${checks.yourPercentage}%`
    yours = `${yours} (check your marks)`
  }
  return { label: 'Qualification', rule, yours }
}

function ageRow(checks) {
  const { minAge, maxAge, ageAsOn, extraYears, relaxationGroup, yourAge } = checks
  if (minAge === null && maxAge === null) {
    return { label: 'Age', rule: 'No age limit', yours: null }
  }

  let rule = `${minAge} to ${maxAge} years`
  if (maxAge === null) rule = `${minAge} years or older`
  if (minAge === null) rule = `Up to ${maxAge} years`
  rule = `${rule} on ${formatDate(ageAsOn)}`

  // Extra years only raise the maximum age
  if (maxAge !== null && extraYears !== null) {
    rule = `${rule}, plus ${extraYears} years for ${relaxationNames[relaxationGroup]}`
  }
  return { label: 'Age', rule, yours: `${yourAge} years on that date` }
}

function genderRow(checks) {
  const rule = checks.genderAllowed === 'ANY' ? 'Open to all' : genderNames[checks.genderAllowed]
  return { label: 'Gender', rule, yours: genderNames[checks.yourGender] }
}

function stateRow(checks) {
  const rule = checks.stateCode === null ? 'All India' : stateName(checks.stateCode)
  return { label: 'State', rule, yours: stateName(checks.yourStateCode) }
}

export function checkRows(checks) {
  return [qualificationRow(checks), ageRow(checks), genderRow(checks), stateRow(checks)]
}
