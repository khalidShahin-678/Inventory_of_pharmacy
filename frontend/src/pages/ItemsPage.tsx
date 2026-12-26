import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Item } from '../api/client'
import Shell from '../components/Shell'
import { useAuth } from '../auth/AuthContext'

export default function ItemsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const flash = (location.state as { flash?: string } | null)?.flash ?? null
  const { user } = useAuth()
  const canEdit = user?.role === 'ADMIN' || user?.role === 'PHARMACIST' 
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    let alive = true
    api
      .items()
      .then((data) => {
        if (alive) setItems(data)
      })
      .catch((e) => {
        if (alive) setError(e instanceof ApiError ? e.message : 'مش قادر أجيب الأصناف')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.arabicName.toLowerCase().includes(q) ||
        item.englishName.toLowerCase().includes(q) ||
        (item.barcode ?? '').includes(q) ||
        item.categoryName.toLowerCase().includes(q),
    )
  }, [items, search])

  return (
    <Shell>
      <div className="page-head">
        <div>
          <h2>الأصناف</h2>
          <p className="muted">{items.length} صنف في المخزن</p>
        </div>
        <div className="head-actions">
          <button className="btn ghost" onClick={() => navigate('/shortages')}>
            اعمل النواقص
          </button>
          <button className="btn primary" onClick={() => navigate('/items/new')}>
            + صنف جديد
          </button>
        </div>
      </div>

      {flash && <p className="success">{flash}</p>}

      <div className="toolbar">
        <input
          className="search"
          placeholder="دوّر بالاسم أو الباركود أو التصنيف"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <p className="alert">{error}</p>}

      {loading ? (
        <p className="muted center">بيتم التحميل...</p>
      ) : filtered.length === 0 ? (
        <div className="card empty">
          <p>{items.length === 0 ? 'المخزن فاضي لسه.' : 'مفيش نتايج للبحث ده.'}</p>
          {items.length === 0 && (
            <button className="btn primary" onClick={() => navigate('/items/new')}>
              ضيف أول صنف
            </button>
          )}
        </div>
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>الصنف</th>
                <th>الباركود</th>
                <th>التصنيف</th>
                <th className="num">الكمية</th>
                <th>أضافه</th>
                {canEdit && <th />}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="item-name">{item.arabicName}</div>
                    <div className="item-sub">{item.englishName}</div>
                  </td>
                  <td className="mono">{item.barcode ?? '-'}</td>
                  <td>
                    <span className="tag">{item.categoryName}</span>
                  </td>
                  <td className="num">
                    <span className={item.quantity === 0 ? 'qty zero' : 'qty'}>
                      {item.quantity}
                    </span>
                  </td>
                  <td className="muted">{item.createdByName ?? 'غير معروف'}</td>
                  {canEdit && (
                    <td className="row-action">
                      <button className="btn ghost small" onClick={() => navigate(`/items/${item.id}/edit`)}>
                        تعديل
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Shell>
  )
}
