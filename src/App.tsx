import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { Toaster } from 'react-hot-toast'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from './components/AdminLayout'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './contexts/AuthContext'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import PlansPage from './pages/PlansPage'
import ProviderDetailPage from './pages/ProviderDetailPage'
import ProvidersPage from './pages/ProvidersPage'
import ReportsPage from './pages/ReportsPage'
import RolesPage from './pages/RolesPage'
import ClosuresPage from './pages/ClosuresPage'
import SettingsPage from './pages/SettingsPage'
import StaffPage from './pages/StaffPage'
import TaxonomyPage from './pages/TaxonomyPage'

export default function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  )

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="providers" element={<ProvidersPage />} />
                <Route path="providers/:id" element={<ProviderDetailPage />} />
                <Route path="taxonomy" element={<TaxonomyPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="closures" element={<ClosuresPage />} />
                <Route path="staff" element={<StaffPage />} />
                <Route path="roles" element={<RolesPage />} />
                <Route path="plans" element={<PlansPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" />
      </AuthProvider>
    </QueryClientProvider>
  )
}
