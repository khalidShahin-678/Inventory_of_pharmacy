import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { InvoiceResult } from '../api/client'
import Shell from '../components/Shell'
import { formatDateTime } from '../lib/format'

export default function InvoiceDetailPage() {
  const { id } = useParams()
  const invoiceId = Number(id)
  const navigate = useNavigate()
  const [invoice, setInvoice] = useState<InvoiceResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    api
      .invoice(invoiceId)
      .then((data) => {
        if (alive) setInvoice(data)
      })
      .catch((e) => {
        if (alive) setError(e instanceof ApiError ? e.message : 'مش قادر أجيب الفاتورة')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [invoiceId])

  return (
    <Shell>
      <div className="page-head">
        <div>
          <h2>فاتورة #{invoiceId}</h2>
          {invoice && (
            <p className="muted">
              {invoice.type} · {invoice.userName} · {formatDateTime(invoice.createdAt)}
            </p>
          )}
        </div>
        <button className="btn ghost" onClick={() => navigate('/invoices')}>
          رجوع
        </button>
      </div>

      {error && <p className="alert">{error}</p>}

      {loading ? (
        <p className="muted center">بيتم التحميل...</p>
      ) : invoice ? (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>الصنف</th>
                <th className="num">الكمية</th>
                <th className="num">قبل</th>
                <th className="num">بعد</th>
              </tr>
            </thead>
            <tbody>
              {invoice.records.map((record) => (
                <tr key={record.id}>
                  <td>
                    <div className="item-name">{record.arabicName}</div>
                    <div className="item-sub">{record.englishName}</div>
                  </td>
                  <td className="num">{record.quantity}</td>
                  <td className="num muted">{record.qtyBefore}</td>
                  <td className="num">
                    <span className="qty">{record.qtyAfter}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </Shell>
  )
}
