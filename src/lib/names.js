// "Asha Kumari Singh" gives "AS": the first letters of the first and last names.
// Without a name, the first letter of the email is used.
export function initialsOf(user) {
  const words = (user.fullName ?? '').trim().split(/\s+/)
  // Array.from keeps letters outside English whole
  const first = Array.from(words[0])[0] ?? user.email[0]
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : ''
  return (first + last).toUpperCase()
}

// Used to greet the student. Empty when Google sent no name.
export function firstNameOf(user) {
  return (user.fullName ?? '').trim().split(/\s+/)[0]
}
