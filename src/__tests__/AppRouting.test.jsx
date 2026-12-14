import { screen } from '@testing-library/react'
import App from '../App.jsx'
import { renderWithProviders } from './testUtils.jsx'

describe('App Routing, Lazy Loading & ProtectedRoute', () => {
  test('redirects unauthenticated users to /login', async () => {
    renderWithProviders(<App />, {
      initialEntries: ['/dashboard'],
      preloadedState: { auth: { user: null, users: [], streak: { last: null, count: 0 } } },
    })

    expect(await screen.findByText(/Welcome back/i)).toBeInTheDocument()
  })

  test('renders 404 NotFound page for unknown routes', async () => {
    renderWithProviders(<App />, {
      initialEntries: ['/unknown-route-xyz'],
      preloadedState: { auth: { user: { name: 'Tester' }, users: [], streak: { last: null, count: 1 } } },
    })

    expect(await screen.findByText(/404 — Page not found/i)).toBeInTheDocument()
  })
})
