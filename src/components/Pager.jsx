// Previous and Next buttons. `page` starts at 0, like the API.
export default function Pager({ page, totalPages, onGoToPage }) {
  // The list got shorter while the admin was on its last page
  if (totalPages > 0 && page >= totalPages) {
    return <button type="button" onClick={() => onGoToPage(0)} className="btn-ghost btn-small mt-6">Go to the first page</button>
  }
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4">
      <button type="button" disabled={page === 0} onClick={() => onGoToPage(page - 1)} className="btn-ghost btn-small disabled:cursor-not-allowed disabled:opacity-50">
        Previous
      </button>
      <p className="text-mute tabular-nums">Page {page + 1} of {totalPages}</p>
      <button type="button" disabled={page + 1 >= totalPages} onClick={() => onGoToPage(page + 1)} className="btn-ghost btn-small disabled:cursor-not-allowed disabled:opacity-50">
        Next
      </button>
    </nav>
  )
}
