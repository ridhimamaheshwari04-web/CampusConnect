export default function PageLoader() {
  return (
    <section aria-busy="true" aria-label="Loading page">
      <div className="skeleton-card">
        <div className="skeleton-line title" />
        <div className="skeleton-line text" />
        <div className="skeleton-line text short" />
        <div className="skeleton-line btn" />
      </div>
    </section>
  )
}
