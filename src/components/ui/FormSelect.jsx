export default function FormSelect({
  label,
  name,
  value,
  onChange,
  onBlur,
  options = [],
  placeholder = 'Select an option...',
  error = '',
  touched = false,
  hint = '',
  required = false,
  disabled = false,
  className = '',
  ...props
}){
  const hasError = Boolean(touched && error)

  return (
    <div className={`form-group ${hasError ? 'has-error' : ''} ${className}`}>
      {label && (
        <label htmlFor={name} className="form-label">
          {label}
          {required && <span className="req-star">*</span>}
        </label>
      )}

      <div className="select-wrap">
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          className={`form-control select-control ${hasError ? 'is-invalid' : ''}`}
          aria-invalid={hasError}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => {
            const val = typeof opt === 'object' ? opt.value : opt
            const lbl = typeof opt === 'object' ? opt.label : opt
            return (
              <option key={val} value={val}>
                {lbl}
              </option>
            )
          })}
        </select>
        <span className="select-arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </div>

      {hasError ? (
        <p className="form-error-msg" role="alert">
          <span className="err-icon">⚠️</span> {error}
        </p>
      ) : hint ? (
        <p className="form-hint-msg">{hint}</p>
      ) : null}
    </div>
  )
}
