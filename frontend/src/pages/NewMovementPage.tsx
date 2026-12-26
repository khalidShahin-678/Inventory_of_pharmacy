import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Item, RecordProblem } from '../api/client'
import Shell from '../components/Shell'

type Mode = 'withdraw' | 'add'

interface Line {
  key: number
  itemId: string
  quantity: string
}

let nextKey = 2

function emptyLine(): Line {
  return { key: nextKey++, itemId: '', quantity: '' }
}

export default function NewMovementPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('withdraw')
  const [type, setType] = useState('')
  const [items, setItems] = useState<Item[]>([])
  const [lines, setLines] = useState<Line[]>([emptyLine()])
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

  const itemsById = useMemo(() => {
    const map = new Map<number, Item>()
    items.forEach((item) => map.set(item.id, item))
    return map
  }, [items])

  function updateLine(key: number, patch: Partial<Line>) {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)))
  }

  function removeLine(key: number) {
    setLines((current) => (current.length === 1 ? current : current.filter((l) => l.key !== key)))
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setProblems({})

    const records = lines
      .filter((line) => line.itemId !== '' && line.quantity !== '')
      .map((line) => ({ itemId: Number(line.itemId), quantity: Number(line.quantity) }))

    if (records.length === 0) {
      setError('ضيف سطر واحد على الأقل')
      return
    }

    setBusy(true)
    try {
      const result = await api.createInvoice(mode, {
        type: type.trim() === '' ? null : type.trim(),
        records,
      })
      navigate('/items', {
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

  const isWithdraw = mode === 'withdraw'

  return (
    <Shell>
      <div className="page-head">
        <div>
          <h2>حركة مخزن</h2>
          <p className="muted">سحب أو إضافة أكتر من صنف في فاتورة واحدة</p>
        </div>
        <button className="btn ghost" onClick={() => navigate('/items')}>
          رجوع
        </button>
      </div>

      <form className="card form-card" onSubmit={onSubmit}>
        <div className="segmented" role="tablist">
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
            onChange={(e) => setType(e.target.value)}
            placeholder={isWithdraw ? 'بيع' : 'شراء'}
          />
        </label>

        <div className="lines">
          <div className="lines-head">
            <span>الصنف</span>
            <span>الكمية</span>
            <span />
          </div>

          {lines.map((line, index) => {
            const selected = line.itemId === '' ? null : itemsById.get(Number(line.itemId))
            const problem = problems[index]

            return (
              <div key={line.key} className={problem ? 'line has-error' : 'line'}>
                <div className="line-main">
                  <select
                    value={line.itemId}
                    onChange={(e) => updateLine(line.key, { itemId: e.target.value })}
                    required
                  >
                    <option value="">اختر الصنف</option>
                    {items.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.arabicName} · {item.categoryName}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(e) => updateLine(line.key, { quantity: e.target.value })}
                    placeholder="0"
                    required
                  />

                  <button
                    type="button"
                    className="btn ghost icon-btn"
                    onClick={() => removeLine(line.key)}
                    disabled={lines.length === 1}
                    aria-label="احذف السطر"
                  >
                    ✕
                  </button>
                </div>

                <div className="line-hint">
                  {problem ? (
                    <span className="line-error">{problem.message}</span>
                  ) : selected ? (
                    <span className="muted">
                      المتاح دلوقتي: {selected.quantity}، وبعد الحركة:{' '}
                      {selected.quantity + (Number(line.quantity) || 0) * (isWithdraw ? -1 : 1)}
                    </span>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>

        <button type="button" className="btn ghost" onClick={() => setLines((c) => [...c, emptyLine()])}>
          + سطر جديد
        </button>

        {error && <p className="alert" role="alert">{error}</p>}

        <div className="form-actions">
          <button className={isWithdraw ? 'btn danger' : 'btn primary'} type="submit" disabled={busy}>
            {busy ? 'بيتم التسجيل...' : isWithdraw ? 'سجّل السحب' : 'سجّل الإضافة'}
          </button>
          <button className="btn ghost" type="button" onClick={() => navigate('/items')}>
            إلغاء
          </button>
        </div>
      </form>
    </Shell>
  )
}
