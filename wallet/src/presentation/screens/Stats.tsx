import { useMemo } from 'react'
import type { Category, Transaction } from '../../domain/types'
import { statsOf, totalsOf } from '../../domain/usecases'
import Money from '../components/Money'
import { CategoryIcon, Icon } from '../components/Icon'

interface Props {
  transactions: Transaction[]
  categories: Category[]
  categoryById: (id: string) => Category | undefined
}

export default function Stats({ transactions, categories, categoryById }: Props) {
  const stats = useMemo(() => statsOf(transactions), [transactions])
  const totals = useMemo(() => totalsOf(transactions), [transactions])
  const maxAmount = stats.byCategory[0]?.amount ?? 0
  const top = stats.topCategory ? categoryById(stats.topCategory.categoryId) : undefined

  return (
    <div className="screen">
      <header className="top-bar">
        <div>
          <h1>الإحصاءات</h1>
          <p className="top-sub">الشهر الحالي</p>
        </div>
      </header>

      <div className="stat-cards">
        <div className="stat-card">
          <span className="stat-label">صرفت النهاردة</span>
          <Money className="stat-value expense" value={stats.todayExpense} currency />
        </div>
        <div className="stat-card">
          <span className="stat-label">صرفت الشهر</span>
          <Money className="stat-value expense" value={stats.monthExpense} currency />
        </div>
        <div className="stat-card">
          <span className="stat-label">دخل الشهر</span>
          <Money className="stat-value income" value={stats.monthIncome} currency />
        </div>
        <div className="stat-card">
          <span className="stat-label">الفرق</span>
          <Money
            className={totals.net < 0 ? 'stat-value expense' : 'stat-value income'}
            value={totals.net}
            currency
          />
        </div>
      </div>

      {top && stats.topCategory && (
        <section className="top-category">
          <span className="top-icon" style={{ background: `${top.color}14`, color: top.color }}>
            <CategoryIcon category={top} size={24} />
          </span>
          <div className="top-text">
            <p className="muted small">أكتر تصنيف صرفت فيه</p>
            <p className="top-name">{top.name}</p>
          </div>
          <Money className="top-amount" value={stats.topCategory.amount} currency />
        </section>
      )}

      <div className="section-head">
        <h2>المصروف حسب التصنيف</h2>
      </div>

      {stats.byCategory.length === 0 ? (
        <div className="empty">
          <span className="empty-icon">
            <Icon name="chart" size={28} />
          </span>
          <p className="empty-title">مفيش مصروفات الشهر ده</p>
          <p className="empty-sub">أول ما تسجّل مصروف هتشوف توزيعه هنا.</p>
        </div>
      ) : (
        <div className="bars">
          {stats.byCategory.map((row) => {
            const category = categories.find((item) => item.id === row.categoryId)
            const percent = maxAmount === 0 ? 0 : Math.round((row.amount / maxAmount) * 100)
            return (
              <div key={row.categoryId} className="bar-row">
                <div className="bar-head">
                  <span className="bar-name" style={{ color: category?.color ?? '#64748b' }}>
                    <CategoryIcon category={category} size={18} />
                  </span>
                  <span className="bar-label">{category?.name ?? 'محذوف'}</span>
                  <Money className="bar-amount" value={row.amount} />
                  <span className="bar-percent">{percent}%</span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${Math.max(percent, 3)}%`, background: category?.color ?? '#64748b' }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
