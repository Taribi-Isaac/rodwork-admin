import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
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
        email: 'admin@rodwork.com',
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
        email: 'ada@rodwork.com',
        phone: null,
        account_status: 'active',
        roles: ['Moderator'],
        role: 'Moderator',
        created_at: null,
      },
    ])
    vi.mocked(staffApi.fetchRoles).mockResolvedValue([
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
    ])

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
    expect(screen.getByText('ada@rodwork.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add staff/i })).toBeInTheDocument()
  })
})
