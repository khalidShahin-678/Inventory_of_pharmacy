import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import {
  BellIcon,
  BoxesIcon,
  ChartIcon,
  ChevronIcon,
  ClipboardIcon,
  InboxDownIcon,
  LogoutIcon,
  ReceiptIcon,
  SettingsIcon,
  UsersIcon,
} from './icons'

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'مدير',
  PHARMACIST: 'صيدلي',
  NORMAL_USER: 'مستخدم',
}

const COLLAPSE_KEY = 'pharmacy.sidebar.collapsed'

export default function Shell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1')

  const isAdmin = user?.role === 'ADMIN'
  const canSeeStats = isAdmin || user?.role === 'PHARMACIST'
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0')
  }, [collapsed])

  // عدد الطلبات المستنية تأكيد، عشان تبان من أي صفحة
  useEffect(() => {
    if (!canSeeStats) return undefined
    let alive = true

    const load = async () => {
      try {
        const rows = await api.pendingInvoices()
        if (alive) setPendingCount(rows.length)
      } catch {
        // السيرفر مش متاح لحظة، مش مشكلة
      }
    }

    void load()
    const timer = window.setInterval(() => {
      void load()
    }, 15000)

    return () => {
      alive = false
      window.clearInterval(timer)
    }
  }, [canSeeStats])

  const link = (to: string, label: string, icon: ReactNode, badge?: number) => (
    <NavLink
      to={to}
      className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}
      title={collapsed ? label : undefined}
    >
      <span className="side-icon">{icon}</span>
      <span className="side-label">{label}</span>
      {badge ? <span className="side-badge">{badge}</span> : null}
    </NavLink>
  )

  return (
    <div className={collapsed ? 'app-shell collapsed' : 'app-shell'}>
      <aside className="sidebar">
        <div className="sidebar-head">
          <button className="sidebar-brand" onClick={() => navigate('/items')} title="مخزن الصيدلية">
            <span className="brand-mark">Rx</span>
            <span className="side-label brand-text">مخزن الصيدلية</span>
          </button>
          <button
            className="collapse-btn"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? 'وسّع القائمة' : 'اضم القائمة'}
            title={collapsed ? 'وسّع القائمة' : 'اضم القائمة'}
          >
            <ChevronIcon />
          </button>
        </div>

        <nav className="side-nav">
          {link('/items', 'الأصناف', <BoxesIcon />)}
          {link('/shortages', 'اعمل النواقص', <ClipboardIcon />)}
          {link('/add-stock', 'إضافة إلى المخزن', <InboxDownIcon />)}
          {isAdmin && link('/users', 'المستخدمون', <UsersIcon />)}
        </nav>

        <nav className="side-nav side-nav-bottom">
          {canSeeStats && link('/pending', 'الطلبات المعلقة', <BellIcon />, pendingCount)}
          {link('/invoices', 'الفواتير', <ReceiptIcon />)}
          {canSeeStats && link('/stats', 'الإحصاءات', <ChartIcon />)}
          {link('/settings', 'إعدادات السيرفر', <SettingsIcon />)}
        </nav>

        <div className="sidebar-foot">
          <div className="side-user">
            <span className="side-avatar">{(user?.name ?? '?').slice(0, 1).toUpperCase()}</span>
            <span className="side-label">
              <span className="side-user-name">{user?.name}</span>
              <span className="side-user-role">{ROLE_LABEL[user?.role ?? 'NORMAL_USER']}</span>
            </span>
          </div>
          <button
            className="side-logout"
            onClick={() => {
              logout()
              navigate('/login', { replace: true })
            }}
            title="خروج"
          >
            <LogoutIcon />
            <span className="side-label">خروج</span>
          </button>
        </div>
      </aside>

      <main className="content">
        <div className="page">{children}</div>
      </main>
    </div>
  )
}
