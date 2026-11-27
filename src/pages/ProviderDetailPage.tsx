import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import toast from 'react-hot-toast'
import { Link, useParams } from 'react-router-dom'
import StateBadge from '../components/StateBadge'
import {
  fetchProvider,
  reinstateProvider,
  suspendProvider,
} from '../lib/providersApi'

export default function ProviderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-provider', id],
    queryFn: () => fetchProvider(id!),
    enabled: Boolean(id),
  })

  const suspendMutation = useMutation({
    mutationFn: () => suspendProvider(id!, 'admin_panel'),
    onSuccess: async () => {
      toast.success('Provider suspended')
      await queryClient.invalidateQueries({ queryKey: ['admin-provider', id] })
      await queryClient.invalidateQueries({ queryKey: ['admin-providers'] })
    },
    onError: () => toast.error('Could not suspend provider'),
  })

  const reinstateMutation = useMutation({
    mutationFn: () => reinstateProvider(id!, 'admin_panel'),
    onSuccess: async () => {
      toast.success('Provider reinstated')
      await queryClient.invalidateQueries({ queryKey: ['admin-provider', id] })
      await queryClient.invalidateQueries({ queryKey: ['admin-providers'] })
    },
    onError: () => toast.error('Could not reinstate provider'),
  })

  if (isLoading) {
    return <p className="text-sm text-slate-500">Loading provider…</p>
  }

  if (isError || !data) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-red-700">
          {(error as Error)?.message || 'Provider not found.'}
        </p>
        <Link to="/providers" className="text-sm text-rodwork-blue hover:underline">
          Back to providers
        </Link>
      </div>
    )
  }

  const isSuspended = data.onboarding_state === 'suspended'
  const busy = suspendMutation.isPending || reinstateMutation.isPending

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/providers"
            className="text-sm font-medium text-rodwork-blue hover:underline"
          >
            ← Providers
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {data.profile_photo_url ? (
              <img
                src={data.profile_photo_url}
                alt=""
                className="h-14 w-14 rounded-full object-cover"
                data-testid="provider-profile-photo"
              />
            ) : (
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-200 text-lg font-bold text-slate-700"
                data-testid="provider-profile-photo-placeholder"
                aria-hidden
              >
                {(data.display_name?.trim()?.[0] || 'P').toUpperCase()}
              </div>
            )}
            <h2 className="text-2xl font-semibold text-slate-900">
              {data.display_name || 'Unnamed provider'}
            </h2>
            {data.is_premium ? (
              <span
                className="rounded-full bg-amber-400 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-950"
                data-testid="premium-badge"
              >
                Premium
              </span>
            ) : null}
          </div>
          {data.business_photo_url ? (
            <div className="mt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Business photo
              </p>
              <img
                src={data.business_photo_url}
                alt=""
                className="mt-2 h-28 w-40 rounded-lg object-cover"
                data-testid="provider-business-photo"
              />
            </div>
          ) : null}
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <StateBadge state={data.onboarding_state} />
            <span className="text-sm text-slate-600">
              {data.is_mobile ? 'Mobile' : 'Workshop'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {!isSuspended ? (
            <button
              type="button"
              disabled={busy}
              aria-label={`Suspend provider ${data.display_name || id}`}
              onClick={() => {
                if (
                  window.confirm(
                    `Suspend ${data.display_name || 'this provider'}? They will leave discovery until reinstated.`,
                  )
                ) {
                  suspendMutation.mutate()
                }
              }}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60"
            >
              Suspend Provider
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              aria-label={`Reinstate provider ${data.display_name || id}`}
              onClick={() => {
                if (
                  window.confirm(
                    `Reinstate ${data.display_name || 'this provider'}? They return to details submitted.`,
                  )
                ) {
                  reinstateMutation.mutate()
                }
              }}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-60"
            >
              Reinstate Provider
            </button>
          )}
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <InfoCard title="Contact">
          <InfoRow label="Phone" value={data.user.phone} />
          <InfoRow label="Email" value={data.user.email} />
          <InfoRow label="Recovery email" value={data.user.recovery_email} />
          <InfoRow label="Account status" value={data.user.account_status} />
        </InfoCard>

        <InfoCard title="Profile">
          <InfoRow label="Profile type" value={data.profile_type} />
          <InfoRow
            label="Discoverable"
            value={data.is_discoverable ? 'Yes' : 'No'}
          />
          <InfoRow
            label="Premium"
            value={data.is_premium ? 'Yes' : 'No'}
          />
          <InfoRow
            label="Premium expires"
            value={
              data.premium_expires_at
                ? new Date(data.premium_expires_at).toLocaleString()
                : null
            }
          />
          <InfoRow
            label="Joined"
            value={
              data.created_at
                ? new Date(data.created_at).toLocaleString()
                : null
            }
          />
        </InfoCard>
      </section>

      <InfoCard title="Services">
        {data.services.length === 0 ? (
          <p className="text-sm text-slate-500">No services linked via coverage.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {data.services.map((service) => (
              <li
                key={service.id}
                className="rounded-full bg-rodwork-blue/10 px-3 py-1 text-sm text-rodwork-blue"
              >
                {service.name}
              </li>
            ))}
          </ul>
        )}
      </InfoCard>

      <InfoCard title="Coverage">
        {data.coverage_areas.length === 0 ? (
          <p className="text-sm text-slate-500">No coverage areas.</p>
        ) : (
          <ul className="space-y-3">
            {data.coverage_areas.map((area) => (
              <li
                key={area.id}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <p className="font-medium text-slate-800">
                  {area.named_area || area.area_type}
                  {!area.is_active ? (
                    <span className="ml-2 text-xs text-slate-400">(inactive)</span>
                  ) : null}
                </p>
                <p className="mt-1 text-slate-600">
                  {area.service_category?.name ?? 'All services'}
                  {area.radius_meters
                    ? ` · ${area.radius_meters}m radius`
                    : null}
                </p>
              </li>
            ))}
          </ul>
        )}
      </InfoCard>

      <InfoCard title="Active Promotions">
        {(data.promotions ?? []).filter((p) => p.is_active).length === 0 ? (
          <p className="text-sm text-slate-500">No active promotions.</p>
        ) : (
          <ul className="space-y-3" data-testid="provider-active-promotions">
            {(data.promotions ?? [])
              .filter((p) => p.is_active)
              .map((promo) => (
                <li
                  key={promo.id}
                  className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm"
                >
                  <p className="font-medium text-slate-800">
                    {promo.service_category?.name ?? 'All categories'} ·{' '}
                    {promo.status}
                  </p>
                  <p className="mt-1 text-slate-600">
                    {promo.starts_at
                      ? new Date(promo.starts_at).toLocaleString()
                      : '—'}{' '}
                    →{' '}
                    {promo.ends_at
                      ? new Date(promo.ends_at).toLocaleString()
                      : '—'}
                  </p>
                </li>
              ))}
          </ul>
        )}
      </InfoCard>

      <InfoCard title="Transactions">
        {(data.transactions ?? []).length === 0 ? (
          <p className="text-sm text-slate-500">No payment history.</p>
        ) : (
          <ul className="space-y-3" data-testid="provider-transactions">
            {(data.transactions ?? []).map((tx) => (
              <li
                key={tx.id}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <p className="font-medium text-slate-800">
                  {purposeLabel(tx.purpose)} · {tx.status}
                </p>
                <p className="mt-1 text-slate-600">
                  {tx.currency} {tx.amount} · {tx.reference}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {tx.created_at
                    ? new Date(tx.created_at).toLocaleString()
                    : '—'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </InfoCard>
    </div>
  )
}

function purposeLabel(purpose: string): string {
  if (purpose === 'promotion') {
    return 'promotion'
  }
  if (purpose === 'premium') {
    return 'premium'
  }
  return purpose
}

function InfoCard({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </h3>
      <div className="mt-3 space-y-2">{children}</div>
    </section>
  )
}

function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-900">{value || '—'}</span>
    </div>
  )
}
