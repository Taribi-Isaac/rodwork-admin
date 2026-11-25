import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as providersApi from '../lib/providersApi'
import ProvidersPage from './ProvidersPage'

vi.mock('../lib/providersApi', () => ({
  fetchProviders: vi.fn(),
}))

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ProvidersPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('ProvidersPage', () => {
  beforeEach(() => {
    vi.mocked(providersApi.fetchProviders).mockReset()
  })

  it('renders provider list and filters by onboarding state', async () => {
    const user = userEvent.setup()
    vi.mocked(providersApi.fetchProviders).mockResolvedValue({
      data: [
        {
          id: 1,
          display_name: 'Alpha Mobile',
          onboarding_state: 'details_submitted',
          is_mobile: true,
          account_status: 'active',
          created_at: '2026-01-01T00:00:00Z',
        },
      ],
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 1,
    })

    renderPage()

    expect(await screen.findByText('Alpha Mobile')).toBeInTheDocument()
    expect(screen.getByText('Mobile')).toBeInTheDocument()
    expect(screen.getAllByText('Details Submitted').length).toBeGreaterThan(0)

    await user.selectOptions(
      screen.getByLabelText(/onboarding state/i),
      'discoverable',
    )

    await waitFor(() => {
      expect(providersApi.fetchProviders).toHaveBeenCalledWith(
        expect.objectContaining({ onboarding_state: 'discoverable' }),
      )
    })
  })
})
