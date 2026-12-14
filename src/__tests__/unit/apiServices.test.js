import { apiClient } from '../../services/apiClient.js'
import { fetchStudyQuotes } from '../../services/campusApi.js'
import { fetchPracticeFlashcards, fetchSuggestedStudyTasks } from '../../services/practiceApi.js'

jest.mock('../../services/apiClient.js', () => ({
  apiClient: {
    get: jest.fn(),
  },
  fetchJsonWithTimeout: jest.fn(),
}))

const { fetchJsonWithTimeout } = require('../../services/apiClient.js')

describe('REST API service layer (Dashboard, Flashcards, Tasks)', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('Dashboard fetchStudyQuotes normalizes quotes data', async () => {
    apiClient.get.mockResolvedValueOnce({
      data: { quotes: [{ id: 7, quote: 'Keep learning', author: 'A. Turing' }] },
    })
    expect(await fetchStudyQuotes(1)).toEqual([{ id: 7, quote: 'Keep learning', author: 'A. Turing' }])
  })

  test('Flashcards fetchPracticeFlashcards decodes entities & Tasks fetchSuggestedStudyTasks maps todos', async () => {
    apiClient.get.mockResolvedValueOnce({
      data: {
        results: [
          { category: 'Science: Computers', difficulty: 'easy', question: 'What is &quot;CPU&quot;?', correct_answer: 'Central Processing Unit' },
        ],
      },
    })
    const cards = await fetchPracticeFlashcards('Computer Science', 1)
    expect(cards[0].q).toBe('What is "CPU"?')

    fetchJsonWithTimeout.mockResolvedValueOnce({
      todos: [{ id: 1, todo: 'Solve 5 DP problems', completed: false }],
    })
    const todos = await fetchSuggestedStudyTasks(1)
    expect(todos[0].title).toBe('Solve 5 DP problems')
  })
})
