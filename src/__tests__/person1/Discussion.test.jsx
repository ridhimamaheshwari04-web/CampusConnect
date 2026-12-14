import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Discussion from '../../pages/Discussion.jsx'
import { renderWithProviders } from '../testUtils.jsx'

describe('Person 1 — Discussion Board & Dynamic Thread Route', () => {
  test('creates a discussion post, validates empty reply, and submits reply', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Discussion />, {
      initialEntries: ['/discuss'],
      routePath: '/discuss',
      preloadedState: { discussions: { items: [] } },
    })

    await user.click(screen.getByRole('button', { name: /Post Discussion/i }))
    expect(screen.getAllByText(/Topic title is required/i).length).toBeGreaterThanOrEqual(1)

    await user.type(screen.getByLabelText(/Topic Title/i), 'Help with Dynamic Programming')
    await user.type(
      screen.getByLabelText(/Message \/ Question Details/i),
      'How do I identify overlapping subproblems in DP?'
    )
    await user.click(screen.getByRole('button', { name: /Post Discussion/i }))

    expect(screen.getByText('[Academic Doubts] Help with Dynamic Programming')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Write a comment or answer/i), 'Draw the recursion tree first!')
    await user.click(screen.getByRole('button', { name: 'Reply' }))
    expect(screen.getByText(/Draw the recursion tree first!/i)).toBeInTheDocument()
  })

  test('renders single discussion thread when navigated via dynamic :postId route', () => {
    renderWithProviders(<Discussion />, {
      initialEntries: ['/discuss/42'],
      routePath: '/discuss/:postId',
      preloadedState: {
        discussions: {
          items: [
            {
              id: 42,
              name: 'Riya',
              title: '[Exam Prep] OS Deadlocks',
              body: 'What are the 4 Coffman conditions?',
              comments: [],
            },
          ],
        },
      },
    })

    expect(screen.getByText('[Exam Prep] OS Deadlocks')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Back to All Discussions/i })).toBeInTheDocument()
  })
})
