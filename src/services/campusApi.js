import { apiClient } from './apiClient.js'
import ENV from '../config/env.js'

/**
 * Person 2 REST API Services (Dashboard)
 * Uses axios with clean loading/empty/error data normalization.
 */

/**
 * Fetches motivational study quotes for the Dashboard via axios.
 */
export async function fetchStudyQuotes(limit = 3, { signal } = {}) {
  const { data } = await apiClient.get(`${ENV.QUOTES_API_BASE}/quotes`, {
    params: { limit },
    signal,
  })
  const list = Array.isArray(data?.quotes) ? data.quotes : []
  return list.map(({ id, quote, author }) => ({ id, quote, author }))
}
