import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  cancelClosure,
  fetchClosures,
  forceClose,
  type PendingClosure,
} from '../lib/closuresApi'

export default function ClosuresPage() {
  const queryClient = useQueryClient()
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-closures'],
    queryFn: fetchClosures,
  })

  const cancelMutation = useMutation({
    mutationFn: (id: number) => cancelClosure(id),
    onSuccess: async () => {
      toast.success('Closure cancelled')
      await queryClient.invalidateQueries({ queryKey: ['admin-closures'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
    onError: () => toast.error('Could not cancel closure'),
  })

  const forceMutation = useMutation({
    mutationFn: (id: number) => forceClose(id),
    onSuccess: async () => {
      toast.success('Account force-closed')
      await queryClient.invalidateQueries({ queryKey: ['admin-closures'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
    onError: () => toast.error('Could not force-close account'),
  })

  const rows: PendingClosure[] = data?.pending ?? []
  const analytics = data?.analytics

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Account Closures</h2>
        <p className="mt-1 text-sm text-slate-600">
          Pending 30-day grace closures and reason breakdown.
        </p>
      </div>

      {analytics ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Pending" value={analytics.pending_total} />
          <StatCard label="Hard-closed (all time)" value={analytics.closed_total} />
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Reasons
            </p>
            <ul className="mt-2 space-y-1 text-sm text-slate-700">
              {Object.keys(analytics.reason_breakdown).length === 0 ? (
                <li>No pending reasons</li>
              ) : (
                Object.entries(analytics.reason_breakdown).map(([reason, total]) => (
                  <li key={reason}>
                    {reason}: <strong>{total}</strong>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <p className="p-6 text-sm text-slate-500">Loading closures…</p>
        ) : isError ? (
          <div className="space-y-3 p-6">
            <p className="text-sm text-red-700">
              {(error as Error)?.message || 'Failed to load closures.'}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            >
              Retry
            </button>
          </div>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-slate-500" data-testid="closures-empty">
            No pending closures.
          </p>
        ) : (
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Reason</th>
                <th className="px-4 py-3 font-semibold">Requested</th>
                <th className="px-4 py-3 font-semibold">Days left</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {row.name || `User #${row.id}`}
                    </div>
                    <div className="text-xs text-slate-500">{row.phone_masked}</div>
                  </td>
                  <td className="px-4 py-3 capitalize">{row.role}</td>
                  <td className="px-4 py-3">{row.reason || '—'}</td>
                  <td className="px-4 py-3">
                    {row.closure_requested_at
                      ? new Date(row.closure_requested_at).toLocaleDateString()
                      : '—'}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{row.days_remaining ?? '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium"
                        onClick={() => cancelMutation.mutate(row.id)}
                      >
                        Cancel Closure
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-red-300 px-2.5 py-1 text-xs font-medium text-red-700"
                        onClick={() => {
                          if (
                            window.confirm(
                              'Force-close this account immediately? PII will be anonymized.',
                            )
                          ) {
                            forceMutation.mutate(row.id)
                          }
                        }}
                      >
                        Force Close
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
        {value.toLocaleString()}
      </p>
    </div>
  )
}
