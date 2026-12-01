import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../contexts/AuthContext'
import LoginPage from './LoginPage'
import { api } from '../lib/api'

vi.mock('../lib/api', async () => {
  const actual = await vi.importActual<typeof import('../lib/api')>('../lib/api')
  return {
    ...actual,
    api: {
      post: vi.fn(),
      get: vi.fn(),
    },
  }
})

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.mocked(api.post).mockReset()
    vi.mocked(api.get).mockReset()
  })

  it('renders email and password fields and submits login', async () => {
    const user = userEvent.setup({ delay: null })
    vi.mocked(api.post).mockResolvedValue({
      data: {
        token: 'test-token',
        user: {
          id: 1,
          email: 'admin@rodworkapp.com',
          phone: '+2348000000000',
          account_status: 'active',
          roles: ['Super Administrator'],
        },
      },
    })
    vi.mocked(api.get).mockResolvedValue({
      data: {
        roles: ['Super Administrator'],
        permissions: ['staff.manage', 'taxonomy.manage'],
        is_super_administrator: true,
      },
    })

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<div>Dashboard home</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    )

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()

    await user.type(screen.getByLabelText(/email/i), 'admin@rodworkapp.com')
    await user.type(screen.getByLabelText(/password/i), 'password')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/admin/login', {
        email: 'admin@rodworkapp.com',
        password: 'password',
      })
    })

    await waitFor(
      () => {
        expect(screen.getByText('Dashboard home')).toBeInTheDocument()
      },
      { timeout: 10000 },
    )
  }, 15000)
})
