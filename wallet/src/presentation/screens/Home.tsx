import { useState } from 'react'
import type { Category, Transaction, TxType } from '../../domain/types'
import TxList from '../components/TxList'
import Money from '../components/Money'
import { CategoryIcon, Icon } from '../components/Icon'

interface Props {
  balance: number
  totals: { income: number; expense: number; net: number }
  transactions: Transaction[]
  categoryById: (id: string) => Category | undefined
  onAdd: (type: TxType) => void
  onDelete: (id: string) => void
  today: string
}

export default function Home({
  balance,
  totals,
  transactions,
  categoryById,
  onAdd,
  onDelete,
  today,
}: Props) {
  const [selected, setSelected] = useState<Transaction | null>(null)
  const selectedCategory = selected ? categoryById(selected.categoryId) : undefined

  return (
    <div className="screen">
      <header className="top-bar">
        <div>
          <h1>محفظتي</h1>
          <p className="top-sub">
            <Icon name="lock" size={13} />
            كل حاجة على جهازك
          </p>
        </div>
        <span className="badge-lock">
          <Icon name="wallet" size={22} />
        </span>
      </header>

      <section className={balance < 0 ? 'balance-card negative' : 'balance-card'}>
        <p className="balance-label">الرصيد الحالي</p>
        <Money className="balance-value" value={balance} currency />
        <div className="balance-split">
          <div className="split-item">
            <span className="split-dot">+</span>
            <span className="split-text">
              دخل الشهر
              <b>
                <Money value={totals.income} />
              </b>
            </span>
          </div>
          <div className="split-item">
            <span className="split-dot">−</span>
            <span className="split-text">
              مصروف الشهر
              <b>
                <Money value={totals.expense} />
              </b>
            </span>
          </div>
        </div>
      </section>

      <div className="quick-actions">
        <button className="quick-btn expense" onClick={() => onAdd('expense')}>
          <span className="qi">
            <Icon name="minus" size={18} />
          </span>
          صرفت
        </button>
        <button className="quick-btn income" onClick={() => onAdd('income')}>
          <span className="qi">
            <Icon name="plus" size={18} />
          </span>
          أضفت فلوس
        </button>
      </div>

      <div className="section-head">
        <h2>الحركات</h2>
        <span className="muted">{transactions.length} حركة</span>
      </div>

      <TxList
        transactions={transactions}
        categoryById={categoryById}
        onSelect={setSelected}
        today={today}
      />

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <span
              className="modal-icon"
              style={{
                background: `${selectedCategory?.color ?? '#64748b'}14`,
                color: selectedCategory?.color ?? '#64748b',
              }}
            >
              <CategoryIcon category={selectedCategory} size={24} />
            </span>
            <p className="modal-title">{selectedCategory?.name ?? 'حركة'}</p>
            <p className="modal-sub">
              {selected.note || selected.date} · <Money value={selected.amount} currency />
            </p>
            <div className="modal-actions">
              <button className="btn ghost" onClick={() => setSelected(null)}>
                إلغاء
              </button>
              <button
                className="btn danger"
                onClick={() => {
                  onDelete(selected.id)
                  setSelected(null)
                }}
              >
                امسح الحركة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
