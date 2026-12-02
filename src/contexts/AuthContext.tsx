import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { api, getStoredToken, setStoredToken } from '../lib/api'

export type AdminUser = {
  id: number
  name?: string | null
  email: string
  phone: string | null
  account_status: string
  roles: string[]
}

type PermissionsPayload = {
  roles: string[]
  permissions: string[]
  is_super_administrator: boolean
}

type AuthContextValue = {
  user: AdminUser | null
  token: string | null
  permissions: string[]
  isSuperAdministrator: boolean
  isAuthenticated: boolean
  isLoading: boolean
  hasPermission: (permission: string) => boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const USER_KEY = 'rodwork_admin_user'
const PERMS_KEY = 'rodwork_admin_permissions'

function readStoredUser(): AdminUser | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AdminUser
  } catch {
    return null
  }
}

function writeStoredUser(user: AdminUser | null): void {
  if (user === null) {
    localStorage.removeItem(USER_KEY)
    return
  }
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

function readStoredPermissions(): PermissionsPayload | null {
  const raw = localStorage.getItem(PERMS_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as PermissionsPayload
  } catch {
    return null
  }
}

function writeStoredPermissions(payload: PermissionsPayload | null): void {
  if (payload === null) {
    localStorage.removeItem(PERMS_KEY)
    return
  }
  localStorage.setItem(PERMS_KEY, JSON.stringify(payload))
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [permissions, setPermissions] = useState<string[]>([])
  const [isSuperAdministrator, setIsSuperAdministrator] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const applyPermissions = useCallback((payload: PermissionsPayload) => {
    setPermissions(payload.permissions)
    setIsSuperAdministrator(payload.is_super_administrator)
    writeStoredPermissions(payload)
    if (payload.roles.length > 0) {
      setUser((prev) => {
        if (!prev) return prev
        const next = { ...prev, roles: payload.roles }
        writeStoredUser(next)
        return next
      })
    }
  }, [])

  const loadPermissions = useCallback(async () => {
    const { data } = await api.get<PermissionsPayload>('/admin/me/permissions')
    applyPermissions(data)
    return data
  }, [applyPermissions])

  useEffect(() => {
    const storedToken = getStoredToken()
    const storedUser = readStoredUser()
    const storedPerms = readStoredPermissions()
    setToken(storedToken)
    setUser(storedToken ? storedUser : null)
    if (storedToken && storedPerms) {
      setPermissions(storedPerms.permissions)
      setIsSuperAdministrator(storedPerms.is_super_administrator)
    }

    if (!storedToken) {
      setIsLoading(false)
      return
    }

    void loadPermissions()
      .catch(() => {
        setStoredToken(null)
        writeStoredUser(null)
        writeStoredPermissions(null)
        setToken(null)
        setUser(null)
        setPermissions([])
        setIsSuperAdministrator(false)
      })
      .finally(() => setIsLoading(false))
  }, [loadPermissions])

  const login = useCallback(
    async (email: string, password: string) => {
      // Sanctum CSRF cookie (path is outside /api — override axios baseURL)
      await api.get('/sanctum/csrf-cookie', {
        baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
      })
      const { data } = await api.post<{ token: string; user: AdminUser }>(
        '/admin/login',
        { email, password },
      )
      setStoredToken(data.token)
      writeStoredUser(data.user)
      setToken(data.token)
      setUser(data.user)
      await loadPermissions()
    },
    [loadPermissions],
  )

  const logout = useCallback(() => {
    setStoredToken(null)
    writeStoredUser(null)
    writeStoredPermissions(null)
    setToken(null)
    setUser(null)
    setPermissions([])
    setIsSuperAdministrator(false)
  }, [])

  const hasPermission = useCallback(
    (permission: string) => {
      if (isSuperAdministrator) return true
      return permissions.includes(permission)
    },
    [isSuperAdministrator, permissions],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      permissions,
      isSuperAdministrator,
      isAuthenticated: Boolean(token),
      isLoading,
      hasPermission,
      login,
      logout,
    }),
    [
      user,
      token,
      permissions,
      isSuperAdministrator,
      isLoading,
      hasPermission,
      login,
      logout,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
