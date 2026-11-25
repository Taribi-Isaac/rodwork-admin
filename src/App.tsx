import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from './components/AdminLayout'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './contexts/AuthContext'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route
                path="providers"
                element={<Placeholder title="Providers" />}
              />
              <Route
                path="taxonomy"
                element={<Placeholder title="Taxonomy" />}
              />
              <Route path="reports" element={<Placeholder title="Reports" />} />
              <Route path="staff" element={<Placeholder title="Staff" />} />
              <Route
                path="settings"
                element={<Placeholder title="Settings" />}
              />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

function Placeholder({ title }: { title: string }) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">Coming soon.</p>
    </div>
  )
}
