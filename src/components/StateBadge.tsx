const STATE_STYLES: Record<string, string> = {
  registered: 'bg-slate-100 text-slate-700',
  phone_verified: 'bg-sky-100 text-sky-800',
  details_submitted: 'bg-amber-100 text-amber-800',
  recovery_email_verified: 'bg-indigo-100 text-indigo-800',
  discoverable: 'bg-emerald-100 text-emerald-800',
  suspended: 'bg-red-100 text-red-800',
  closed: 'bg-zinc-200 text-zinc-700',
}

function labelFor(state: string): string {
  return state
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export default function StateBadge({ state }: { state: string }) {
  const style = STATE_STYLES[state] ?? 'bg-slate-100 text-slate-700'
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {labelFor(state)}
    </span>
  )
}
