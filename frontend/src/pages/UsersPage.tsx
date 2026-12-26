import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { api, ApiError } from '../api/client'
import type { Role, UserRow } from '../api/client'
import Shell from '../components/Shell'
import { useAuth } from '../auth/AuthContext'
import { formatDate } from '../lib/format'

const ROLES: { value: Role; label: string }[] = [
  { value: 'ADMIN', label: 'مدير' },
  { value: 'PHARMACIST', label: 'صيدلي' },
  { value: 'NORMAL_USER', label: 'مستخدم' },
]

export default function UsersPage() {
  const { user } = useAuth()
  const [users, setUsers] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('NORMAL_USER')
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function load() {
    setLoading(true)
    api
      .users()
      .then(setUsers)
      .catch((e) => setError(e instanceof ApiError ? e.message : 'مش قادر أجيب المستخدمين'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  function resetForm() {
    setEditingId(null)
    setName('')
    setPassword('')
    setRole('NORMAL_USER')
    setFormError(null)
  }

  function startEdit(row: UserRow) {
    setEditingId(row.id)
    setName(row.name)
    setPassword('')
    setRole(row.role)
    setFormError(null)
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)
    setBusy(true)
    try {
      if (editingId === null) {
        await api.createUser({ name: name.trim(), password, role })
      } else {
        await api.updateUser(editingId, { name: name.trim(), password, role })
      }
      resetForm()
      load()
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'مش قادر أوصل للسيرفر')
    } finally {
      setBusy(false)
    }
  }

  const isEditing = editingId !== null

  return (
    <Shell>
      <div className="page-head">
        <div>
          <h2>المستخدمون</h2>
          <p className="muted">إنشاء المستخدمين وتعديل الأدوار للأدمن بس</p>
        </div>
      </div>

      {error && <p className="alert">{error}</p>}

      <form className="card form-card" onSubmit={onSubmit}>
        <h3 className="form-title">{isEditing ? 'تعديل مستخدم' : 'مستخدم جديد'}</h3>

        <div className="grid-3">
          <label className="field">
            <span>اسم المستخدم</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>

          <label className="field">
            <span>{isEditing ? 'باسورد جديد (اختياري)' : 'كلمة المرور'}</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={isEditing ? undefined : 8}
              required={!isEditing}
              placeholder={isEditing ? 'سيبه فاضي لو مش هتغيّره' : ''}
            />
          </label>

          <label className="field">
            <span>الدور</span>
            <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {ROLES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {formError && <p className="alert">{formError}</p>}

        <div className="form-actions">
          <button className="btn primary" type="submit" disabled={busy}>
            {busy ? 'بيتم الحفظ...' : isEditing ? 'حفظ التعديلات' : 'إنشاء المستخدم'}
          </button>
          {isEditing && (
            <button className="btn ghost" type="button" onClick={resetForm}>
              إلغاء التعديل
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="muted center">بيتم التحميل...</p>
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>الدور</th>
                <th>تاريخ الانضمام</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((row) => (
                <tr key={row.id}>
                  <td className="item-name">
                    {row.name}
                    {row.id === user?.id && <span className="you-badge">أنت</span>}
                  </td>
                  <td>
                    <span className={row.role === 'ADMIN' ? 'tag admin' : 'tag'}>
                      {ROLES.find((option) => option.value === row.role)?.label ?? row.role}
                    </span>
                  </td>
                  <td className="muted">{formatDate(row.joinedAt)}</td>
                  <td className="row-action">
                    <button className="btn ghost small" onClick={() => startEdit(row)}>
                      تعديل
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Shell>
  )
}
