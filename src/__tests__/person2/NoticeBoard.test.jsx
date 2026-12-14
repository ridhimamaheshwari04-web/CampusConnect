import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import NoticeBoard from '../../pages/NoticeBoard.jsx'
import { renderWithProviders } from '../testUtils.jsx'

describe('Person 2 — Notice Board', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('validates notice form and pins a notice to the board', async () => {
    const user = userEvent.setup()
    const today = new Date().toISOString().slice(0, 10)

    renderWithProviders(<NoticeBoard />, {
      initialEntries: ['/noticeboard'],
      routePath: '/noticeboard',
      preloadedState: { notices: { notices: [], exams: [] } },
    })

    await user.click(screen.getByRole('button', { name: 'Pin Notice' }))
    expect(screen.getAllByText(/Notice title is required/i).length).toBeGreaterThanOrEqual(1)

    await user.type(screen.getByLabelText(/Notice Title/i), 'Global AI Hackathon 2026')
    await user.type(screen.getByLabelText(/^Date/i), today)
    await user.click(screen.getByRole('button', { name: 'Pin Notice' }))

    expect(screen.getByText('Global AI Hackathon 2026')).toBeInTheDocument()
  })
})
