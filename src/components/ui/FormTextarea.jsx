export default function FormTextarea({
  label,
  name,
  value,
  onChange,
  onBlur,
  placeholder = '',
  rows = 4,
  maxLength = null,
  error = '',
  touched = false,
  hint = '',
  required = false,
  disabled = false,
  className = '',
  ...props
}){
  const hasError = Boolean(touched && error)
  const charLength = (value || '').length

  return (
    <div className={`form-group ${hasError ? 'has-error' : ''} ${className}`}>
      <div className="label-with-counter">
        {label && (
          <label htmlFor={name} className="form-label">
            {label}
            {required && <span className="req-star">*</span>}
          </label>
        )}
        {maxLength && (
          <span className="char-counter">
            {charLength}/{maxLength}
          </span>
        )}
      </div>

      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        disabled={disabled}
        className={`form-control textarea-control ${hasError ? 'is-invalid' : ''}`}
        aria-invalid={hasError}
        {...props}
      />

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
