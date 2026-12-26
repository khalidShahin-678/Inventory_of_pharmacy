import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from '../api/client'
import type { InvoiceSummary, RecordProblem } from '../api/client'
import Shell from '../components/Shell'
import { formatDateTime } from '../lib/format'

export default function PendingPage() {
  const [rows, setRows] = useState<InvoiceSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [problems, setProblems] = useState<{ id: number; rows: RecordProblem[] } | null>(null)

  const load = useCallback(async () => {
    try {
      const data = await api.pendingInvoices()
      setRows(data)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'مش قادر أجيب الطلبات')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
    const timer = window.setInterval(() => {
      void load()
    }, 5000)
    return () => window.clearInterval(timer)
  }, [load])

  async function act(id: number, action: 'confirm' | 'reject') {
    setBusyId(id)
    setError(null)
    setFlash(null)
    setProblems(null)
    try {
      if (action === 'confirm') {
        await api.confirmInvoice(id)
        setFlash(`الطلب رقم ${id} اتأكد، والكميات اتخصمت من المخزن.`)
      } else {
        await api.rejectInvoice(id)
        setFlash(`الطلب رقم ${id} اترفض، ومفيش أي تغيير في المخزن.`)
      }
      await load()
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message)
        if (e.recordProblems.length > 0) setProblems({ id, rows: e.recordProblems })
      } else {
        setError('حصل خطأ، جرّب تاني')
      }
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Shell>
      <div className="page-head">
        <div>
          <h2>الطلبات المعلقة</h2>
          <p className="muted">
            طلبات السحب اللي جاية من الموبايل، مستنية تأكيدك. الصفحة بتتحدث لوحدها كل ٥ ثواني.
          </p>
        </div>
      </div>

      {flash && <p className="success">{flash}</p>}
      {error && <p className="alert">{error}</p>}

      {problems && (
        <div className="card problems-card">
          <h3 className="card-title">الطلب رقم {problems.id} مش قادر يتأكد</h3>
          <ul className="problems-list">
            {problems.rows.map((problem, index) => (
              <li key={index}>
                <strong>{problem.itemName ?? `صنف #${problem.itemId}`}</strong>: المطلوب{' '}
                {problem.requested} والمتاح {problem.available}
              </li>
            ))}
          </ul>
          <p className="muted">ارفض الطلب واعمله من جديد بالكمية المتاحة.</p>
        </div>
      )}

      {loading ? (
        <p className="muted center">بيتم التحميل...</p>
      ) : rows.length === 0 ? (
        <div className="card empty">
          <p>مفيش طلبات مستنية دلوقتي.</p>
          <p className="muted">أي طلب يتعمل من الموبايل هيظهر هنا لوحده.</p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>رقم الطلب</th>
                <th>النوع</th>
                <th>اللي طلبها</th>
                <th>الوقت</th>
                <th className="num">السطور</th>
                <th className="num">إجمالي الكمية</th>
                <th className="num">قرار</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="mono">#{invoice.id}</td>
                  <td>
                    <span className="tag">{invoice.type}</span>
                  </td>
                  <td>{invoice.userName}</td>
                  <td className="muted">{formatDateTime(invoice.createdAt)}</td>
                  <td className="num">{invoice.lineCount}</td>
                  <td className="num">{invoice.totalQuantity}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="btn primary small"
                        onClick={() => act(invoice.id, 'confirm')}
                        disabled={busyId === invoice.id}
                      >
                        تأكيد
                      </button>
                      <button
                        className="btn ghost small"
                        onClick={() => act(invoice.id, 'reject')}
                        disabled={busyId === invoice.id}
                      >
                        رفض
                      </button>
                    </div>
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
