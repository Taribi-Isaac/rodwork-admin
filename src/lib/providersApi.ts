import { api } from './api'
import type { PaginatedProviders, ProviderDetail } from '../types/provider'

export async function fetchProviders(params: {
  onboarding_state?: string
  q?: string
  page?: number
  per_page?: number
}): Promise<PaginatedProviders> {
  const { data } = await api.get<PaginatedProviders>('/admin/providers', {
    params: {
      onboarding_state: params.onboarding_state || undefined,
      q: params.q || undefined,
      page: params.page,
      per_page: params.per_page ?? 20,
    },
  })
  return data
}

export async function fetchProvider(id: number | string): Promise<ProviderDetail> {
  const { data } = await api.get<{ provider: ProviderDetail }>(
    `/admin/providers/${id}`,
  )
  return data.provider
}

export async function suspendProvider(
  id: number | string,
  reason?: string,
): Promise<void> {
  await api.post(`/admin/providers/${id}/suspend`, { reason })
}

export async function reinstateProvider(
  id: number | string,
  reason?: string,
): Promise<void> {
  await api.post(`/admin/providers/${id}/reinstate`, { reason })
}
