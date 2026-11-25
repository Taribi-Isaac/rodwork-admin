import { api } from './api'

export type AdminReport = {
  id: number
  reason_category: string
  description: string | null
  status: string
  created_at: string | null
  reporter: {
    id: number | null
    email: string | null
    phone: string | null
  }
  provider: {
    id: number | null
    display_name: string | null
  }
}

export async function fetchPendingReports(): Promise<AdminReport[]> {
  const { data } = await api.get<{ data: AdminReport[] }>('/admin/reports')
  return data.data
}

export async function resolveReport(
  id: number | string,
  action: 'suspend' | 'dismiss',
  reason?: string,
): Promise<AdminReport> {
  const { data } = await api.post<{ report: AdminReport }>(
    `/admin/reports/${id}/resolve`,
    { action, reason },
  )
  return data.report
}

export const REASON_LABELS: Record<string, string> = {
  no_show: 'No-show',
  unprofessional: 'Unprofessional',
  fraud: 'Fraud',
  safety: 'Safety',
  other: 'Other',
}
