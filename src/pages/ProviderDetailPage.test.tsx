import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as providersApi from '../lib/providersApi'
import ProviderDetailPage from './ProviderDetailPage'

vi.mock('../lib/providersApi', () => ({
  fetchProvider: vi.fn(),
  suspendProvider: vi.fn(),
  reinstateProvider: vi.fn(),
}))

function renderDetail(id = '7') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[`/providers/${id}`]}>
        <Routes>
          <Route path="/providers/:id" element={<ProviderDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('ProviderDetailPage', () => {
  beforeEach(() => {
    vi.mocked(providersApi.fetchProvider).mockReset()
  })

  it('renders provider details and shows suspend button', async () => {
    vi.mocked(providersApi.fetchProvider).mockResolvedValue({
      id: 7,
      display_name: 'Lagos Plumber',
      profile_type: 'individual',
      onboarding_state: 'discoverable',
      is_mobile: true,
      is_discoverable: true,
      is_premium: true,
      premium_expires_at: '2026-12-01T12:00:00Z',
      created_at: '2026-02-01T12:00:00Z',
      user: {
        id: 3,
        phone: '+2348012345678',
        email: null,
        recovery_email: 'plumber@example.com',
        account_status: 'active',
      },
      coverage_areas: [
        {
          id: 1,
          area_type: 'named_area',
          named_area: 'Yaba',
          centroid_lat: null,
          centroid_lng: null,
          radius_meters: null,
          is_active: true,
          service_category: { id: 9, name: 'Plumbing', slug: 'plumbing' },
        },
      ],
      services: [{ id: 9, name: 'Plumbing', slug: 'plumbing' }],
      transactions: [
        {
          id: 11,
          reference: 'RW_ADMIN_TX',
          amount: '2500.00',
          currency: 'NGN',
          status: 'success',
          purpose: 'premium',
          created_at: '2026-11-01T10:00:00Z',
        },
        {
          id: 12,
          reference: 'RW_PROMO_TX',
          amount: '1000.00',
          currency: 'NGN',
          status: 'success',
          purpose: 'promotion',
          created_at: '2026-11-20T10:00:00Z',
        },
      ],
      promotions: [
        {
          id: 3,
          status: 'active',
          starts_at: '2026-11-20T10:00:00Z',
          ends_at: '2026-11-27T10:00:00Z',
          is_active: true,
          service_category: { id: 9, name: 'Plumbing', slug: 'plumbing' },
          transaction_id: 12,
        },
      ],
    })

    renderDetail()

    expect(await screen.findByText('Lagos Plumber')).toBeInTheDocument()
    expect(screen.getByTestId('premium-badge')).toHaveTextContent('Premium')
    expect(screen.getByText('+2348012345678')).toBeInTheDocument()
    expect(screen.getAllByText('Plumbing').length).toBeGreaterThan(0)
    expect(screen.getByText('Yaba')).toBeInTheDocument()
    expect(screen.getByText(/RW_ADMIN_TX/)).toBeInTheDocument()
    expect(screen.getByText(/promotion · success/i)).toBeInTheDocument()
    expect(screen.getByTestId('provider-active-promotions')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /suspend provider/i }),
    ).toBeInTheDocument()
  })
})
