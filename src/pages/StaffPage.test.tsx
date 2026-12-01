import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../contexts/AuthContext'
import { api } from '../lib/api'
import StaffPage from './StaffPage'
import * as staffApi from '../lib/staffApi'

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
  fetchStaff: vi.fn(),
  fetchRoles: vi.fn(),
  createStaff: vi.fn(),
  updateStaff: vi.fn(),
  resetStaffPassword: vi.fn(),
  deactivateStaff: vi.fn(),
}))

describe('StaffPage', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('rodwork_admin_token', 'test-token')
    localStorage.setItem(
      'rodwork_admin_user',
      JSON.stringify({
        id: 1,
        email: 'admin@rodworkapp.com',
        phone: null,
        account_status: 'active',
        roles: ['Super Administrator'],
      }),
    )
    vi.mocked(staffApi.fetchStaff).mockReset()
    vi.mocked(staffApi.fetchRoles).mockReset()
    vi.mocked(api.get).mockResolvedValue({
      data: {
        roles: ['Super Administrator'],
        permissions: ['staff.manage'],
        is_super_administrator: true,
      },
    })
  })

  it('lists staff members and shows add button', async () => {
    vi.mocked(staffApi.fetchStaff).mockResolvedValue([
      {
        id: 1,
        name: 'Ada Admin',
        email: 'ada@rodworkapp.com',
        phone: null,
        account_status: 'active',
        roles: ['Moderator'],
        role: 'Moderator',
        created_at: null,
      },
    ])
    vi.mocked(staffApi.fetchRoles).mockResolvedValue({
      data: [
        {
          id: 2,
          name: 'Moderator',
          is_super_administrator: false,
          permissions: ['moderation.review'],
        },
        {
          id: 1,
          name: 'Super Administrator',
          is_super_administrator: true,
          permissions: [],
        },
      ],
      active_super_admin_count: 1,
    })

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={client}>
        <AuthProvider>
          <StaffPage />
        </AuthProvider>
      </QueryClientProvider>,
    )

    await waitFor(() => {
      expect(screen.getByText('Ada Admin')).toBeInTheDocument()
    })
    expect(screen.getByText('ada@rodworkapp.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add staff/i })).toBeInTheDocument()
  })

  it('opens password reset modal and calls reset endpoint', async () => {
    vi.mocked(staffApi.fetchStaff).mockResolvedValue([
      {
        id: 9,
        name: 'Mod User',
        email: 'mod@rodworkapp.com',
        phone: null,
        account_status: 'active',
        roles: ['Moderator'],
        role: 'Moderator',
        created_at: null,
      },
    ])
    vi.mocked(staffApi.fetchRoles).mockResolvedValue({
      data: [
        {
          id: 2,
          name: 'Moderator',
          is_super_administrator: false,
          permissions: ['moderation.review'],
        },
      ],
      active_super_admin_count: 1,
    })
    vi.mocked(staffApi.resetStaffPassword).mockResolvedValue({ success: true })

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    render(
      <QueryClientProvider client={client}>
        <AuthProvider>
          <StaffPage />
        </AuthProvider>
      </QueryClientProvider>,
    )

    await waitFor(() => {
      expect(screen.getByTestId('reset-password-9')).toBeInTheDocument()
    })
    fireEvent.click(screen.getByTestId('reset-password-9'))
    fireEvent.change(screen.getByTestId('reset-password-input'), {
      target: { value: 'NewSecure1' },
    })
    fireEvent.click(screen.getByTestId('reset-password-submit'))

    await waitFor(() => {
      expect(staffApi.resetStaffPassword).toHaveBeenCalledWith(9, 'NewSecure1')
    })
  })

  it('opens role change modal and updates role', async () => {
    vi.mocked(staffApi.fetchStaff).mockResolvedValue([
      {
        id: 9,
        name: 'Mod User',
        email: 'mod@rodworkapp.com',
        phone: null,
        account_status: 'active',
        roles: ['Moderator'],
        role: 'Moderator',
        created_at: null,
      },
    ])
    vi.mocked(staffApi.fetchRoles).mockResolvedValue({
      data: [
        {
          id: 2,
          name: 'Moderator',
          is_super_administrator: false,
          permissions: ['moderation.review'],
        },
        {
          id: 3,
          name: 'Operations',
          is_super_administrator: false,
          permissions: ['staff.manage'],
        },
      ],
      active_super_admin_count: 1,
    })
    vi.mocked(staffApi.updateStaff).mockResolvedValue({
      id: 9,
      name: 'Mod User',
      email: 'mod@rodworkapp.com',
      phone: null,
      account_status: 'active',
      roles: ['Operations'],
      role: 'Operations',
      created_at: null,
    })

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    render(
      <QueryClientProvider client={client}>
        <AuthProvider>
          <StaffPage />
        </AuthProvider>
      </QueryClientProvider>,
    )

    await waitFor(() => {
      expect(screen.getByTestId('change-role-9')).toBeInTheDocument()
    })
    fireEvent.click(screen.getByTestId('change-role-9'))
    fireEvent.change(screen.getByTestId('change-role-select'), {
      target: { value: 'Operations' },
    })
    fireEvent.click(screen.getByTestId('change-role-submit'))

    await waitFor(() => {
      expect(staffApi.updateStaff).toHaveBeenCalledWith(9, { role: 'Operations' })
    })
  })
})
