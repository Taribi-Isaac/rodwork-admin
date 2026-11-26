import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import StaffPage from './StaffPage'
import * as staffApi from '../lib/staffApi'

vi.mock('../lib/staffApi', () => ({
  fetchStaff: vi.fn(),
  fetchRoles: vi.fn(),
  createStaff: vi.fn(),
  updateStaff: vi.fn(),
  deactivateStaff: vi.fn(),
}))

describe('StaffPage', () => {
  beforeEach(() => {
    vi.mocked(staffApi.fetchStaff).mockReset()
    vi.mocked(staffApi.fetchRoles).mockReset()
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
    ])

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={client}>
        <StaffPage />
      </QueryClientProvider>,
    )

    await waitFor(() => {
      expect(screen.getByText('Ada Admin')).toBeInTheDocument()
    })
    expect(screen.getByText('ada@rodwork.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add staff/i })).toBeInTheDocument()
  })
})
