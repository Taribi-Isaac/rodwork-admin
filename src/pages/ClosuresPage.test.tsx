import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ClosuresPage from './ClosuresPage'
import * as closuresApi from '../lib/closuresApi'

vi.mock('../lib/closuresApi', () => ({
  fetchClosures: vi.fn(),
  cancelClosure: vi.fn(),
  forceClose: vi.fn(),
}))

describe('ClosuresPage', () => {
  beforeEach(() => {
    vi.mocked(closuresApi.fetchClosures).mockReset()
  })

  it('renders pending closures table', async () => {
    vi.mocked(closuresApi.fetchClosures).mockResolvedValue({
      pending: [
        {
          id: 9,
          name: 'Ada',
          phone_masked: '****0001',
          role: 'provider',
          reason: 'Privacy concerns',
          closure_requested_at: '2026-11-01T00:00:00+00:00',
          expires_at: '2026-12-01T00:00:00+00:00',
          days_remaining: 3,
          account_status: 'pending_closure',
        },
      ],
      analytics: {
        pending_total: 1,
        closed_total: 4,
        reason_breakdown: { 'Privacy concerns': 1 },
      },
    })

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={client}>
        <ClosuresPage />
      </QueryClientProvider>,
    )

    await waitFor(() => {
      expect(screen.getByText('Ada')).toBeInTheDocument()
    })
    expect(screen.getByText('Account Closures')).toBeInTheDocument()
    expect(screen.getByText('Privacy concerns')).toBeInTheDocument()
    expect(screen.getByText('Cancel Closure')).toBeInTheDocument()
  })
})
