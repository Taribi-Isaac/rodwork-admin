import { api } from './api'

export type Plan = {
  id: number
  name: string
  type: 'premium' | 'promotion' | string
  price: number
  price_ngn: number
  duration_days: number
  is_active: boolean
}

export type PlanInput = {
  name: string
  type: 'premium' | 'promotion'
  price: number
  duration_days: number
  is_active?: boolean
}

export async function fetchPlans(): Promise<Plan[]> {
  const { data } = await api.get<{ data: Plan[] }>('/admin/plans')
  return data.data
}

export async function createPlan(payload: PlanInput): Promise<Plan> {
  const { data } = await api.post<{ plan: Plan }>('/admin/plans', payload)
  return data.plan
}

export async function updatePlan(
  id: number,
  payload: Partial<PlanInput>,
): Promise<Plan> {
  const { data } = await api.patch<{ plan: Plan }>(`/admin/plans/${id}`, payload)
  return data.plan
}

export function formatPlanPriceNgn(priceKobo: number): string {
  const ngn = priceKobo / 100
  return `NGN ${ngn.toLocaleString('en-NG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`
}
