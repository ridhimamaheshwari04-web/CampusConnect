/**
 * Helper to safely load and save persistent state to localStorage.
 */
export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw !== null ? JSON.parse(raw) : fallback
  } catch (err) {
    console.error(`Error reading ${key} from localStorage:`, err)
    return fallback
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.error(`Error saving ${key} to localStorage:`, err)
  }
}
