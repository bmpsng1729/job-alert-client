// Made-up data so the admin panel can be used before the backend exists.
// Field names follow the data model in CLAUDE.md. Replace with API data later.
// Never put real student details here: this file ships in the public JavaScript.
const any = (level) => ({ level, discipline: null })

export const sampleJobs = [
  {
    id: 1, organisation: 'Sample Staff Board', title: 'Support staff recruitment', apply_end: '2027-02-15', status: 'PUBLISHED',
    posts: [
      { id: 11, post_name: 'Multi-tasking staff', vacancies: 120, min_age: 18, max_age: 25, qualifications: [any('10TH')] },
      { id: 12, post_name: 'Lower division clerk', vacancies: 45, min_age: 18, max_age: 27, qualifications: [any('12TH')] },
    ],
  },
  {
    id: 2, organisation: 'Sample Rail Division', title: 'Technical recruitment', apply_end: '2027-02-28', status: 'PUBLISHED',
    posts: [
      { id: 21, post_name: 'Technician', vacancies: 80, min_age: 18, max_age: 30, qualifications: [{ level: 'ITI', discipline: 'Electrician' }] },
      {
        id: 22, post_name: 'Junior engineer', vacancies: 30, min_age: 18, max_age: 33,
        qualifications: [{ level: 'DIPLOMA', discipline: 'Civil engineering' }, { level: 'UG', discipline: 'Civil engineering' }],
      },
    ],
  },
  {
    id: 3, organisation: 'Sample Public Bank', title: 'Officer recruitment', apply_end: '2027-03-10', status: 'PUBLISHED',
    posts: [{ id: 31, post_name: 'Probationary officer', vacancies: 60, min_age: 21, max_age: 30, qualifications: [any('UG')] }],
  },
  {
    id: 4, organisation: 'Sample State University', title: 'Teaching recruitment', apply_end: '2027-03-20', status: 'PUBLISHED',
    posts: [
      { id: 41, post_name: 'Guest lecturer', vacancies: 12, min_age: 21, max_age: 40, qualifications: [any('PG')] },
      { id: 42, post_name: 'Assistant professor', vacancies: 5, min_age: 25, max_age: 45, qualifications: [any('PHD')] },
    ],
  },
]

const done = (level, discipline = null) => ({ level, discipline, status: 'COMPLETED' })

export const sampleStudents = [
  { id: 1, full_name: 'Sample Student 1', email: 'student1@example.com', state: 'Jharkhand', qualifications: [done('10TH')] },
  {
    id: 2, full_name: 'Sample Student 2', email: 'student2@example.com', state: 'Bihar',
    qualifications: [done('12TH', 'Science'), { level: 'UG', discipline: 'Physics', status: 'PURSUING' }],
  },
  { id: 3, full_name: 'Sample Student 3', email: 'student3@example.com', state: 'Jharkhand', qualifications: [done('12TH', 'Arts'), done('ITI', 'Electrician')] },
  { id: 4, full_name: 'Sample Student 4', email: 'student4@example.com', state: 'Odisha', qualifications: [done('DIPLOMA', 'Civil engineering')] },
  { id: 5, full_name: 'Sample Student 5', email: 'student5@example.com', state: 'West Bengal', qualifications: [done('12TH', 'Commerce'), done('UG', 'Commerce')] },
  { id: 6, full_name: 'Sample Student 6', email: 'student6@example.com', state: 'Jharkhand', qualifications: [done('UG', 'Civil engineering')] },
  { id: 7, full_name: 'Sample Student 7', email: 'student7@example.com', state: 'Bihar', qualifications: [done('UG', 'History'), done('PG', 'History')] },
  { id: 8, full_name: 'Sample Student 8', email: 'student8@example.com', state: 'Odisha', qualifications: [done('PHD', 'Chemistry')] },
]
