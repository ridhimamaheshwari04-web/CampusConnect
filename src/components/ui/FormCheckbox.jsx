export default function FormCheckbox({
  label,
  name,
  checked,
  onChange,
  onBlur,
  error = '',
  touched = false,
  disabled = false,
  className = '',
  description = null,
  ...props
}){
  const hasError = Boolean(touched && error)

  return (
    <div className={`checkbox-group ${hasError ? 'has-error' : ''} ${className}`}>
      <label className="checkbox-label">
        <input
          id={name}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          className="custom-checkbox"
          {...props}
        />
        <span className="checkbox-text-wrap">
          <span className="checkbox-title">{label}</span>
          {description && <span className="checkbox-desc">{description}</span>}
        </span>
      </label>

      {hasError && (
        <p className="form-error-msg" role="alert">
          <span className="err-icon">⚠️</span> {error}
        </p>
      )}
    </div>
  )
}
