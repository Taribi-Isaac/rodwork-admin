import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as plansApi from '../lib/plansApi'
import PlansPage from './PlansPage'

vi.mock('../lib/plansApi', async () => {
  const actual = await vi.importActual<typeof import('../lib/plansApi')>(
    '../lib/plansApi',
  )
  return {
    ...actual,
    fetchPlans: vi.fn(),
    createPlan: vi.fn(),
    updatePlan: vi.fn(),
  }
})

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <PlansPage />
    </QueryClientProvider>,
  )
}

describe('PlansPage', () => {
  beforeEach(() => {
    vi.mocked(plansApi.fetchPlans).mockReset()
  })

  it('lists plans with NGN price and active toggle', async () => {
    vi.mocked(plansApi.fetchPlans).mockResolvedValue([
      {
        id: 1,
        name: 'Premium Monthly',
        type: 'premium',
        price: 250000,
        price_ngn: 2500,
        duration_days: 30,
        is_active: true,
      },
      {
        id: 2,
        name: '7-Day Boost',
        type: 'promotion',
        price: 100000,
        price_ngn: 1000,
        duration_days: 7,
        is_active: false,
      },
    ])

    renderPage()

    expect(await screen.findByText('Premium Monthly')).toBeInTheDocument()
    expect(screen.getByText('7-Day Boost')).toBeInTheDocument()
    expect(screen.getByText(/NGN 2,500/)).toBeInTheDocument()
    expect(screen.getByText(/NGN 1,000/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add plan/i })).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByLabelText('Toggle Premium Monthly')).toBeChecked()
    })
  })
})
