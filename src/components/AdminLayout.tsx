import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

type NavItem = {
  label: string
  to: string
  /** When null, visible to any authenticated admin. */
  permission: string | null
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/', permission: null },
  { label: 'Providers', to: '/providers', permission: 'provider.suspend' },
  { label: 'Taxonomy', to: '/taxonomy', permission: 'taxonomy.manage' },
  { label: 'Reports', to: '/reports', permission: 'moderation.review' },
  { label: 'Closures', to: '/closures', permission: 'moderation.review' },
  { label: 'Staff', to: '/staff', permission: 'staff.manage' },
  { label: 'Roles', to: '/roles', permission: 'staff.manage' },
  { label: 'Plans', to: '/plans', permission: 'config.manage' },
  { label: 'Settings', to: '/settings', permission: 'settings.manage' },
]

export default function AdminLayout() {
  const { user, logout, hasPermission, isSuperAdministrator } = useAuth()
  const visibleNav = NAV_ITEMS.filter((item) => {
    if (item.permission === null) return true
    if (isSuperAdministrator) return true
    return hasPermission(item.permission)
  })

  return (
    <div className="flex min-h-svh bg-slate-100">
      <aside
        className="flex w-60 flex-col bg-rodwork-blue text-white"
        aria-label="Admin navigation"
      >
        <div className="border-b border-white/10 px-5 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rodwork-cyan">
            Rodwork
          </p>
          <p className="mt-1 text-sm text-white/80">Admin Panel</p>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary">
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                [
                  'block rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rodwork-cyan',
                  isActive
                    ? 'bg-rodwork-cyan text-rodwork-blue'
                    : 'text-white/85 hover:bg-white/10',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h1 className="text-lg font-semibold text-slate-900">Admin</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">
              {user?.name || user?.email}
            </span>
            <button
              type="button"
              onClick={logout}
              aria-label="Log out of admin panel"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rodwork-blue"
            >
              Logout
            </button>
          </div>
        </header>
        <main id="admin-main" className="flex-1 p-6" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
