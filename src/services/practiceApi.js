import { apiClient, fetchJsonWithTimeout } from './apiClient.js'
import ENV from '../config/env.js'
import { decodeHtmlEntities } from '../utils/validators.js'

/**
 * Person 3 REST API Services (Flashcards, Tasks)
 * Uses both axios and fetch with clean data transformation.
 */

const TRIVIA_CATEGORY_MAP = {
  'Computer Science': 18,
  'Operating Systems': 18,
  Networking: 18,
  Mathematics: 19,
  General: 9,
}

/**
 * Fetches live trivia questions from Open Trivia DB via axios to populate Flashcards.
 */
export async function fetchPracticeFlashcards(deck = 'Computer Science', amount = 4, { signal } = {}) {
  const category = TRIVIA_CATEGORY_MAP[deck] || 18
  const { data } = await apiClient.get(`${ENV.TRIVIA_API_BASE}/api.php`, {
    params: { amount, category, type: 'multiple' },
    signal,
  })

  const results = Array.isArray(data?.results) ? data.results : []
  return results.map((item, idx) => ({
    id: `${Date.now()}-${idx}`,
    category: decodeHtmlEntities(item.category),
    difficulty: item.difficulty || 'medium',
    q: decodeHtmlEntities(item.question),
    a: decodeHtmlEntities(item.correct_answer),
  }))
}

/**
 * Fetches suggested study checklist tasks from DummyJSON Todos via fetch().
 */
export async function fetchSuggestedStudyTasks(limit = 4, { signal } = {}) {
  const data = await fetchJsonWithTimeout(`${ENV.QUOTES_API_BASE}/todos?limit=${limit}`, { signal })
  const todos = Array.isArray(data?.todos) ? data.todos : []
  return todos.map(({ id, todo, completed }) => ({
    id,
    title: todo,
    completed: Boolean(completed),
  }))
}
