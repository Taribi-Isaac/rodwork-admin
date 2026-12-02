import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../contexts/AuthContext'
import { api } from '../lib/api'
import * as staffApi from '../lib/staffApi'
import SettingsPage from './SettingsPage'

vi.mock('../lib/api', async () => {
  const actual = await vi.importActual<typeof import('../lib/api')>('../lib/api')
  return {
    ...actual,
    api: {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
  }
})

vi.mock('../lib/staffApi', () => ({
  resetStaffPassword: vi.fn(),
}))

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    </QueryClientProvider>,
  )
}

describe('SettingsPage', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('rodwork_admin_token', 'test-token')
    localStorage.setItem(
      'rodwork_admin_user',
      JSON.stringify({
        id: 42,
        email: 'admin@rodworkapp.com',
        phone: null,
        account_status: 'active',
        roles: ['Super Administrator'],
      }),
    )
    vi.mocked(api.get).mockResolvedValue({
      data: {
        roles: ['Super Administrator'],
        permissions: ['settings.manage', 'staff.manage'],
        is_super_administrator: true,
      },
    })
    vi.mocked(staffApi.resetStaffPassword).mockReset()
  })

  it('renders change-password form', async () => {
    renderPage()
    expect(
      await screen.findByTestId('settings-change-password-form'),
    ).toBeInTheDocument()
    expect(screen.getByTestId('settings-new-password')).toBeInTheDocument()
    expect(screen.getByTestId('settings-confirm-password')).toBeInTheDocument()
    expect(
      screen.getByText(/additional settings.*post-launch/i),
    ).toBeInTheDocument()
  })

  it('validates matching passwords and calls reset API for current user', async () => {
    vi.mocked(staffApi.resetStaffPassword).mockResolvedValue({ success: true })
    renderPage()

    await screen.findByTestId('settings-change-password-form')
    fireEvent.change(screen.getByTestId('settings-new-password'), {
      target: { value: 'newpass99' },
    })
    fireEvent.change(screen.getByTestId('settings-confirm-password'), {
      target: { value: 'newpass99' },
    })
    fireEvent.click(screen.getByTestId('settings-password-submit'))

    await waitFor(() => {
      expect(staffApi.resetStaffPassword).toHaveBeenCalledWith(42, 'newpass99')
    })
  })

  it('does not call API when passwords do not match', async () => {
    renderPage()
    await screen.findByTestId('settings-change-password-form')
    fireEvent.change(screen.getByTestId('settings-new-password'), {
      target: { value: 'newpass99' },
    })
    fireEvent.change(screen.getByTestId('settings-confirm-password'), {
      target: { value: 'different1' },
    })
    fireEvent.click(screen.getByTestId('settings-password-submit'))

    await waitFor(() => {
      expect(staffApi.resetStaffPassword).not.toHaveBeenCalled()
    })
  })
})
