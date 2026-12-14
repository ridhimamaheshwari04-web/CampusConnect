import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import RegistrationForm from '../../pages/RegistrationForm.jsx'
import { renderWithProviders } from '../testUtils.jsx'

describe('Person 2 — Registration Form Validation & Dynamic Category Route', () => {
  test('validates Step 1 fields before advancing and initializes sports category from route param', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RegistrationForm />, {
      initialEntries: ['/register/sports'],
      routePath: '/register/:category',
    })

    expect(screen.getByText(/Next: Sports Details/i)).toBeInTheDocument()

    // Try advancing without filling required Step 1 fields
    await user.click(screen.getByRole('button', { name: /Next: Sports Details/i }))
    expect(screen.getByText(/Student full name is required/i)).toBeInTheDocument()
    expect(screen.getByText(/Roll number \/ Student ID is required/i)).toBeInTheDocument()

    // Fill valid Step 1 details and advance to Step 2
    await user.type(screen.getByLabelText(/Full Name/i), 'Rohan Verma')
    await user.type(screen.getByLabelText(/College Roll Number/i), '2024CS042')
    await user.type(screen.getByLabelText(/Campus \/ Student Email/i), 'rohan@campus.edu')
    await user.type(screen.getByLabelText(/Contact Mobile Number/i), '9876543210')

    await user.click(screen.getByRole('button', { name: /Next: Sports Details/i }))
    expect(screen.getByText(/Sports Discipline & Fitness Credentials/i)).toBeInTheDocument()
  })
})
