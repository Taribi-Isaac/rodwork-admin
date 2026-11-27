import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  createPlan,
  fetchPlans,
  formatPlanPriceNgn,
  updatePlan,
  type Plan,
} from '../lib/plansApi'

export default function PlansPage() {
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [type, setType] = useState<'premium' | 'promotion'>('premium')
  const [priceNgn, setPriceNgn] = useState('2500')
  const [durationDays, setDurationDays] = useState('30')

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-plans'],
    queryFn: fetchPlans,
  })

  const plans = data ?? []

  const createMutation = useMutation({
    mutationFn: () => {
      const ngn = Number(priceNgn)
      const days = Number(durationDays)
      if (!Number.isFinite(ngn) || ngn <= 0) {
        throw new Error('Invalid price')
      }
      if (!Number.isFinite(days) || days < 1) {
        throw new Error('Invalid duration')
      }
      return createPlan({
        name: name.trim(),
        type,
        price: Math.round(ngn * 100),
        duration_days: Math.trunc(days),
        is_active: true,
      })
    },
    onSuccess: async () => {
      toast.success('Plan created')
      setModalOpen(false)
      setName('')
      setType('premium')
      setPriceNgn('2500')
      setDurationDays('30')
      await queryClient.invalidateQueries({ queryKey: ['admin-plans'] })
    },
    onError: () => toast.error('Could not create plan'),
  })

  const toggleMutation = useMutation({
    mutationFn: (plan: Plan) =>
      updatePlan(plan.id, { is_active: !plan.is_active }),
    onSuccess: async (plan) => {
      toast.success(plan.is_active ? 'Plan activated' : 'Plan deactivated')
      await queryClient.invalidateQueries({ queryKey: ['admin-plans'] })
    },
    onError: () => toast.error('Could not update plan'),
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Plans</h2>
          <p className="mt-1 text-sm text-slate-600">
            Manage Premium and Boost pricing (amounts stored in kobo).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="rounded-lg bg-rodwork-blue px-4 py-2 text-sm font-semibold text-white hover:bg-rodwork-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rodwork-blue"
        >
          Add Plan
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading plans…</p>
      ) : null}
      {isError ? (
        <div className="space-y-2">
          <p className="text-sm text-red-700">Could not load plans.</p>
          <button
            type="button"
            onClick={() => {
              refetch().catch(() => {})
            }}
            className="text-sm font-medium text-rodwork-blue hover:underline"
          >
            Retry
          </button>
        </div>
      ) : null}

      {!isLoading && !isError ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Name
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Type
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Price (NGN)
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Duration
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {plans.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No plans yet.
                  </td>
                </tr>
              ) : (
                plans.map((plan) => (
                  <tr key={plan.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {plan.name}
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-700">
                      {plan.type}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <div>{formatPlanPriceNgn(plan.price)}</div>
                      {plan.type === 'promotion' ? (
                        <div
                          className="mt-1 text-xs text-emerald-700"
                          data-testid={`plan-premium-price-${plan.id}`}
                        >
                          Premium (20% off):{' '}
                          {formatPlanPriceNgn(Math.round(plan.price * 0.8))}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {plan.duration_days} day
                      {plan.duration_days === 1 ? '' : 's'}
                    </td>
                    <td className="px-4 py-3">
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          role="switch"
                          aria-label={`Toggle ${plan.name}`}
                          checked={plan.is_active}
                          disabled={toggleMutation.isPending}
                          onChange={() => toggleMutation.mutate(plan)}
                          className="h-4 w-4 rounded border-slate-300 text-rodwork-blue focus:ring-rodwork-blue"
                        />
                        <span
                          className={
                            plan.is_active
                              ? 'text-emerald-700'
                              : 'text-slate-500'
                          }
                        >
                          {plan.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </label>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {modalOpen ? (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add plan"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">Add Plan</h3>
            <div className="mt-4 space-y-3">
              <label className="block text-sm">
                <span className="text-slate-600">Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  placeholder="Premium Monthly"
                />
              </label>
              <label className="block text-sm">
                <span className="text-slate-600">Type</span>
                <select
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as 'premium' | 'promotion')
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="premium">Premium</option>
                  <option value="promotion">Promotion</option>
                </select>
              </label>
              <label className="block text-sm">
                <span className="text-slate-600">Price (NGN)</span>
                <input
                  type="number"
                  min={1}
                  step="1"
                  value={priceNgn}
                  onChange={(e) => setPriceNgn(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                <span className="text-slate-600">Duration (days)</span>
                <input
                  type="number"
                  min={1}
                  step="1"
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  createMutation.isPending ||
                  name.trim() === '' ||
                  !Number.isFinite(Number(priceNgn))
                }
                onClick={() => createMutation.mutate()}
                className="rounded-lg bg-rodwork-blue px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {createMutation.isPending ? 'Saving…' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
