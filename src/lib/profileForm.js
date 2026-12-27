// Converts between the API's JSON and the form. Form fields hold text, and '' means not filled in.

// The form keeps only the levels, such as ['10TH', 'UG'].
function toLevels(savedQualifications) {
  const levels = []
  for (const saved of savedQualifications) {
    // A tick means completed. Older profiles can hold unfinished ones, or the same level twice.
    if (saved.status === 'COMPLETED' && !levels.includes(saved.level)) levels.push(saved.level)
  }
  return levels
}

// Before the first save, every field from the API is null and the list is empty.
export function toForm(profile) {
  return {
    dob: profile.dob ?? '',
    gender: profile.gender ?? '',
    category: profile.category ?? '',
    stateCode: profile.stateCode ?? '',
    district: profile.district ?? '',
    pwbd: profile.pwbd ?? false,
    exServiceman: profile.exServiceman ?? false,
    qualifications: toLevels(profile.qualifications),
  }
}

export function toProfileRequest(form) {
  return {
    ...form,
    qualifications: form.qualifications.map((level) => ({ level, status: 'COMPLETED' })),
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
