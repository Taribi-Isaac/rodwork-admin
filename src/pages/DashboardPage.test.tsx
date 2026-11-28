import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DashboardPage from './DashboardPage'
import * as dashboardApi from '../lib/dashboardApi'

vi.mock('../lib/dashboardApi', () => ({
  fetchDashboard: vi.fn(),
}))

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.mocked(dashboardApi.fetchDashboard).mockReset()
  })

  it('renders dashboard statistic cards', async () => {
    vi.mocked(dashboardApi.fetchDashboard).mockResolvedValue({
      total_customers: 12,
      total_providers: 8,
      active_providers: 5,
      pending_reports: 2,
      total_reviews: 20,
      pending_closures: 1,
    })

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={client}>
        <DashboardPage />
      </QueryClientProvider>,
    )

    await waitFor(() => {
      expect(screen.getByText('Customers')).toBeInTheDocument()
    })
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('Providers')).toBeInTheDocument()
    expect(screen.getByText('Active Providers')).toBeInTheDocument()
    expect(screen.getByText('Pending Reports')).toBeInTheDocument()
    expect(screen.getByText('Reviews')).toBeInTheDocument()
    expect(screen.getByText('Pending Closures')).toBeInTheDocument()
  })
})
