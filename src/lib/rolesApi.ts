import { api } from './api'
import type { StaffRole } from './staffApi'

export type AdminRole = StaffRole & {
  description: string | null
  staff_count: number
  protected: boolean
}

export type RolesListResponse = {
  data: AdminRole[]
  available_permissions: string[]
  active_super_admin_count: number
}

export async function fetchRolesDetailed(): Promise<RolesListResponse> {
  const { data } = await api.get<{
    data: AdminRole[]
    available_permissions?: string[]
    active_super_admin_count?: number
  }>('/admin/roles')

  return {
    data: (data.data ?? []).map((role) => ({
      ...role,
      description: role.description ?? null,
      staff_count: role.staff_count ?? 0,
      protected: role.protected ?? role.is_super_administrator,
    })),
    available_permissions: data.available_permissions ?? [],
    active_super_admin_count: data.active_super_admin_count ?? 0,
  }
}

export async function createRole(payload: {
  name: string
  description?: string | null
  permissions: string[]
}): Promise<AdminRole> {
  const { data } = await api.post<{ role: AdminRole }>('/admin/roles', payload)
  return normalizeRole(data.role)
}

export async function updateRole(
  id: number,
  payload: {
    name?: string
    description?: string | null
    permissions?: string[]
  },
): Promise<AdminRole> {
  const { data } = await api.patch<{ role: AdminRole }>(
    `/admin/roles/${id}`,
    payload,
  )
  return normalizeRole(data.role)
}

export async function deleteRole(id: number): Promise<void> {
  await api.delete(`/admin/roles/${id}`)
}

function normalizeRole(role: AdminRole): AdminRole {
  return {
    ...role,
    description: role.description ?? null,
    staff_count: role.staff_count ?? 0,
    protected: role.protected ?? role.is_super_administrator,
  }
}
