import { api } from './api'

export type StaffMember = {
  id: number
  name: string | null
  email: string | null
  phone: string | null
  account_status: string
  roles: string[]
  role: string | null
  created_at: string | null
}

export type StaffRole = {
  id: number
  name: string
  is_super_administrator: boolean
  permissions: string[]
}

export async function fetchStaff(): Promise<StaffMember[]> {
  const { data } = await api.get<{ data: StaffMember[] }>('/admin/staff')
  return data.data
}

export async function fetchRoles(): Promise<StaffRole[]> {
  const { data } = await api.get<{ data: StaffRole[] }>('/admin/roles')
  return data.data
}

export async function createStaff(payload: {
  name: string
  email: string
  role: string
  password?: string
}): Promise<{ staff: StaffMember; temporary_password: string | null }> {
  const { data } = await api.post<{
    staff: StaffMember
    temporary_password: string | null
  }>('/admin/staff', payload)
  return data
}

export async function updateStaff(
  id: number,
  payload: {
    name?: string
    role?: string
    account_status?: 'active' | 'suspended' | 'closed'
  },
): Promise<StaffMember> {
  const { data } = await api.patch<{ staff: StaffMember }>(
    `/admin/staff/${id}`,
    payload,
  )
  return data.staff
}

export async function deactivateStaff(id: number): Promise<StaffMember> {
  const { data } = await api.delete<{ staff: StaffMember }>(`/admin/staff/${id}`)
  return data.staff
}
