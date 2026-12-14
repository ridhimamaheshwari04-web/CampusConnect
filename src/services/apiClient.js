import axios from 'axios'
import ENV from '../config/env.js'

/**
 * Shared Axios instance with centralized timeout and clean error normalization.
 */
export const apiClient = axios.create({
  timeout: ENV.API_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
  },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error) || error.name === 'CanceledError' || error.name === 'AbortError') {
      return Promise.reject(error)
    }
    const status = error?.response?.status
    const serverMsg = error?.response?.data?.message || error?.response?.data?.detail
    const message = serverMsg || error?.message || 'Network request failed'
    const normalized = new Error(status ? `Request failed (${status}): ${message}` : message)
    normalized.status = status
    return Promise.reject(normalized)
  }
)

/**
 * Native fetch() wrapper with AbortController timeout and JSON validation.
 */
export async function fetchJsonWithTimeout(url, { signal, timeout = ENV.API_TIMEOUT_MS } = {}) {
  const controller = new AbortController()
  const timerId = setTimeout(() => controller.abort(), timeout)

  const forwardAbort = () => controller.abort()
  if (signal) {
    if (signal.aborted) controller.abort()
    else signal.addEventListener('abort', forwardAbort, { once: true })
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch resource`)
    }

    return await response.json()
  } finally {
    clearTimeout(timerId)
    if (signal) signal.removeEventListener('abort', forwardAbort)
  }
}
