import { useQuery } from '@tanstack/react-query'
import { fetchDashboard } from '../lib/dashboardApi'

const CARDS: {
  key: keyof Awaited<ReturnType<typeof fetchDashboard>>
  label: string
  accent: string
}[] = [
  {
    key: 'total_customers',
    label: 'Customers',
    accent: 'from-sky-500 to-cyan-400',
  },
  {
    key: 'total_providers',
    label: 'Providers',
    accent: 'from-indigo-500 to-blue-400',
  },
  {
    key: 'active_providers',
    label: 'Active Providers',
    accent: 'from-emerald-500 to-teal-400',
  },
  {
    key: 'pending_reports',
    label: 'Pending Reports',
    accent: 'from-amber-500 to-orange-400',
  },
  {
    key: 'total_reviews',
    label: 'Reviews',
    accent: 'from-violet-500 to-fuchsia-400',
  },
  {
    key: 'pending_closures',
    label: 'Pending Closures',
    accent: 'from-rose-500 to-red-400',
  },
]

export default function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: fetchDashboard,
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-600">
          Snapshot of marketplace activity across Rodwork.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading stats…</p>
      ) : isError ? (
        <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-red-700">
            {(error as Error)?.message || 'Failed to load dashboard.'}
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {CARDS.map((card) => (
            <div
              key={card.key}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className={`h-1.5 bg-gradient-to-r ${card.accent}`} />
              <div className="px-5 py-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900">
                  {(data?.[card.key] ?? 0).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
