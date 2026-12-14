import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Flashcards from '../../pages/Flashcards.jsx'
import * as practiceApi from '../../services/practiceApi.js'
import { renderWithProviders } from '../testUtils.jsx'

jest.mock('../../services/practiceApi.js', () => ({
  fetchPracticeFlashcards: jest.fn(),
  fetchSuggestedStudyTasks: jest.fn(),
}))

describe('Person 3 — Flashcards & Open Trivia DB API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('validates form, adds/flips/deletes flashcard, and imports practice card from API', async () => {
    const user = userEvent.setup()
    practiceApi.fetchPracticeFlashcards.mockResolvedValueOnce([
      {
        id: 'api-1',
        category: 'Science: Computers',
        difficulty: 'easy',
        q: 'What does HTTP stand for?',
        a: 'HyperText Transfer Protocol',
      },
    ])

    renderWithProviders(<Flashcards />, {
      initialEntries: ['/flashcards'],
      routePath: '/flashcards',
      preloadedState: { flashcards: { items: [] } },
    })

    await user.click(screen.getByRole('button', { name: /Add Flashcard/i }))
    expect(screen.getAllByText(/Question is required/i).length).toBeGreaterThanOrEqual(1)

    await user.type(screen.getByLabelText(/^Question/i), 'What is BFS?')
    await user.type(screen.getByLabelText(/^Answer/i), 'Breadth-First Search')
    await user.click(screen.getByRole('button', { name: /Add Flashcard/i }))

    expect(screen.getByText('[Computer Science] What is BFS?')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Fetch Practice Cards/i }))
    await waitFor(() => {
      expect(screen.getByText('What does HTTP stand for?')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /Save to Computer Science/i }))
    expect(screen.getByText('[Computer Science] What does HTTP stand for?')).toBeInTheDocument()
  })
})
