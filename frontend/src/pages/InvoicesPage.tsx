import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { InvoiceSummary } from '../api/client'
import Shell from '../components/Shell'
import { formatDateTime } from '../lib/format'

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'معلقة',
  CONFIRMED: 'مؤكدة',
  REJECTED: 'مرفوضة',
}

export default function InvoicesPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const flash = (location.state as { flash?: string } | null)?.flash ?? null
  const [invoices, setInvoices] = useState<InvoiceSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    api
      .invoices()
      .then((data) => {
        if (alive) setInvoices(data)
      })
      .catch((e) => {
        if (alive) setError(e instanceof ApiError ? e.message : 'مش قادر أجيب الفواتير')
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
          <h2>الفواتير</h2>
          <p className="muted">كل حركة مخزن اتسجلت، الأحدث الأول</p>
        </div>
        <div className="head-actions">
          <button className="btn ghost" onClick={() => navigate('/add-stock')}>
            إضافة إلى المخزن
          </button>
          <button className="btn primary" onClick={() => navigate('/shortages')}>
            + اعمل النواقص
          </button>
        </div>
      </div>

      {flash && <p className="success">{flash}</p>}
      {error && <p className="alert">{error}</p>}

      {loading ? (
        <p className="muted center">بيتم التحميل...</p>
      ) : invoices.length === 0 ? (
        <div className="card empty">
          <p>مفيش حركات متسجلة لسه.</p>
          <button className="btn primary" onClick={() => navigate('/shortages')}>
            اعمل أول نواقص
          </button>
        </div>
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>رقم الفاتورة</th>
                <th>النوع</th>
                <th>الحالة</th>
                <th>اللي عملها</th>
                <th>التاريخ</th>
                <th className="num">السطور</th>
                <th className="num">إجمالي الكمية</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="clickable"
                  onClick={() => navigate(`/invoices/${invoice.id}`)}
                >
                  <td className="mono">#{invoice.id}</td>
                  <td>
                    <span className="tag">{invoice.type}</span>
                  </td>
                  <td>
                    <span className={`tag ${invoice.status.toLowerCase()}`}>
                      {STATUS_LABEL[invoice.status]}
                    </span>
                  </td>
                  <td>{invoice.userName}</td>
                  <td className="muted">{formatDateTime(invoice.createdAt)}</td>
                  <td className="num">{invoice.lineCount}</td>
                  <td className="num">{invoice.totalQuantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Shell>
  )
}
