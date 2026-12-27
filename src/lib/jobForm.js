// Converts between the job form and the API's JSON. Form fields hold text, and '' means not filled in.
import { relaxationGroups } from './options.js'

let lastKey = 0

// `key` only helps React tell the rows apart. It is not sent to the API.
function newKey() {
  lastKey = lastKey + 1
  return lastKey
}

export const emptyNeed = () => ({ key: newKey(), level: '', discipline: '', minPercentage: '' })

export const emptyFee = () => ({ key: newKey(), category: 'ANY', gender: 'ANY', amount: '' })

export const emptyPost = () => ({
  key: newKey(),
  postName: '',
  vacancies: '',
  minAge: '',
  maxAge: '',
  ageAsOn: '',
  genderAllowed: 'ANY',
  stateCode: '',
  salaryMin: '',
  salaryMax: '',
  payLevel: '',
  qualifications: [emptyNeed()],
  // Extra years for each group, such as { SC: '5' }
  extraYears: {},
})

export const emptyJob = () => ({
  organisation: '',
  advtNo: '',
  title: '',
  applyStart: '',
  applyEnd: '',
  examDate: '',
  officialUrl: '',
  notificationPdfUrl: '',
  documentsRequired: '',
  howToApply: '',
  posts: [emptyPost()],
  fees: [],
})

// The profile form does not ask students for a subject, so nobody matches a qualification that needs one.
// Marks are not asked for either, but the backend does not check them for now, so they hide nothing.
// Returns the warning for the admin, or '' if there is nothing to warn about.
export function hiddenPostWarning(post) {
  let strictRows = 0
  for (const need of post.qualifications) {
    const needsSubject = need.discipline.trim() !== ''
    // const needsMarks = need.minPercentage !== ''
    // if (needsSubject || needsMarks) strictRows = strictRows + 1
    if (needsSubject) strictRows = strictRows + 1
  }
  if (strictRows === 0) return ''
  if (strictRows === post.qualifications.length) {
    return 'Students will not see this post yet, because we do not ask for a subject.'
  }
  return 'Students will see this post only through the qualifications without a subject, because we do not ask for one.'
}

// The API sends null for a field that is not filled in
const toText = (value) => (value === null ? '' : String(value))

function toPostForm(post) {
  const extraYears = {}
  for (const relaxation of post.ageRelaxations) {
    extraYears[relaxation.appliesTo] = String(relaxation.extraYears)
  }
  return {
    key: newKey(),
    postName: post.postName,
    vacancies: toText(post.vacancies),
    minAge: toText(post.minAge),
    maxAge: toText(post.maxAge),
    ageAsOn: toText(post.ageAsOn),
    genderAllowed: post.genderAllowed,
    stateCode: toText(post.stateCode),
    salaryMin: toText(post.salaryMin),
    salaryMax: toText(post.salaryMax),
    payLevel: toText(post.payLevel),
    qualifications: post.qualifications.map((need) => ({
      key: newKey(),
      level: need.level,
      discipline: toText(need.discipline),
      minPercentage: toText(need.minPercentage),
    })),
    extraYears,
  }
}

// Fills the form with a saved job
export function toJobForm(job) {
  return {
    organisation: job.organisation,
    advtNo: job.advtNo,
    title: job.title,
    applyStart: toText(job.applyStart),
    applyEnd: toText(job.applyEnd),
    examDate: toText(job.examDate),
    officialUrl: job.officialUrl,
    notificationPdfUrl: toText(job.notificationPdfUrl),
    documentsRequired: job.documentsRequired.join('\n'),
    howToApply: job.howToApply.join('\n'),
    posts: job.posts.map(toPostForm),
    fees: job.fees.map((fee) => ({ key: newKey(), category: fee.category, gender: fee.gender, amount: String(fee.amount) })),
  }
}

const textOrNull = (text) => (text.trim() === '' ? null : text.trim())
const numberOrNull = (text) => (text === '' ? null : Number(text))

// One item on each line. Empty lines are left out.
function toLines(text) {
  return text.split('\n').map((line) => line.trim()).filter((line) => line !== '')
}

function toPostRequest(post) {
  const ageRelaxations = []
  for (const group of relaxationGroups) {
    const years = post.extraYears[group.value] ?? ''
    // 0 extra years is the same as no relaxation
    if (years !== '' && Number(years) !== 0) {
      ageRelaxations.push({ appliesTo: group.value, extraYears: Number(years) })
    }
  }
  return {
    postName: post.postName,
    vacancies: numberOrNull(post.vacancies),
    minAge: numberOrNull(post.minAge),
    maxAge: numberOrNull(post.maxAge),
    ageAsOn: textOrNull(post.ageAsOn),
    genderAllowed: post.genderAllowed,
    stateCode: textOrNull(post.stateCode),
    salaryMin: numberOrNull(post.salaryMin),
    salaryMax: numberOrNull(post.salaryMax),
    payLevel: textOrNull(post.payLevel),
    qualifications: post.qualifications.map((need) => ({
      level: need.level,
      discipline: textOrNull(need.discipline),
      minPercentage: numberOrNull(need.minPercentage),
    })),
    ageRelaxations,
  }
}

// `status` is DRAFT, PUBLISHED or CLOSED
export function toJobRequest(form, status) {
  return {
    organisation: form.organisation,
    advtNo: form.advtNo,
    title: form.title,
    applyStart: textOrNull(form.applyStart),
    applyEnd: textOrNull(form.applyEnd),
    examDate: textOrNull(form.examDate),
    officialUrl: form.officialUrl.trim(),
    notificationPdfUrl: textOrNull(form.notificationPdfUrl),
    documentsRequired: toLines(form.documentsRequired),
    howToApply: toLines(form.howToApply),
    status,
    posts: form.posts.map(toPostRequest),
    fees: form.fees.map((fee) => ({ category: fee.category, gender: fee.gender, amount: Number(fee.amount) })),
  }
}
