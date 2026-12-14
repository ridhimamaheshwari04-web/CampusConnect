import {
  validateRequiredText,
  validateEmailOrRoll,
  validatePassword,
  validateFutureOrTodayDate,
  decodeHtmlEntities,
} from '../../utils/validators.js'

describe('validators utility unit tests', () => {
  test('validateRequiredText enforces presence and minLength', () => {
    expect(validateRequiredText('', 'Title', 3)).toBe('Title is required')
    expect(validateRequiredText('Hi', 'Title', 3)).toBe('Title must be at least 3 characters')
    expect(validateRequiredText('Valid Title', 'Title', 3)).toBe('')
  })

  test('validateEmailOrRoll accepts valid emails and college roll numbers', () => {
    expect(validateEmailOrRoll('')).toBe('Email or roll number is required')
    expect(validateEmailOrRoll('student@campus.edu')).toBe('')
    expect(validateEmailOrRoll('2024CS042')).toBe('')
    expect(validateEmailOrRoll('bad-input')).toMatch(/Enter a valid email/)
  })

  test('validatePassword validates minimum length', () => {
    expect(validatePassword('')).toBe('Password is required')
    expect(validatePassword('123', 4)).toBe('Password must be at least 4 characters')
    expect(validatePassword('secret123', 4)).toBe('')
  })

  test('validateFutureOrTodayDate checks valid date strings', () => {
    expect(validateFutureOrTodayDate('', 'Exam date')).toBe('Exam date is required')
    expect(validateFutureOrTodayDate('2026-12-20', 'Exam date')).toBe('')
  })

  test('decodeHtmlEntities decodes HTML entities cleanly', () => {
    expect(decodeHtmlEntities('A &amp; B &quot;C&#039;')).toBe('A & B "C\'')
  })
})
