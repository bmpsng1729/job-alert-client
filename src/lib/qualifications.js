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

export const qualificationLabel = (level) => qualifications.find((q) => q.value === level)?.label ?? level

// Such as "Diploma (Civil engineering)". The marks are shown only for a post that asks for a minimum.
export function describeQualification(qualification) {
  let text = qualificationLabel(qualification.level)
  if (qualification.discipline) text += ` (${qualification.discipline})`
  if (qualification.minPercentage) text += `, at least ${qualification.minPercentage}%`
  return text
}
