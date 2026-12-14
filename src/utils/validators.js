/**
 * Shared validation helpers used across Person 1, Person 2, and Person 3 forms.
 * Keeps field validation rules consistent and easy to unit-test.
 */

export function validateRequiredText(value, label, minLength = 1) {
  const trimmed = (value || '').trim()
  if (!trimmed) return `${label} is required`
  if (trimmed.length < minLength) {
    return `${label} must be at least ${minLength} characters`
  }
  return ''
}

export function validateEmailOrRoll(value) {
  const trimmed = (value || '').trim()
  if (!trimmed) return 'Email or roll number is required'
  const isEmail = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(trimmed)
  const isRoll = /^[0-9]{2,4}[A-Za-z]{1,4}[0-9]{2,5}$/.test(trimmed)
  if (!isEmail && !isRoll) {
    return 'Enter a valid email (you@college.edu) or roll number (e.g. 2024CS042)'
  }
  return ''
}

export function validatePassword(value, minLength = 4) {
  if (!value) return 'Password is required'
  if (value.length < minLength) {
    return `Password must be at least ${minLength} characters`
  }
  return ''
}

export function validateFutureOrTodayDate(dateStr, label = 'Date') {
  if (!dateStr) return `${label} is required`
  const parsed = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return `Enter a valid ${label.toLowerCase()}`
  return ''
}

export function decodeHtmlEntities(text = '') {
  return String(text)
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}
