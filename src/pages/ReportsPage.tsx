import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  fetchPendingReports,
  REASON_LABELS,
  resolveReport,
  type AdminReport,
} from '../lib/reportsApi'

function reporterLabel(report: AdminReport): string {
  return report.reporter.email || report.reporter.phone || `User #${report.reporter.id ?? '—'}`
}

export default function ReportsPage() {
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState<AdminReport | null>(null)

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: fetchPendingReports,
  })

  const resolveMutation = useMutation({
    mutationFn: ({
      id,
      action,
      reason,
    }: {
      id: number
      action: 'suspend' | 'dismiss'
      reason: string
    }) => resolveReport(id, action, reason),
    onSuccess: async (_report, vars) => {
      toast.success(
        vars.action === 'suspend' ? 'Provider suspended' : 'Report dismissed',
      )
      setSelected(null)
      await queryClient.invalidateQueries({ queryKey: ['admin-reports'] })
    },
    onError: () => toast.error('Could not update report'),
  })

  const rows = data ?? []

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Moderation</h2>
        <p className="mt-1 text-sm text-slate-600">
          Review pending customer reports and take action.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {isLoading ? (
            <p className="p-6 text-sm text-slate-500">Loading reports…</p>
          ) : isError ? (
            <div className="space-y-3 p-6">
              <p className="text-sm text-red-700">
                {(error as Error)?.message || 'Failed to load reports.'}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              >
                Retry
              </button>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reporter</th>
                  <th className="px-4 py-3 font-semibold">Provider</th>
                  <th className="px-4 py-3 font-semibold">Reason</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      No pending reports.
                    </td>
                  </tr>
                ) : (
                  rows.map((report) => (
                    <tr
                      key={report.id}
                      className={[
                        'cursor-pointer hover:bg-slate-50',
                        selected?.id === report.id ? 'bg-slate-50' : '',
                      ].join(' ')}
                      onClick={() => setSelected(report)}
                    >
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {reporterLabel(report)}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {report.provider.display_name ||
                          `Provider #${report.provider.id ?? '—'}`}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {REASON_LABELS[report.reason_category] ??
                          report.reason_category}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {report.created_at
                          ? new Date(report.created_at).toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                          {report.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
          {isFetching && !isLoading ? (
            <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-400">
              Updating…
            </p>
          ) : null}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          {selected == null ? (
            <p className="text-sm text-slate-500">
              Select a report to read the details and take action.
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Report #{selected.id}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {REASON_LABELS[selected.reason_category] ??
                    selected.reason_category}{' '}
                  · {reporterLabel(selected)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Provider
                </p>
                <p className="mt-1 text-sm text-slate-800">
                  {selected.provider.display_name ||
                    `Provider #${selected.provider.id ?? '—'}`}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Description
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">
                  {selected.description?.trim() || 'No details provided.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  disabled={resolveMutation.isPending}
                  aria-label={`Suspend provider for report ${selected.id}`}
                  onClick={() => {
                    if (
                      window.confirm(
                        `Suspend ${selected.provider.display_name || 'this provider'} based on this report?`,
                      )
                    ) {
                      resolveMutation.mutate({
                        id: selected.id,
                        action: 'suspend',
                        reason: 'admin_moderation_queue',
                      })
                    }
                  }}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60"
                >
                  Suspend Provider
                </button>
                <button
                  type="button"
                  disabled={resolveMutation.isPending}
                  aria-label={`Dismiss report ${selected.id}`}
                  onClick={() => {
                    resolveMutation.mutate({
                      id: selected.id,
                      action: 'dismiss',
                      reason: 'admin_moderation_queue',
                    })
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rodwork-blue disabled:opacity-60"
                >
                  Dismiss Report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
