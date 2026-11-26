import { api } from './api'

export type DashboardStats = {
  total_customers: number
  total_providers: number
  active_providers: number
  pending_reports: number
  total_reviews: number
}

export async function fetchDashboard(): Promise<DashboardStats> {
  const { data } = await api.get<DashboardStats>('/admin/dashboard')
  return data
}
