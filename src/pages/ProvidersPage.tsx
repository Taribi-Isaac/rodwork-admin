import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StateBadge from '../components/StateBadge'
import { fetchProviders } from '../lib/providersApi'
import { ONBOARDING_STATE_OPTIONS } from '../types/provider'

export default function ProvidersPage() {
  const navigate = useNavigate()
  const [onboardingState, setOnboardingState] = useState('')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedSearch(search.trim()), 250)
    return () => window.clearTimeout(handle)
  }, [search])

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-providers', onboardingState, debouncedSearch],
    queryFn: () =>
      fetchProviders({
        onboarding_state: onboardingState,
        q: debouncedSearch,
      }),
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Providers</h2>
          <p className="mt-1 text-sm text-slate-600">
            Review onboarding status and manage provider accounts.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <label htmlFor="providers-search" className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Search</span>
            <input
              id="providers-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name"
              className="w-56 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-rodwork-blue focus:ring-2 focus:ring-rodwork-cyan"
            />
          </label>
          <label htmlFor="providers-onboarding-state" className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Onboarding State
            </span>
            <select
              id="providers-onboarding-state"
              value={onboardingState}
              onChange={(e) => setOnboardingState(e.target.value)}
              className="w-52 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-rodwork-blue focus:ring-2 focus:ring-rodwork-cyan"
            >
              {ONBOARDING_STATE_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <p className="p-6 text-sm text-slate-500">Loading providers…</p>
        ) : isError ? (
          <div className="space-y-3 p-6">
            <p className="text-sm text-red-700">
              {(error as Error)?.message || 'Failed to load providers.'}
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
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">State</th>
                <th className="px-4 py-3 font-semibold">Date Joined</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data?.data ?? []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No providers match these filters.
                  </td>
                </tr>
              ) : (
                data?.data.map((provider) => (
                  <tr
                    key={provider.id}
                    className="cursor-pointer hover:bg-slate-50"
                    onClick={() => navigate(`/providers/${provider.id}`)}
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {provider.display_name || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {provider.is_mobile ? 'Mobile' : 'Workshop'}
                    </td>
                    <td className="px-4 py-3">
                      <StateBadge state={provider.onboarding_state} />
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {provider.created_at
                        ? new Date(provider.created_at).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="text-sm font-medium text-rodwork-blue hover:underline"
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/providers/${provider.id}`)
                        }}
                      >
                        View
                      </button>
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
    </div>
  )
}
