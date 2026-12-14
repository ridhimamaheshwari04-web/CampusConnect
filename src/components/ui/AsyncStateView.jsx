/**
 * Reusable async workflow presenter handling loading, error, empty, and success states cleanly.
 */
export default function AsyncStateView({
  status = 'idle', // 'idle' | 'loading' | 'success' | 'error'
  error = '',
  isEmpty = false,
  emptyMessage = 'No records found.',
  idleMessage = 'Search or fetch to load live data.',
  loadingLines = 3,
  onRetry = null,
  children,
}) {
  if (status === 'loading') {
    return (
      <div className="skeleton-card" role="status" aria-busy="true" aria-label="Loading live data">
        <div className="skeleton-line title" />
        {Array.from({ length: loadingLines }).map((_, i) => (
          <div key={i} className={`skeleton-line text ${i === loadingLines - 1 ? 'short' : ''}`} />
        ))}
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="card async-error-card" role="alert">
        <div className="error-icon" aria-hidden="true">⚠️</div>
        <h3>Unable to load live data</h3>
        <p>{error || 'Something went wrong while contacting the API.'}</p>
        {onRetry && (
          <button type="button" className="btn small" style={{ marginTop: 12 }} onClick={onRetry}>
            Retry Request
          </button>
        )}
      </div>
    )
  }

  if (status === 'idle') {
    return <p className="empty">{idleMessage}</p>
  }

  if (isEmpty) {
    return <p className="empty">{emptyMessage}</p>
  }

  return children
}
