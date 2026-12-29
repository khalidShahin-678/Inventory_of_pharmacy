import { useState } from 'react'
import type { Category, Transaction, TxType } from '../../domain/types'
import { PICKABLE_ICONS, CategoryIcon, Icon, type IconName } from '../components/Icon'
import Money from '../components/Money'

interface Props {
  categories: Category[]
  transactions: Transaction[]
  onAdd: (category: Category) => void
  onRemove: (id: string) => void
}

const COLORS = [
  '#f97316',
  '#3b82f6',
  '#8b5cf6',
  '#ef4444',
  '#0ea5e9',
  '#14b8a6',
  '#ec4899',
  '#16a34a',
  '#eab308',
  '#64748b',
]

export default function Categories({ categories, transactions, onAdd, onRemove }: Props) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [icon, setIcon] = useState<IconName>('food')
  const [color, setColor] = useState(COLORS[0])
  const [scope, setScope] = useState<TxType | 'both'>('expense')

  const usage = (id: string) => transactions.filter((transaction) => transaction.categoryId === id)
  const spentOf = (id: string) =>
    usage(id).reduce((total, item) => (item.type === 'expense' ? total + item.amount : total), 0)

  function save() {
    const trimmed = name.trim()
    if (!trimmed) return
    onAdd({
      id: `custom-${Date.now()}`,
      name: trimmed,
      icon,
      color,
      scope,
      builtIn: false,
    })
    setName('')
    setOpen(false)
  }

  return (
    <div className="screen">
      <header className="top-bar">
        <div>
          <h1>التصنيفات</h1>
          <p className="top-sub">{categories.length} تصنيف</p>
        </div>
        <button className={open ? 'pill-btn ghost' : 'pill-btn'} onClick={() => setOpen((v) => !v)}>
          {open ? (
            'إلغاء'
          ) : (
            <>
              <Icon name="plus" size={16} /> جديد
            </>
          )}
        </button>
      </header>

      {open && (
        <div className="new-category">
          <input
            className="text-input"
            placeholder="اسم التصنيف"
            value={name}
            maxLength={20}
            onChange={(event) => setName(event.target.value)}
          />
          <p className="field-label">الشكل</p>
          <div className="icon-grid">
            {PICKABLE_ICONS.map((value) => (
              <button
                key={value}
                className={value === icon ? 'icon-chip active' : 'icon-chip'}
                style={{ '--chip-color': color } as React.CSSProperties}
                onClick={() => setIcon(value)}
                aria-label={value}
              >
                <Icon name={value} size={20} />
              </button>
            ))}
          </div>
          <p className="field-label">اللون</p>
          <div className="color-row">
            {COLORS.map((value) => (
              <button
                key={value}
                className={value === color ? 'color-dot active' : 'color-dot'}
                style={{ background: value }}
                onClick={() => setColor(value)}
                aria-label={`لون ${value}`}
              />
            ))}
          </div>
          <p className="field-label">النوع</p>
          <div className="segmented small">
            <button
              className={scope === 'expense' ? 'seg active expense' : 'seg'}
              onClick={() => setScope('expense')}
            >
              مصروف
            </button>
            <button
              className={scope === 'income' ? 'seg active income' : 'seg'}
              onClick={() => setScope('income')}
            >
              دخل
            </button>
            <button
              className={scope === 'both' ? 'seg active both' : 'seg'}
              onClick={() => setScope('both')}
            >
              الاتنين
            </button>
          </div>
          <button className="save-btn" onClick={save} disabled={!name.trim()}>
            إضافة التصنيف
          </button>
        </div>
      )}

      <div className="category-list">
        {categories.map((category) => {
          const count = usage(category.id).length
          const spent = spentOf(category.id)
          return (
            <div key={category.id} className="category-row">
              <span
                className="tx-icon"
                style={{ background: `${category.color}14`, color: category.color }}
              >
                <CategoryIcon category={category} size={21} />
              </span>
              <span className="tx-main">
                <span className="tx-name">{category.name}</span>
                <span className="tx-note">{count === 0 ? 'لسه مستعملش' : `${count} حركة`}</span>
              </span>
              {spent > 0 && <Money className="category-total" value={spent} currency />}
              {!category.builtIn && (
                <button
                  className="row-delete"
                  onClick={() => onRemove(category.id)}
                  aria-label="مسح التصنيف"
                >
                  <Icon name="trash" size={17} />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
