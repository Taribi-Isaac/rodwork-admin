import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import {
  createStaff,
  fetchRoles,
  fetchStaff,
  updateStaff,
  type StaffMember,
} from '../lib/staffApi'

export default function StaffPage() {
  const queryClient = useQueryClient()
  const { isSuperAdministrator } = useAuth()
  const [modalOpen, setModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')

  const staffQuery = useQuery({
    queryKey: ['admin-staff'],
    queryFn: fetchStaff,
  })

  const rolesQuery = useQuery({
    queryKey: ['admin-roles'],
    queryFn: fetchRoles,
  })

  // Super Admins may create additional Super Admins. Non-supers cannot.
  const assignableRoles = useMemo(() => {
    const roles = rolesQuery.data ?? []
    if (isSuperAdministrator) return roles
    return roles.filter((r) => !r.is_super_administrator)
  }, [rolesQuery.data, isSuperAdministrator])

  const createMutation = useMutation({
    mutationFn: () =>
      createStaff({
        name: name.trim(),
        email: email.trim(),
        role,
      }),
    onSuccess: async (result) => {
      toast.success(
        result.temporary_password
          ? `Staff created. Temporary password: ${result.temporary_password}`
          : 'Staff created',
      )
      setModalOpen(false)
      setName('')
      setEmail('')
      setRole('')
      await queryClient.invalidateQueries({ queryKey: ['admin-staff'] })
    },
    onError: () => toast.error('Could not create staff member'),
  })

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      account_status,
    }: {
      id: number
      account_status: 'active' | 'suspended'
    }) => updateStaff(id, { account_status }),
    onSuccess: async () => {
      toast.success('Staff status updated')
      await queryClient.invalidateQueries({ queryKey: ['admin-staff'] })
    },
    onError: () => toast.error('Could not update status'),
  })

  const rows = staffQuery.data ?? []

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Staff</h2>
          <p className="mt-1 text-sm text-slate-600">
            Manage admin accounts, roles, and access status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setRole(assignableRoles[0]?.name ?? '')
            setModalOpen(true)
          }}
          className="rounded-lg bg-rodwork-blue px-4 py-2 text-sm font-semibold text-white hover:bg-rodwork-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rodwork-blue"
        >
          Add Staff
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {staffQuery.isLoading ? (
          <p className="p-6 text-sm text-slate-500">Loading staff…</p>
        ) : staffQuery.isError ? (
          <div className="space-y-3 p-6">
            <p className="text-sm text-red-700">Failed to load staff.</p>
            <button
              type="button"
              onClick={() => void staffQuery.refetch()}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            >
              Retry
            </button>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No staff members yet.
                  </td>
                </tr>
              ) : (
                rows.map((member) => (
                  <StaffRow
                    key={member.id}
                    member={member}
                    busy={statusMutation.isPending}
                    onToggle={() => {
                      const next =
                        member.account_status === 'active'
                          ? 'suspended'
                          : 'active'
                      statusMutation.mutate({
                        id: member.id,
                        account_status: next,
                      })
                    }}
                  />
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen ? (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-staff-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3
              id="add-staff-title"
              className="text-lg font-semibold text-slate-900"
            >
              Add Staff
            </h3>
            <form
              className="mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                if (!role) {
                  toast.error('Select a role')
                  return
                }
                createMutation.mutate()
              }}
            >
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700">
                  Name
                </span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-rodwork-blue focus:ring-2 focus:ring-rodwork-cyan"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700">
                  Email
                </span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-rodwork-blue focus:ring-2 focus:ring-rodwork-cyan"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700">
                  Role
                </span>
                <select
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-rodwork-blue focus:ring-2 focus:ring-rodwork-cyan"
                >
                  <option value="" disabled>
                    Select role
                  </option>
                  {assignableRoles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="rounded-lg bg-rodwork-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function StaffRow({
  member,
  busy,
  onToggle,
}: {
  member: StaffMember
  busy: boolean
  onToggle: () => void
}) {
  const active = member.account_status === 'active'

  return (
    <tr>
      <td className="px-4 py-3 font-medium text-slate-900">
        {member.name || '—'}
      </td>
      <td className="px-4 py-3 text-slate-700">{member.email || '—'}</td>
      <td className="px-4 py-3 text-slate-700">
        {member.role || member.roles.join(', ') || '—'}
      </td>
      <td className="px-4 py-3">
        <span
          className={[
            'rounded-full px-2 py-0.5 text-xs font-semibold',
            active
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-slate-200 text-slate-700',
          ].join(' ')}
        >
          {active ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="px-4 py-3">
        <button
          type="button"
          disabled={busy}
          onClick={onToggle}
          aria-label={`Set ${member.name || member.email} ${active ? 'inactive' : 'active'}`}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          {active ? 'Deactivate' : 'Activate'}
        </button>
      </td>
    </tr>
  )
}
