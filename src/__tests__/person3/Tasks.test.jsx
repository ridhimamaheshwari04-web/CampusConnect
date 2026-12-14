import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Tasks from '../../pages/Tasks.jsx'
import * as practiceApi from '../../services/practiceApi.js'
import { renderWithProviders } from '../testUtils.jsx'

jest.mock('../../services/practiceApi.js', () => ({
  fetchPracticeFlashcards: jest.fn(),
  fetchSuggestedStudyTasks: jest.fn(),
}))

describe('Person 3 — Tasks Page, Dynamic Route Filter & Checklist API', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('validates task title, creates, toggles, and imports API suggested tasks', async () => {
    const user = userEvent.setup()
    practiceApi.fetchSuggestedStudyTasks.mockResolvedValueOnce([
      { id: 11, title: 'Review Operating Systems Notes', completed: false },
    ])

    renderWithProviders(<Tasks />, {
      initialEntries: ['/tasks'],
      routePath: '/tasks',
      preloadedState: { tasks: { items: [] } },
    })

    await user.click(screen.getByRole('button', { name: 'Add Task' }))
    expect(screen.getAllByText(/Task title is required/i).length).toBeGreaterThanOrEqual(1)

    await user.type(screen.getByLabelText(/Task Title/i), 'Complete React Tests')
    await user.click(screen.getByRole('button', { name: 'Add Task' }))
    expect(screen.getByText('Complete React Tests')).toBeInTheDocument()

    await user.click(screen.getByLabelText('Toggle Complete React Tests'))
    expect(screen.getByLabelText('Toggle Complete React Tests')).toBeChecked()

    await user.click(screen.getByRole('button', { name: /Load Suggestions/i }))
    await waitFor(() => {
      expect(screen.getByText('Review Operating Systems Notes')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /Import Task/i }))
    expect(screen.getAllByText('Review Operating Systems Notes').length).toBeGreaterThanOrEqual(2)
  })
})
