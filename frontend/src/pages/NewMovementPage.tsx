import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Item, RecordProblem } from '../api/client'
import Shell from '../components/Shell'
import ItemPickerModal from '../components/ItemPickerModal'
import { PlusIcon, TrashIcon } from '../components/icons'

type Mode = 'withdraw' | 'add'

interface Line {
  item: Item
  quantity: number
}

export default function NewMovementPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('withdraw')
  const [type, setType] = useState('')
  const [items, setItems] = useState<Item[]>([])
  const [lines, setLines] = useState<Line[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [problems, setProblems] = useState<Record<number, RecordProblem>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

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

  const isWithdraw = mode === 'withdraw'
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
      const result = await api.createInvoice(mode, {
        type: type.trim() === '' ? null : type.trim(),
        records: lines.map((line) => ({ itemId: line.item.id, quantity: line.quantity })),
      })
      navigate('/invoices', {
        replace: true,
        state: {
          flash:
            mode === 'withdraw'
              ? `تم تسجيل السحب في الفاتورة رقم ${result.id}`
              : `تم تسجيل الإضافة في الفاتورة رقم ${result.id}`,
        },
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
          <h2>حركة مخزن</h2>
          <p className="muted">سحب أو إضافة أكتر من صنف في فاتورة واحدة</p>
        </div>
        <button className="btn ghost" onClick={() => navigate('/invoices')}>
          رجوع
        </button>
      </div>

      <form className="card form-card" onSubmit={onSubmit}>
        <div className="segmented">
          <button
            type="button"
            className={isWithdraw ? 'seg active' : 'seg'}
            onClick={() => setMode('withdraw')}
          >
            سحب من المخزن
          </button>
          <button
            type="button"
            className={!isWithdraw ? 'seg active' : 'seg'}
            onClick={() => setMode('add')}
          >
            إضافة للمخزن
          </button>
        </div>

        <label className="field">
          <span>نوع الفاتورة (اختياري)</span>
          <input
            value={type}
            onChange={(event) => setType(event.target.value)}
            placeholder={isWithdraw ? 'بيع' : 'شراء'}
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
              const after = line.item.quantity + (isWithdraw ? -line.quantity : line.quantity)
              return (
                <div key={line.item.id} className={problem ? 'basket-row has-error' : 'basket-row'}>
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
                      <span className={after < 0 ? 'muted zero-text' : 'muted'}>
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

        {error && <p className="alert" role="alert">{error}</p>}

        <div className="form-actions">
          <button className={isWithdraw ? 'btn danger' : 'btn primary'} type="submit" disabled={busy}>
            {busy ? 'بيتم التسجيل...' : isWithdraw ? 'سجّل السحب' : 'سجّل الإضافة'}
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
    </Shell>
  )
}
