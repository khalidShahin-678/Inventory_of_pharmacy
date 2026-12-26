import { useEffect, useState } from 'react'
import { api, ApiError } from '../api/client'
import type { Stats } from '../api/client'
import Shell from '../components/Shell'

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    api
      .stats()
      .then((data) => {
        if (alive) setStats(data)
      })
      .catch((e) => {
        if (alive) setError(e instanceof ApiError ? e.message : 'مش قادر أجيب الإحصاءات')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <Shell>
      <div className="page-head">
        <div>
          <h2>الإحصاءات</h2>
          <p className="muted">نظرة سريعة على المخزن والحركة</p>
        </div>
      </div>

      {error && <p className="alert">{error}</p>}

      {loading ? (
        <p className="muted center">بيتم التحميل...</p>
      ) : stats ? (
        <>
          <div className="kpi-grid">
            <div className="card kpi">
              <span className="kpi-label">إجمالي الأصناف</span>
              <span className="kpi-value">{stats.totalItems}</span>
            </div>
            <div className="card kpi">
              <span className="kpi-label">إجمالي الكميات</span>
              <span className="kpi-value">{stats.totalQuantity}</span>
            </div>
            <div className="card kpi danger">
              <span className="kpi-label">خلص من المخزن</span>
              <span className="kpi-value">{stats.outOfStock}</span>
            </div>
            <div className="card kpi warn">
              <span className="kpi-label">مخزون قليل (٥ أو أقل)</span>
              <span className="kpi-value">{stats.lowStock}</span>
            </div>
            <div className="card kpi">
              <span className="kpi-label">عدد الفواتير</span>
              <span className="kpi-value">{stats.totalInvoices}</span>
            </div>
            <div className="card kpi">
              <span className="kpi-label">حركات آخر ٧ أيام</span>
              <span className="kpi-value">{stats.movementsLast7Days}</span>
            </div>
          </div>

          <div className="two-col">
            <div className="card">
              <h3 className="card-title">أصناف محتاجة طلب</h3>
              {stats.lowStockItems.length === 0 ? (
                <p className="muted pad">مفيش أصناف كميتها قليلة.</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>الصنف</th>
                      <th>التصنيف</th>
                      <th className="num">المتبقي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.lowStockItems.map((item) => (
                      <tr key={item.id}>
                        <td className="item-name">{item.arabicName}</td>
                        <td className="muted">{item.categoryName}</td>
                        <td className="num">
                          <span className={item.quantity === 0 ? 'qty zero' : 'qty'}>
                            {item.quantity}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="card">
              <h3 className="card-title">أكتر الأصناف حركة</h3>
              {stats.topItems.length === 0 ? (
                <p className="muted pad">مفيش حركات متسجلة لسه.</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>الصنف</th>
                      <th className="num">إجمالي الحركة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.topItems.map((item) => (
                      <tr key={item.id}>
                        <td className="item-name">{item.arabicName}</td>
                        <td className="num">{item.movedQuantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      ) : null}
    </Shell>
  )
}
