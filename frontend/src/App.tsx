import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import LoginPage from './pages/LoginPage'
import ItemsPage from './pages/ItemsPage'
import NewItemPage from './pages/NewItemPage'
import ShortagesPage from './pages/ShortagesPage'
import AddStockPage from './pages/AddStockPage'
import EditItemPage from './pages/EditItemPage'
import UsersPage from './pages/UsersPage'
import InvoicesPage from './pages/InvoicesPage'
import InvoiceDetailPage from './pages/InvoiceDetailPage'
import StatsPage from './pages/StatsPage'
import PendingPage from './pages/PendingPage'
import MobileShortagesPage from './pages/MobileShortagesPage'
import SettingsPage from './pages/SettingsPage'
import { getServerUrl, isNativeApp, preferMobile } from './api/server'

function RequireRole({ roles, children }: { roles: string[]; children: React.ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user)
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  if (!roles.includes(user.role)) return <Navigate to="/items" replace />
  return <>{children}</>
}

/**
 * أول مرة يتفتح التطبيق على الموبايل: مفيش عنوان سيرفر محفوظ،
 * فبنوديه صفحة الإعدادات على طول، لأن مفيش بروكسي زي المتصفح.
 */
function NativeServerGate() {
  const navigate = useNavigate()
  useEffect(() => {
    if (isNativeApp() && !getServerUrl()) navigate('/settings', { replace: true })
  }, [navigate])
  return null
}

function Protected({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user)
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  return <>{children}</>
}

export default function App() {
  return (
    <AuthProvider>
      <NativeServerGate />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        {/* إعدادات السيرفر مفتوحة قبل الدخول كمان، لأن العنوان الغلط بيمنع الدخول أصلاً */}
        <Route path="/settings" element={<SettingsPage />} />
        <Route
          path="/items"
          element={
            <Protected>
              <ItemsPage />
            </Protected>
          }
        />
        <Route
          path="/items/new"
          element={
            <Protected>
              <NewItemPage />
            </Protected>
          }
        />
        <Route
          path="/shortages"
          element={
            <Protected>
              <ShortagesPage />
            </Protected>
          }
        />
        <Route
          path="/add-stock"
          element={
            <Protected>
              <AddStockPage />
            </Protected>
          }
        />
        <Route path="/movement" element={<Navigate to="/shortages" replace />} />
        <Route
          path="/items/:id/edit"
          element={
            <Protected>
              <EditItemPage />
            </Protected>
          }
        />
        <Route
          path="/invoices"
          element={
            <Protected>
              <InvoicesPage />
            </Protected>
          }
        />
        <Route
          path="/invoices/:id"
          element={
            <Protected>
              <InvoiceDetailPage />
            </Protected>
          }
        />
        <Route
          path="/pending"
          element={
            <RequireRole roles={['ADMIN', 'PHARMACIST']}>
              <PendingPage />
            </RequireRole>
          }
        />
        <Route
          path="/m"
          element={
            <Protected>
              <MobileShortagesPage />
            </Protected>
          }
        />
        <Route
          path="/stats"
          element={
            <RequireRole roles={['ADMIN', 'PHARMACIST']}>
              <StatsPage />
            </RequireRole>
          }
        />
        <Route
          path="/users"
          element={
            <RequireRole roles={['ADMIN']}>
              <UsersPage />
            </RequireRole>
          }
        />
        <Route path="*" element={<Navigate to={preferMobile() ? '/m' : '/items'} replace />} />
      </Routes>
    </AuthProvider>
  )
}
