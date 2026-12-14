import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Dashboard, { StatCard } from '../../pages/Dashboard.jsx'
import * as campusApi from '../../services/campusApi.js'
import { renderWithProviders } from '../testUtils.jsx'

jest.mock('../../services/campusApi.js', () => ({
  fetchStudyQuotes: jest.fn(),
}))

describe('Person 2 — Tested Dashboard Component Set', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('StatCard renders metric value and label', () => {
    renderWithProviders(<StatCard value={12} label="Tasks Completed" />)
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('Tasks Completed')).toBeInTheDocument()
  })

  test('Dashboard computes stats, filters by subject topic, and handles API success/error/retry', async () => {
    const user = userEvent.setup()
    campusApi.fetchStudyQuotes
      .mockRejectedValueOnce(new Error('Quotes API down'))
      .mockResolvedValueOnce([
        { id: 1, quote: 'Consistency beats intensity.', author: 'CampusConnect' },
      ])

    const today = new Date().toISOString().slice(0, 10)
    renderWithProviders(<Dashboard />, {
      initialEntries: ['/dashboard'],
      routePath: '/dashboard',
      preloadedState: {
        auth: { user: { name: 'Dev' }, users: [], streak: { last: today, count: 5 } },
        tasks: {
          items: [
            { id: 1, title: 'OS Lab', done: true },
            { id: 2, title: 'DBMS Quiz', done: false },
          ],
        },
        pomodoro: {
          sessions: [
            { date: today, subject: 'Operating Systems', minutes: 60 },
            { date: today, subject: 'DBMS', minutes: 30 },
          ],
        },
      },
    })

    // Initial computed totals: 1 task done, 1.5h study time, 5 streak
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('1.5h')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()

    // Error state appears first, then retry loads success quote
    expect(await screen.findByText(/Quotes API down/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Retry Request/i }))

    await waitFor(() => {
      expect(screen.getByText(/Consistency beats intensity/i)).toBeInTheDocument()
    })

    // Filter study time by subject topic "OS" -> Operating Systems (60 mins = 1.0h)
    await user.type(
      screen.getByPlaceholderText(/Filter analytics by subject topic/i),
      'Operating'
    )
    expect(screen.getByText('1.0h')).toBeInTheDocument()
  })
})
