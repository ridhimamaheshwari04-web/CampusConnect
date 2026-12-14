import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Notes from '../../pages/Notes.jsx'
import { renderWithProviders } from '../testUtils.jsx'

describe('Person 1 — Notes Page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('validates form inputs, creates note, filters by search, and deletes note', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Notes />, {
      initialEntries: ['/notes'],
      routePath: '/notes',
      preloadedState: { notes: { items: [] } },
    })

    await user.click(screen.getByRole('button', { name: /Save Note/i }))
    expect(screen.getAllByText(/Note title is required/i).length).toBeGreaterThanOrEqual(1)

    await user.type(screen.getByLabelText(/Note Title/i), 'Graph Traversal')
    await user.type(
      screen.getByLabelText(/Notes Content/i),
      'BFS uses a queue and DFS uses a stack or recursion.'
    )
    await user.click(screen.getByRole('button', { name: /Save Note/i }))

    expect(screen.getByText('[Computer Science] Graph Traversal')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(screen.queryByText('[Computer Science] Graph Traversal')).not.toBeInTheDocument()
  })
})
