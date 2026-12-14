import { useState, useRef, useEffect } from 'react'

export default function Dropdown({
  label,
  options = [],
  value,
  onChange,
  placeholder = 'Select option',
  className = '',
  style = {}
}){
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Normalize options to { value, label, icon }
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === 'object' && opt !== null) {
      return {
        value: opt.value,
        label: opt.label ?? opt.value,
        icon: opt.icon ?? null
      }
    }
    return { value: opt, label: opt, icon: null }
  })

  const selectedOption = normalizedOptions.find((opt) => opt.value === value)

  return (
    <div className={`custom-dropdown-container ${className}`} ref={dropdownRef} style={style}>
      {label && <label className="form-label">{label}</label>}
      <button
        type="button"
        className={`dropdown-trigger ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="dropdown-trigger-content">
          {selectedOption?.icon && (
            <span className="dropdown-trigger-icon">{selectedOption.icon}</span>
          )}
          <span className={selectedOption ? 'dropdown-val' : 'dropdown-placeholder'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <span className="dropdown-caret" aria-hidden="true">
          <svg
            className="dropdown-chevron"
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>

      {isOpen && (
        <ul className="dropdown-menu" role="listbox">
          {normalizedOptions.map((opt) => (
            <li
              key={opt.value}
              className={`dropdown-item ${opt.value === value ? 'selected' : ''}`}
              onClick={() => {
                onChange(opt.value)
                setIsOpen(false)
              }}
              role="option"
              aria-selected={opt.value === value}
            >
              <div className="dropdown-item-left">
                {opt.icon && <span className="dropdown-item-icon">{opt.icon}</span>}
                <span>{opt.label}</span>
              </div>
              {opt.value === value && <span className="dropdown-check">✓</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
