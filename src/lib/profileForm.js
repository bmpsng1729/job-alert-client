// Converts between the API's JSON and the form. Form fields hold text, and '' means not filled in.

let lastKey = 0

// `key` only helps React tell the rows apart. It is not sent to the API.
export function emptyQualification() {
  lastKey = lastKey + 1
  return { key: lastKey, level: '', status: 'COMPLETED', discipline: '', percentage: '', passingYear: '', institution: '' }
}

function toQualificationRow(saved) {
  return {
    ...emptyQualification(),
    level: saved.level,
    status: saved.status,
    discipline: saved.discipline ?? '',
    percentage: saved.percentage ?? '',
    passingYear: saved.passingYear ?? '',
    institution: saved.institution ?? '',
  }
}

// Before the first save, every field from the API is null and the list is empty.
export function toForm(profile) {
  let qualifications = profile.qualifications.map(toQualificationRow)
  if (qualifications.length === 0) qualifications = [emptyQualification()]

  return {
    dob: profile.dob ?? '',
    gender: profile.gender ?? '',
    category: profile.category ?? '',
    stateCode: profile.stateCode ?? '',
    district: profile.district ?? '',
    pwbd: profile.pwbd ?? false,
    exServiceman: profile.exServiceman ?? false,
    qualifications,
  }
}

const numberOrNull = (text) => (text === '' ? null : Number(text))

export function toProfileRequest(form) {
  return {
    ...form,
    qualifications: form.qualifications.map((row) => ({
      level: row.level,
      status: row.status,
      discipline: row.discipline,
      percentage: numberOrNull(row.percentage),
      passingYear: numberOrNull(row.passingYear),
      institution: row.institution,
    })),
  }
}

// A box is ticked only if the student agreed to this version of the privacy notice.
export function toChoices(consents, noticeVersion) {
  const agreed = (consent) => consent.granted && consent.noticeVersion === noticeVersion
  return {
    profile: agreed(consents.profile),
    emailAlerts: agreed(consents.emailAlerts),
    whatsappAlerts: agreed(consents.whatsappAlerts),
  }
}
