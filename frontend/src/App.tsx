import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import LoginPage from './pages/LoginPage'
import ItemsPage from './pages/ItemsPage'
import NewItemPage from './pages/NewItemPage'
import NewMovementPage from './pages/NewMovementPage'
import EditItemPage from './pages/EditItemPage'

function Protected({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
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
          path="/movement"
          element={
            <Protected>
              <NewMovementPage />
            </Protected>
          }
        />
        <Route
          path="/items/:id/edit"
          element={
            <Protected>
              <EditItemPage />
            </Protected>
          }
        />
        <Route path="*" element={<Navigate to="/items" replace />} />
      </Routes>
    </AuthProvider>
  )
}
