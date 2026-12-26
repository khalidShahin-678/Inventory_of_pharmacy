import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'مدير',
  PHARMACIST: 'صيدلي',
  NORMAL_USER: 'مستخدم',
}

export default function Shell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand brand-btn" onClick={() => navigate('/items')}>
          <div className="brand-mark">Rx</div>
          <span>مخزن الصيدلية</span>
        </button>

        <nav className="nav">
          <NavLink to="/items" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            الأصناف
          </NavLink>
          <NavLink
            to="/movement"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            حركة مخزن
          </NavLink>
        </nav>

        <div className="topbar-user">
          <div className="user-chip">
            <span className="user-name">{user?.name}</span>
            <span className="role-badge">{ROLE_LABEL[user?.role ?? 'NORMAL_USER']}</span>
          </div>
          <button
            className="btn ghost"
            onClick={() => {
              logout()
              navigate('/login', { replace: true })
            }}
          >
            خروج
          </button>
        </div>
      </header>

      <main className="page">{children}</main>
    </div>
  )
}
