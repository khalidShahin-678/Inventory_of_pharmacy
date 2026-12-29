import type { Category, NewTransaction, Transaction, TxType } from './types'
import type { TransactionRepository } from './repository'

export const MAX_AMOUNT = 10_000_000 * 100 // ١٠ مليون جنيه بالقرش
export const MAX_NOTE = 120

export class ValidationError extends Error {}

/** بيتأكد إن الحركة منطقية قبل أي حفظ. */
export function validateNewTransaction(input: NewTransaction): void {
  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    throw new ValidationError('المبلغ لازم يكون أكبر من صفر')
  }
  if (input.amount > MAX_AMOUNT) {
    throw new ValidationError('المبلغ أكبر من الحد المسموح')
  }
  if (input.type !== 'income' && input.type !== 'expense') {
    throw new ValidationError('نوع الحركة غير معروف')
  }
  if (!input.categoryId) {
    throw new ValidationError('اختار تصنيف')
  }
  if ((input.note ?? '').length > MAX_NOTE) {
    throw new ValidationError(`الملاحظة أطول من ${MAX_NOTE} حرف`)
  }
  if (input.date && !/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    throw new ValidationError('التاريخ غير صالح')
  }
}

/** بيضيف حركة جديدة، وبيرجعها بعد الحفظ. */
export function addTransaction(
  repository: TransactionRepository,
  input: NewTransaction,
  now: Date = new Date(),
): Transaction {
  validateNewTransaction(input)
  const transaction: Transaction = {
    id: createId(),
    type: input.type,
    amount: input.amount,
    categoryId: input.categoryId,
    note: (input.note ?? '').trim(),
    date: input.date ?? toDayKey(now),
    createdAt: now.toISOString(),
  }
  repository.save(transaction)
  return transaction
}

export function deleteTransaction(repository: TransactionRepository, id: string): void {
  repository.remove(id)
}

/** الرصيد = كل الإيداعات ناقص كل المصروفات. */
export function balanceOf(transactions: Transaction[]): number {
  return transactions.reduce(
    (total, transaction) =>
      transaction.type === 'income' ? total + transaction.amount : total - transaction.amount,
    0,
  )
}

export interface Totals {
  income: number
  expense: number
  net: number
}

export function totalsOf(transactions: Transaction[]): Totals {
  let income = 0
  let expense = 0
  for (const transaction of transactions) {
    if (transaction.type === 'income') income += transaction.amount
    else expense += transaction.amount
  }
  return { income, expense, net: income - expense }
}

/** يوم الحركة كمفتاح نصي، بتوقيت الجهاز نفسه. */
export function toDayKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function monthKeyOf(dayKey: string): string {
  return dayKey.slice(0, 7)
}

export interface Stats {
  todayExpense: number
  monthExpense: number
  monthIncome: number
  topCategory: { categoryId: string; amount: number } | null
  byCategory: { categoryId: string; amount: number }[]
}

/** إحصاءات الشهر الحالي وأكبر تصنيف فيه. */
export function statsOf(transactions: Transaction[], now: Date = new Date()): Stats {
  const today = toDayKey(now)
  const month = monthKeyOf(today)

  let todayExpense = 0
  let monthExpense = 0
  let monthIncome = 0
  const perCategory = new Map<string, number>()

  for (const transaction of transactions) {
    if (transaction.type === 'income') {
      if (monthKeyOf(transaction.date) === month) monthIncome += transaction.amount
      continue
    }
    if (transaction.date === today) todayExpense += transaction.amount
    if (monthKeyOf(transaction.date) === month) {
      monthExpense += transaction.amount
      perCategory.set(
        transaction.categoryId,
        (perCategory.get(transaction.categoryId) ?? 0) + transaction.amount,
      )
    }
  }

  const byCategory = [...perCategory.entries()]
    .map(([categoryId, amount]) => ({ categoryId, amount }))
    .sort((a, b) => b.amount - a.amount)

  return {
    todayExpense,
    monthExpense,
    monthIncome,
    byCategory,
    topCategory: byCategory[0] ?? null,
  }
}

/** تجميع الحركات تحت بعضها حسب اليوم، الأحدث الأول. */
export function groupByDay(transactions: Transaction[]): { day: string; items: Transaction[] }[] {
  const groups = new Map<string, Transaction[]>()
  for (const transaction of transactions) {
    const list = groups.get(transaction.date) ?? []
    list.push(transaction)
    groups.set(transaction.date, list)
  }
  return [...groups.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([day, items]) => ({
      day,
      items: items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    }))
}

export function categoriesFor(categories: Category[], type: TxType): Category[] {
  return categories.filter((category) => category.scope === 'both' || category.scope === type)
}

function createId(): string {
  const cryptoApi = globalThis.crypto as { randomUUID?: () => string } | undefined
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID()
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
