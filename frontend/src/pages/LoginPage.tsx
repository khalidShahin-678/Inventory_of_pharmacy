import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { preferMobile } from '../api/server'
import { useAuth } from '../auth/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // على الموبايل بنفتح على صفحة النواقص، وعلى الكمبيوتر على الأصناف
  const redirect = params.get('redirect') || (preferMobile() ? '/m' : '/items')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await login(name.trim(), password)
      navigate(redirect, { replace: true })
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'مش قادر أوصل للسيرفر')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-screen">
      <form className="card auth-card" onSubmit={onSubmit}>
        <div className="brand">
          <div className="brand-mark">Rx</div>
          <div>
            <h1>مخزن الصيدلية</h1>
            <p className="muted">سجّل دخولك علشان تبدأ</p>
          </div>
        </div>

        <label className="field">
          <span>اسم المستخدم</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="username"
            required
            autoFocus
          />
        </label>

        <label className="field">
          <span>كلمة المرور</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && <p className="alert" role="alert">{error}</p>}

        <button className="btn primary block" type="submit" disabled={busy}>
          {busy ? 'بيتم الدخول...' : 'دخول'}
        </button>

        <Link className="muted center" to="/settings">
          إعدادات السيرفر
        </Link>
      </form>
    </div>
  )
}
