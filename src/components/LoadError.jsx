// Shown when the API call for a page fails. `text` says what could not be loaded.
export default function LoadError({ error, text, onTryAgain }) {
  // The session ended after this page was opened
  if (error.status === 401) {
    return (
      <div role="alert" className="rounded-2xl border border-line bg-panel p-8">
        <p>Your session has ended. Please sign in again.</p>
        {/* A full page load, so the app also forgets the old session */}
        <a href="/register" className="btn-primary mt-4">Sign in</a>
      </div>
    )
  }
  return (
    <div role="alert" className="rounded-2xl border border-line bg-panel p-8">
      <p>{error.status ? text : 'Could not reach the server. Check your connection.'}</p>
      <button type="button" onClick={onTryAgain} className="btn-ghost mt-4">Try again</button>
    </div>
  )
}
