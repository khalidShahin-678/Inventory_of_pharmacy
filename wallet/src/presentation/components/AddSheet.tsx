import { useEffect, useMemo, useState } from 'react'
import type { Category, NewTransaction, TxType } from '../../domain/types'
import { parseAmount } from '../../domain/money'
import { categoriesFor, toDayKey, ValidationError } from '../../domain/usecases'
import { CategoryIcon, Icon } from './Icon'

interface Props {
  categories: Category[]
  initialType: TxType
  onClose: () => void
  onSave: (input: NewTransaction) => void
}

/** شيت إضافة حركة: النوع، المبلغ، التصنيف، ملاحظة، تاريخ. */
export default function AddSheet({ categories, initialType, onClose, onSave }: Props) {
  const [type, setType] = useState<TxType>(initialType)
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(() => toDayKey(new Date()))
  const [error, setError] = useState<string | null>(null)

  const visibleCategories = useMemo(() => categoriesFor(categories, type), [categories, type])

  useEffect(() => {
    setCategoryId(visibleCategories[0]?.id ?? '')
  }, [visibleCategories])

  const parsed = parseAmount(amount)
  const canSave = parsed !== null && parsed > 0 && categoryId !== ''

  function submit() {
    if (parsed === null || parsed <= 0) {
      setError('اكتب مبلغ صحيح')
      return
    }
    if (!categoryId) {
      setError('اختار تصنيف')
      return
    }
    try {
      onSave({ type, amount: parsed, categoryId, note, date })
      onClose()
    } catch (e) {
      setError(e instanceof ValidationError ? e.message : 'حصل خطأ، جرّب تاني')
    }
  }

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(event) => event.stopPropagation()}>
        <div className="sheet-grip" />
        <header className="sheet-head">
          <h2>حركة جديدة</h2>
          <button className="icon-btn" onClick={onClose} aria-label="إغلاق">
            <Icon name="close" size={20} />
          </button>
        </header>

        <div className="sheet-body">
          <div className="segmented">
            <button
              className={type === 'expense' ? 'seg active expense' : 'seg'}
              onClick={() => setType('expense')}
            >
              صرفت
            </button>
            <button
              className={type === 'income' ? 'seg active income' : 'seg'}
              onClick={() => setType('income')}
            >
              أضفت
            </button>
          </div>

          <div className={type === 'expense' ? 'amount-hero expense' : 'amount-hero income'}>
            <input
              className="amount-field"
              inputMode="decimal"
              placeholder="0"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value)
                setError(null)
              }}
              autoFocus
              dir="ltr"
            />
            <span className="amount-cur">جنيه</span>
          </div>

          <p className="field-label">التصنيف</p>
          <div className="category-grid">
            {visibleCategories.map((category) => (
              <button
                key={category.id}
                className={category.id === categoryId ? 'category-chip active' : 'category-chip'}
                onClick={() => setCategoryId(category.id)}
                style={{ '--chip-color': category.color } as React.CSSProperties}
              >
                <span className="chip-icon">
                  <CategoryIcon category={category} size={20} />
                </span>
                <span className="chip-name">{category.name}</span>
              </button>
            ))}
          </div>

          <div className="field-row">
            <div className="field">
              <p className="field-label">ملاحظة</p>
              <input
                className="text-input"
                placeholder="اختياري"
                maxLength={120}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </div>
            <div className="field date-field">
              <p className="field-label">التاريخ</p>
              <input
                className="text-input"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </div>
          </div>

          {error && <p className="error">{error}</p>}
        </div>

        <footer className="sheet-foot">
          <button className="save-btn" onClick={submit} disabled={!canSave}>
            حفظ الحركة
          </button>
        </footer>
      </div>
    </div>
  )
}
