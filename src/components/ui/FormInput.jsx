import React from 'react'

const FormInput = React.forwardRef(function FormInput(
  {
    label,
    name,
    type = 'text',
    value,
    onChange,
    onBlur,
    placeholder = '',
    error = '',
    touched = false,
    hint = '',
    required = false,
    icon = null,
    disabled = false,
    className = '',
    ...props
  },
  ref
) {
  const hasError = Boolean(touched && error)

  return (
    <div className={`form-group ${hasError ? 'has-error' : ''} ${className}`}>
      {label && (
        <label htmlFor={name} className="form-label">
          {label}
          {required && <span className="req-star">*</span>}
        </label>
      )}

      <div className="input-wrap">
        {icon && <span className="input-icon">{icon}</span>}
        <input
          ref={ref}
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          className={`form-control ${icon ? 'with-icon' : ''} ${hasError ? 'is-invalid' : ''}`}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${name}-error` : hint ? `${name}-hint` : undefined}
          {...props}
        />
      </div>

      {hasError ? (
        <p id={`${name}-error`} className="form-error-msg" role="alert">
          <span className="err-icon">⚠️</span> {error}
        </p>
      ) : hint ? (
        <p id={`${name}-hint`} className="form-hint-msg">
          {hint}
        </p>
      ) : null}
    </div>
  )
})

export default FormInput
