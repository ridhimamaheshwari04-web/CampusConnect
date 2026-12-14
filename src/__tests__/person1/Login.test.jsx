import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Login from '../../pages/Login.jsx'
import { renderWithProviders } from '../testUtils.jsx'

describe('Person 1 — Login Portal UI & Validation', () => {
  test('validates empty login inputs and switches between Login and Sign Up', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Login />, {
      initialEntries: ['/login'],
      routePath: '/login',
      preloadedState: { auth: { user: null, users: [], streak: { last: null, count: 0 } } },
    })

    await user.click(screen.getByRole('button', { name: 'Log In' }))
    expect(screen.getAllByText(/Email or roll number is required/i).length).toBeGreaterThanOrEqual(1)

    await user.click(screen.getByRole('tab', { name: 'Sign Up' }))
    expect(screen.getByText(/Create your account/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Create Account' }))
    expect(screen.getAllByText(/Full name is required/i).length).toBeGreaterThanOrEqual(1)
  })

  test('allows guest login and updates Redux auth user', async () => {
    const user = userEvent.setup()
    const { store } = renderWithProviders(<Login />, {
      initialEntries: ['/login'],
      routePath: '*',
      preloadedState: { auth: { user: null, users: [], streak: { last: null, count: 0 } } },
    })

    await user.click(screen.getByRole('button', { name: /Continue as guest/i }))
    expect(store.getState().auth.user).toEqual({ name: 'Guest', email: '', branch: '' })
  })
})
