import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Item, RecordProblem } from '../api/client'
import Shell from '../components/Shell'
import ItemPickerModal from '../components/ItemPickerModal'
import ScanNotice from '../components/ScanNotice'
import { PlusIcon, TrashIcon } from '../components/icons'
import { useBarcodeScan } from '../lib/useBarcodeScan'

interface Line {
  item: Item
  quantity: number
}

export default function AddStockPage() {
  const navigate = useNavigate()
  const [type, setType] = useState('')
  const [items, setItems] = useState<Item[]>([])
  const [lines, setLines] = useState<Line[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [problems, setProblems] = useState<Record<number, RecordProblem>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [flashId, setFlashId] = useState<number | null>(null)
  const [scanNotice, setScanNotice] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    api
      .items()
      .then((data) => {
        if (alive) setItems(data)
      })
      .catch(() => {
        if (alive) setError('مش قادر أجيب الأصناف')
      })
    return () => {
      alive = false
    }
  }, [])

  const total = useMemo(() => lines.reduce((sum, line) => sum + line.quantity, 0), [lines])

  function addItem(item: Item, quantity: number) {
    setProblems({})
    setLines((current) => {
      const existing = current.findIndex((line) => line.item.id === item.id)
      if (existing === -1) return [...current, { item, quantity }]
      const next = [...current]
      next[existing] = { ...next[existing], quantity: next[existing].quantity + quantity }
      return next
    })
    setPickerOpen(false)
  }

  function flash(id: number) {
    setFlashId(id)
    window.setTimeout(() => setFlashId((current) => (current === id ? null : current)), 1200)
  }

  async function handleScan(raw: string) {
    const code = raw.trim()
    let found = items.find((item) => (item.barcode ?? '').trim() === code)

    if (!found) {
      try {
        const fresh = await api.items()
        setItems(fresh)
        found = fresh.find((item) => (item.barcode ?? '').trim() === code)
      } catch {
        // مش قادر أتأكد من السيرفر، هنقول مش موجود
      }
    }

    if (!found) {
      setScanNotice(code)
      return
    }

    const item = found
    const existed = lines.some((line) => line.item.id === item.id)
    addItem(item, 1)
    if (existed) flash(item.id)
  }

  useBarcodeScan((code) => {
    void handleScan(code)
  })

  function setQuantity(index: number, value: string) {
    const quantity = Number(value)
    setLines((current) =>
      current.map((line, i) =>
        i === index ? { ...line, quantity: Number.isFinite(quantity) ? quantity : 0 } : line,
      ),
    )
  }

  function removeLine(index: number) {
    setProblems({})
    setLines((current) => current.filter((_, i) => i !== index))
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setProblems({})

    if (lines.length === 0) {
      setError('ضيف صنف واحد على الأقل')
      return
    }
    if (lines.some((line) => line.quantity <= 0)) {
      setError('كل سطر لازم تكون كميته أكبر من صفر')
      return
    }

    setBusy(true)
    try {
      const result = await api.createInvoice('add', {
        type: type.trim() === '' ? null : type.trim(),
        records: lines.map((line) => ({ itemId: line.item.id, quantity: line.quantity })),
      })
      navigate('/invoices', {
        replace: true,
        state: { flash: `تم تسجيل الإضافة في الفاتورة رقم ${result.id}` },
      })
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message)
        const byPosition: Record<number, RecordProblem> = {}
        e.recordProblems.forEach((problem) => {
          byPosition[problem.position - 1] = problem
        })
        setProblems(byPosition)
      } else {
        setError('مش قادر أوصل للسيرفر')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <div className="page-head">
        <div>
          <h2>إضافة إلى المخزن</h2>
          <p className="muted">
            سجّل استلام أصناف، أو اضرب الباركود بالسكانر وبيتضاف بكمية ١
          </p>
        </div>
        <button className="btn ghost" onClick={() => navigate('/invoices')}>
          رجوع
        </button>
      </div>

      <form className="card form-card" onSubmit={onSubmit}>
        <label className="field">
          <span>نوع الفاتورة (اختياري)</span>
          <input
            value={type}
            onChange={(event) => setType(event.target.value)}
            placeholder="شراء"
          />
        </label>

        <div className="basket-head">
          <h3 className="basket-title">
            أصناف الفاتورة <span className="basket-count">{lines.length}</span>
          </h3>
          <button type="button" className="btn primary" onClick={() => setPickerOpen(true)}>
            <PlusIcon />
            أضف صنف
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="basket-empty">
            <p className="muted">مفيش أصناف في الفاتورة لسه.</p>
            <button type="button" className="btn ghost" onClick={() => setPickerOpen(true)}>
              ابدأ بإضافة صنف
            </button>
          </div>
        ) : (
          <div className="basket">
            {lines.map((line, index) => {
              const problem = problems[index]
              const after = line.item.quantity + line.quantity
              return (
                <div
                  key={line.item.id}
                  className={[
                    'basket-row',
                    problem ? 'has-error' : '',
                    flashId === line.item.id ? 'flash' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="basket-item">
                    <div className="item-name">{line.item.arabicName}</div>
                    <div className="item-sub">
                      {line.item.englishName} · <span className="tag">{line.item.categoryName}</span>
                    </div>
                  </div>

                  <input
                    className="basket-qty"
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(event) => setQuantity(index, event.target.value)}
                    aria-label={`كمية ${line.item.arabicName}`}
                  />

                  <div className="basket-after">
                    {problem ? (
                      <span className="line-error">{problem.message}</span>
                    ) : (
                      <span className="muted">
                        المتاح {line.item.quantity}، وبعد الحركة {after}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeLine(index)}
                    aria-label="احذف الصنف"
                  >
                    <TrashIcon />
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}

        <div className="form-actions">
          <button className="btn primary" type="submit" disabled={busy}>
            {busy ? 'بيتم التسجيل...' : 'سجّل الإضافة'}
          </button>
          <span className="muted total-hint">
            {lines.length} صنف، إجمالي الكمية {total}
          </span>
        </div>
      </form>

      <ItemPickerModal
        open={pickerOpen}
        items={items}
        onClose={() => setPickerOpen(false)}
        onAdd={addItem}
      />

      <ScanNotice code={scanNotice} onClose={() => setScanNotice(null)} />
    </Shell>
  )
}
