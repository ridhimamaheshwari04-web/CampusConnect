export default function TopicSearch({
  value,
  onChange,
  placeholder = 'Search...',
  onClear,
  className = '',
  count = null,
  style = {}
}){
  return (
    <div className={`topic-search-wrapper ${className}`} style={style}>
      <span className="topic-search-icon" aria-hidden="true">🔍</span>
      <input
        type="text"
        className="topic-search-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {count !== null && value.trim() && (
        <span className="topic-search-count">{count} found</span>
      )}
      {value && (
        <button
          type="button"
          className="topic-search-clear"
          onClick={() => {
            onChange('')
            if (onClear) onClear()
          }}
          title="Clear search"
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  )
}
