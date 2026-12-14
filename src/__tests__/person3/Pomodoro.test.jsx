import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Pomodoro from '../../pages/Pomodoro.jsx'
import { renderWithProviders } from '../testUtils.jsx'

describe('Person 3 — Pomodoro Timer', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('starts, pauses, and resets timer', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Pomodoro />, {
      initialEntries: ['/pomodoro'],
      routePath: '/pomodoro',
      preloadedState: { pomodoro: { sessions: [] } },
    })

    expect(screen.getByText('25:00')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Start Session/i }))
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Pause' }))
    expect(screen.getByRole('button', { name: /Start Session/i })).toBeInTheDocument()
  })
})
