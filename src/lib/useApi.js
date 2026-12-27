import { useEffect, useState } from 'react'
import { api } from './api.js'

// Loads `path` from the backend, and loads again when it changes.
// Returns { data, error, tryAgain }. Both data and error are empty while loading.
export function useApi(path) {
  // The last answer: { path, data } or { path, error }
  const [answer, setAnswer] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    // Set when the path changes before the answer arrives
    let ignore = false

    async function load() {
      try {
        const data = await api(path)
        if (!ignore) setAnswer({ path, data })
      } catch (error) {
        if (!ignore) setAnswer({ path, error })
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [path, attempt])

  function tryAgain() {
    setAnswer(null)
    setAttempt(attempt + 1)
  }

  // An answer for another path is out of date
  const current = answer?.path === path ? answer : null
  return { data: current?.data, error: current?.error, tryAgain }
}

// Builds a path such as /admin/jobs?level=UG&page=0. Empty values are left out.
export function pathWithParams(path, values) {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(values)) {
    if (value !== '') params.set(name, value)
  }
  return `${path}?${params}`
}
