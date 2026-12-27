// Choices for the admin forms and filters. The values match the database.
export const categories = [
  { value: 'GEN', label: 'General' },
  { value: 'EWS', label: 'EWS' },
  { value: 'OBC_NCL', label: 'OBC (non-creamy layer)' },
  { value: 'OBC_CL', label: 'OBC (creamy layer)' },
  { value: 'SC', label: 'SC' },
  { value: 'ST', label: 'ST' },
]

export const genders = [
  { value: 'FEMALE', label: 'Female' },
  { value: 'MALE', label: 'Male' },
  { value: 'TRANSGENDER', label: 'Transgender' },
]

export const jobStatuses = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'CLOSED', label: 'Closed' },
]

export const relaxationGroups = [
  { value: 'OBC_NCL', label: 'OBC (NCL)' },
  { value: 'SC', label: 'SC' },
  { value: 'ST', label: 'ST' },
  { value: 'PWBD', label: 'PwBD' },
  { value: 'EX_SERVICEMAN', label: 'Ex-serviceman' },
]

export const labelOf = (options, value) => options.find((option) => option.value === value)?.label ?? value
