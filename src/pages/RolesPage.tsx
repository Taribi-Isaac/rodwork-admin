import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { fetchRoles, type StaffRole } from '../lib/staffApi'

export default function RolesPage() {
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-roles'],
    queryFn: async () => {
      const result = await fetchRoles()
      return result.data
    },
  })

  const roles = data ?? []

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          Roles & Permissions
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Review which permissions each staff role grants.
        </p>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <p className="text-sm text-slate-500">Loading roles…</p>
        ) : isError ? (
          <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm text-red-700">Failed to load roles.</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              Retry
            </button>
          </div>
        ) : (
          roles.map((role) => (
            <RoleCard
              key={role.id}
              role={role}
              expanded={expandedId === role.id}
              onToggle={() =>
                setExpandedId((current) =>
                  current === role.id ? null : role.id,
                )
              }
            />
          ))
        )}
      </div>
    </div>
  )
}

function RoleCard({
  role,
  expanded,
  onToggle,
}: {
  role: StaffRole
  expanded: boolean
  onToggle: () => void
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-slate-50"
      >
        <div>
          <p className="font-semibold text-slate-900">{role.name}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {role.is_super_administrator
              ? 'Full access (Super Administrator)'
              : `${role.permissions.length} permission${role.permissions.length === 1 ? '' : 's'}`}
          </p>
        </div>
        <span className="text-sm font-medium text-rodwork-blue">
          {expanded ? 'Hide' : 'View'}
        </span>
      </button>
      {expanded ? (
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-4">
          {role.is_super_administrator ? (
            <p className="text-sm text-slate-600">
              Super Administrators inherit every permission in the system.
            </p>
          ) : role.permissions.length === 0 ? (
            <p className="text-sm text-slate-500">No permissions attached.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {role.permissions.map((permission) => (
                <li
                  key={permission}
                  className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200"
                >
                  {permission}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}
