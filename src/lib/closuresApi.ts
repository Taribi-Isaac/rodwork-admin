import { api } from './api'

export type PendingClosure = {
  id: number
  name: string | null
  phone_masked: string | null
  role: 'provider' | 'customer' | string
  reason: string | null
  closure_requested_at: string | null
  expires_at: string | null
  days_remaining: number | null
  account_status: string
}

export type ClosuresResponse = {
  pending: PendingClosure[]
  analytics: {
    pending_total: number
    closed_total: number
    reason_breakdown: Record<string, number>
  }
}

export async function fetchClosures(): Promise<ClosuresResponse> {
  const { data } = await api.get<ClosuresResponse>('/admin/closures')
  return data
}

export async function cancelClosure(userId: number): Promise<void> {
  await api.post(`/admin/closures/${userId}/cancel`)
}

export async function forceClose(userId: number): Promise<void> {
  await api.post(`/admin/closures/${userId}/force-close`)
}
