// Values match the `level` column in the planned database.
export const qualifications = [
  { value: '10TH', label: '10th' },
  { value: '12TH', label: '12th' },
  { value: 'ITI', label: 'ITI' },
  { value: 'DIPLOMA', label: 'Diploma' },
  { value: 'UG', label: 'Graduation' },
  { value: 'PG', label: 'Post graduation' },
  { value: 'PHD', label: 'PhD' },
]

// Lower levels that each level includes. This is not a straight ladder:
// ITI and Diploma can follow 10th, so they do not prove a 12th pass.
const includes = {
  '10TH': [],
  '12TH': ['10TH'],
  ITI: ['10TH'],
  DIPLOMA: ['10TH'],
  UG: ['12TH', '10TH'],
  PG: ['UG', '12TH', '10TH'],
  PHD: ['PG', 'UG', '12TH', '10TH'],
}

export const qualificationLabel = (level) => qualifications.find((q) => q.value === level)?.label ?? level

// Published jobs with only the posts this level can apply for. '' means all levels.
export function jobsForLevel(jobs, level) {
  return jobs
    .filter((job) => job.status === 'PUBLISHED')
    .map((job) => ({
      ...job,
      posts: job.posts.filter(
        (post) => !level || post.qualifications.some((q) => q.level === level || includes[level].includes(q.level)),
      ),
    }))
    .filter((job) => job.posts.length > 0)
}

// Completed qualifications, leaving out those a higher one already includes.
export function highestQualifications(student) {
  const completed = student.qualifications.filter((q) => q.status === 'COMPLETED')
  return completed.filter((q) => !completed.some((other) => includes[other.level].includes(q.level)))
}

// Students whose highest completed qualification is this level. '' means all students.
export function studentsForLevel(students, level) {
  return students.filter((student) => !level || highestQualifications(student).some((q) => q.level === level))
}
