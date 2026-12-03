import { api } from './api'

export type StaffMember = {
  id: number
  name: string | null
  email: string | null
  phone: string | null
  account_status: string
  roles: string[]
  role: string | null
  is_super_administrator?: boolean
  created_at: string | null
}

export type StaffRole = {
  id: number
  name: string
  description?: string | null
  staff_count?: number
  protected?: boolean
  is_super_administrator: boolean
  permissions: string[]
}

export async function fetchStaff(): Promise<StaffMember[]> {
  const { data } = await api.get<{ data: StaffMember[] }>('/admin/staff')
  return data.data
}

export async function fetchRoles(): Promise<{
  data: StaffRole[]
  active_super_admin_count: number
}> {
  const { data } = await api.get<{
    data: StaffRole[]
    active_super_admin_count?: number
  }>('/admin/roles')
  return {
    data: data.data,
    active_super_admin_count: data.active_super_admin_count ?? 0,
  }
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

export async function resetStaffPassword(
  id: number,
  newPassword: string,
): Promise<{ success: boolean }> {
  const { data } = await api.post<{ success: boolean }>(
    `/admin/staff/${id}/reset-password`,
    { new_password: newPassword },
  )
  return data
}

export async function deactivateStaff(id: number): Promise<StaffMember> {
  const { data } = await api.delete<{ staff: StaffMember }>(`/admin/staff/${id}`)
  return data.staff
}
