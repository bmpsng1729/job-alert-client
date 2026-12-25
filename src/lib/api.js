// Calls the backend. The JWT lives in an httpOnly cookie set by the backend,
// so the browser sends it automatically and our JavaScript never reads it.
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '')

// The backend's own message, or a plain one when it could not be reached.
export function errorText(error) {
  return error.status ? error.message : 'Could not reach the server. Please try again.'
}

export async function api(path, { body, ...options } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    ...options,
    headers: body ? { 'Content-Type': 'application/json', ...options.headers } : options.headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    const error = new Error(data?.error || `Request failed (${res.status})`)
    error.status = res.status
    throw error
  }
  return data
}
