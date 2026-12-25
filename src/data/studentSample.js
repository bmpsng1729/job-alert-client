import { todayInIndia } from '../lib/studentJobs.js'

// Made-up data for the details page only, until GET /me/jobs/:id exists. Replace with API data later.
// Dates are relative to today, so the sample never goes stale.
const inDays = (days) => new Date(Date.parse(todayInIndia()) + days * 86400000).toISOString().slice(0, 10)

// The backend explains each match: the rule in the notification, and what this student has.
const checks = (qualification, minAge, maxAge) => [
  { label: 'Qualification', rule: qualification, yours: 'Graduation' },
  { label: 'Age', rule: `${minAge} to ${maxAge}, plus 3 years for OBC (non-creamy layer)`, yours: '22 years' },
  { label: 'Gender', rule: 'Open to all', yours: 'Female' },
  { label: 'State', rule: 'All India', yours: 'Jharkhand' },
]

const common = {
  official_url: 'https://example.com/',
  notification_pdf_url: 'https://example.com/',
  documents_required: ['Graduation certificate and marksheets', '10th certificate as proof of date of birth', 'OBC (non-creamy layer) certificate', 'Photo and signature'],
  how_to_apply: ['Read the official notification', 'Register on the official site and fill the form', 'Upload the documents and pay the fee, if there is one', 'Save the final confirmation page'],
  applied_at: null,
}

export const sampleStudentJobs = [
  {
    ...common, id: 1, organisation: 'Sample Staff Board', title: 'Support staff recruitment', advt_no: 'SAMPLE-01',
    apply_start: inDays(-28), apply_end: inDays(2), exam_date: inDays(75), fee: 100,
    eligible_posts: [
      { id: 11, post_name: 'Multi-tasking staff', vacancies: 120, salary_min: 18000, salary_max: 56900, pay_level: 'Level 1', checks: checks('10th pass', 18, 25) },
      { id: 12, post_name: 'Lower division clerk', vacancies: 45, salary_min: 19900, salary_max: 63200, pay_level: 'Level 2', checks: checks('12th pass', 18, 27) },
    ],
  },
  {
    ...common, id: 2, organisation: 'Sample Public Bank', title: 'Officer recruitment', advt_no: 'SAMPLE-02',
    apply_start: inDays(-10), apply_end: inDays(17), exam_date: inDays(60), fee: 850,
    eligible_posts: [{ id: 21, post_name: 'Probationary officer', vacancies: 60, salary_min: 48480, salary_max: null, pay_level: null, checks: checks('Graduation in any subject', 21, 30) }],
  },
  {
    ...common, id: 3, organisation: 'Sample Secretariat', title: 'Section officer recruitment', advt_no: 'SAMPLE-03',
    apply_start: inDays(-3), apply_end: inDays(29), exam_date: null, fee: 100,
    eligible_posts: [{ id: 31, post_name: 'Assistant section officer', vacancies: 25, salary_min: 44900, salary_max: 142400, pay_level: 'Level 7', checks: checks('Graduation in any subject', 20, 30) }],
  },
  {
    ...common, id: 4, organisation: 'Sample District Office', title: 'Contract staff recruitment', advt_no: 'SAMPLE-04',
    apply_start: inDays(-6), apply_end: inDays(12), exam_date: null, fee: null,
    eligible_posts: [{ id: 41, post_name: 'Data entry operator', vacancies: 8, salary_min: null, salary_max: null, pay_level: null, checks: checks('12th pass', 18, 35) }],
  },
  {
    ...common, id: 5, organisation: 'Sample Rail Division', title: 'Clerical recruitment', advt_no: 'SAMPLE-05',
    apply_start: inDays(-8), apply_end: inDays(22), exam_date: inDays(90), fee: 0, applied_at: inDays(-1),
    eligible_posts: [{ id: 51, post_name: 'Junior clerk', vacancies: 80, salary_min: 19900, salary_max: 63200, pay_level: 'Level 2', checks: checks('12th pass', 18, 30) }],
  },
  {
    ...common, id: 6, organisation: 'Sample State Board', title: 'Office assistant recruitment', advt_no: 'SAMPLE-06',
    apply_start: inDays(-36), apply_end: inDays(-6), exam_date: inDays(40), fee: 0,
    eligible_posts: [{ id: 61, post_name: 'Office assistant', vacancies: 15, salary_min: 21700, salary_max: 69100, pay_level: 'Level 3', checks: checks('12th pass', 18, 30) }],
  },
]
