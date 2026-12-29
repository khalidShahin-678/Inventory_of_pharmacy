import type { Category, Transaction } from '../../domain/types'
import { groupByDay } from '../../domain/usecases'
import Money from './Money'
import { CategoryIcon, Icon } from './Icon'

interface Props {
  transactions: Transaction[]
  categoryById: (id: string) => Category | undefined
  onSelect: (transaction: Transaction) => void
  today: string
}

const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']

function dayLabel(day: string, today: string): string {
  if (day === today) return 'النهاردة'
  const date = new Date(`${day}T12:00:00`)
  const todayDate = new Date(`${today}T12:00:00`)
  const diff = Math.round((todayDate.getTime() - date.getTime()) / 86_400_000)
  if (diff === 1) return 'امبارح'
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()}/${date.getMonth() + 1}`
}

function dayNet(items: Transaction[]): number {
  return items.reduce(
    (total, item) => (item.type === 'income' ? total + item.amount : total - item.amount),
    0,
  )
}

/** الحركات مجمّعة تحت كل يوم، الأحدث الأول. */
export default function TxList({ transactions, categoryById, onSelect, today }: Props) {
  const groups = groupByDay(transactions)

  if (groups.length === 0) {
    return (
      <div className="empty">
        <span className="empty-icon">
          <Icon name="wallet" size={30} />
        </span>
        <p className="empty-title">لسه مفيش حركات</p>
        <p className="empty-sub">ابدأ بإضافة فلوس عندك، أو سجّل أول مصروف.</p>
      </div>
    )
  }

  return (
    <div className="tx-list">
      {groups.map((group) => (
        <section key={group.day} className="day-group">
          <header className="day-head">
            <h3>{dayLabel(group.day, today)}</h3>
            <Money className="day-total" value={dayNet(group.items)} signed />
          </header>
          <div className="day-rows">
            {group.items.map((transaction) => {
              const category = categoryById(transaction.categoryId)
              const signed = transaction.type === 'income' ? transaction.amount : -transaction.amount
              return (
                <button
                  key={transaction.id}
                  className="tx-row"
                  onClick={() => onSelect(transaction)}
                  aria-label={`${category?.name ?? 'حركة'} ${transaction.note}`}
                >
                  <span
                    className="tx-icon"
                    style={{
                      background: `${category?.color ?? '#64748b'}14`,
                      color: category?.color ?? '#64748b',
                    }}
                  >
                    <CategoryIcon category={category} size={21} />
                  </span>
                  <span className="tx-main">
                    <span className="tx-name">{category?.name ?? 'تصنيف محذوف'}</span>
                    {transaction.note && <span className="tx-note">{transaction.note}</span>}
                  </span>
                  <Money
                    className={transaction.type === 'income' ? 'tx-amount income' : 'tx-amount'}
                    value={signed}
                    signed
                  />
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
