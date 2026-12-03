import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import {
  createRole,
  deleteRole,
  fetchRolesDetailed,
  updateRole,
  type AdminRole,
} from '../lib/rolesApi'

export default function RolesPage() {
  const queryClient = useQueryClient()
  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<AdminRole | null>(null)

  const rolesQuery = useQuery({
    queryKey: ['admin-roles-manage'],
    queryFn: fetchRolesDetailed,
  })

  const roles = rolesQuery.data?.data ?? []
  const availablePermissions = rolesQuery.data?.available_permissions ?? []

  const createMutation = useMutation({
    mutationFn: createRole,
    onSuccess: async () => {
      toast.success('Role created')
      setCreateOpen(false)
      await queryClient.invalidateQueries({ queryKey: ['admin-roles-manage'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-roles'] })
    },
    onError: (err: unknown) => {
      toast.error(apiErrorMessage(err, 'Could not create role'))
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number
      payload: {
        name: string
        description: string | null
        permissions: string[]
      }
    }) => updateRole(id, payload),
    onSuccess: async () => {
      toast.success('Role updated')
      setEditTarget(null)
      await queryClient.invalidateQueries({ queryKey: ['admin-roles-manage'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-roles'] })
    },
    onError: (err: unknown) => {
      toast.error(apiErrorMessage(err, 'Could not update role'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteRole(id),
    onSuccess: async () => {
      toast.success('Role deleted')
      await queryClient.invalidateQueries({ queryKey: ['admin-roles-manage'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-roles'] })
    },
    onError: (err: unknown) => {
      toast.error(apiErrorMessage(err, 'Could not delete role'))
    },
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Roles & Permissions
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Create and edit staff roles. Protected system roles cannot be
            changed or deleted.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="rounded-lg bg-rodwork-blue px-4 py-2 text-sm font-semibold text-white hover:bg-rodwork-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rodwork-blue"
        >
          New Role
        </button>
      </div>

      {rolesQuery.isLoading ? (
        <p className="text-sm text-slate-500">Loading roles…</p>
      ) : null}

      {rolesQuery.isError ? (
        <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-red-700">Failed to load roles.</p>
          <button
            type="button"
            onClick={() => void rolesQuery.refetch()}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          >
            Retry
          </button>
        </div>
      ) : null}

      {!rolesQuery.isLoading && !rolesQuery.isError ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Role Name</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Staff Count</th>
                <th className="px-4 py-3">Protected</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roles.map((role) => {
                const isProtected = role.protected || role.is_super_administrator
                return (
                  <tr key={role.id} className="align-top">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {role.name}
                      <p className="mt-1 text-xs font-normal text-slate-500">
                        {role.permissions.length} permission
                        {role.permissions.length === 1 ? '' : 's'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {role.description?.trim() ? role.description : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{role.staff_count}</td>
                    <td className="px-4 py-3">
                      {isProtected ? (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                          Yes
                        </span>
                      ) : (
                        <span className="text-slate-500">No</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isProtected ? (
                        <span className="text-xs text-slate-400">System role</span>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditTarget(role)}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={deleteMutation.isPending}
                            onClick={() => {
                              if (
                                !window.confirm(
                                  `Delete role “${role.name}”? Staff must be reassigned first.`,
                                )
                              ) {
                                return
                              }
                              deleteMutation.mutate(role.id)
                            }}
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {createOpen ? (
        <RoleFormModal
          title="Create Role"
          availablePermissions={availablePermissions}
          submitting={createMutation.isPending}
          onClose={() => setCreateOpen(false)}
          onSubmit={(values) => createMutation.mutate(values)}
        />
      ) : null}

      {editTarget ? (
        <RoleFormModal
          title="Edit Role"
          availablePermissions={availablePermissions}
          initial={editTarget}
          submitting={updateMutation.isPending}
          onClose={() => setEditTarget(null)}
          onSubmit={(values) =>
            updateMutation.mutate({ id: editTarget.id, payload: values })
          }
        />
      ) : null}
    </div>
  )
}

function RoleFormModal({
  title,
  availablePermissions,
  initial,
  submitting,
  onClose,
  onSubmit,
}: {
  title: string
  availablePermissions: string[]
  initial?: AdminRole
  submitting: boolean
  onClose: () => void
  onSubmit: (values: {
    name: string
    description: string | null
    permissions: string[]
  }) => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [selected, setSelected] = useState<string[]>(
    () => initial?.permissions ?? [],
  )

  const permissionOptions = useMemo(() => {
    const merged = new Set([...availablePermissions, ...selected])
    return Array.from(merged).sort()
  }, [availablePermissions, selected])

  const togglePermission = (permission: string) => {
    setSelected((current) =>
      current.includes(permission)
        ? current.filter((p) => p !== permission)
        : [...current, permission],
    )
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      toast.error('Role name is required.')
      return
    }
    onSubmit({
      name: trimmed,
      description: description.trim() === '' ? null : description.trim(),
      permissions: selected,
    })
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="role-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 id="role-modal-title" className="text-lg font-semibold text-slate-900">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-slate-500 hover:text-slate-800"
          >
            Close
          </button>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rodwork-blue focus:outline-none focus:ring-2 focus:ring-rodwork-blue/30"
              required
              maxLength={120}
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">
              Description
            </span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              maxLength={255}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rodwork-blue focus:outline-none focus:ring-2 focus:ring-rodwork-blue/30"
            />
          </label>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-700">
              Permissions
            </legend>
            {permissionOptions.length === 0 ? (
              <p className="text-sm text-slate-500">
                No permissions available yet.
              </p>
            ) : (
              <div className="max-h-56 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-3">
                {permissionOptions.map((permission) => (
                  <label
                    key={permission}
                    className="flex items-center gap-2 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(permission)}
                      onChange={() => togglePermission(permission)}
                      className="rounded border-slate-300 text-rodwork-blue focus:ring-rodwork-blue"
                    />
                    <span className="font-mono text-xs">{permission}</span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-rodwork-blue px-4 py-2 text-sm font-semibold text-white hover:bg-rodwork-blue/90 disabled:opacity-50"
            >
              {submitting ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function apiErrorMessage(err: unknown, fallback: string): string {
  return (
    (err as { response?: { data?: { message?: string } } })?.response?.data
      ?.message || fallback
  )
}
