import { describe, expect, it, beforeEach } from 'vitest'
import type { Category, Transaction } from '../types'
import type { TransactionRepository } from '../repository'
import {
  ValidationError,
  addTransaction,
  balanceOf,
  categoriesFor,
  deleteTransaction,
  groupByDay,
  monthKeyOf,
  statsOf,
  toDayKey,
  totalsOf,
  validateNewTransaction,
} from '../usecases'
import { formatMoney, fromPounds, parseAmount, toPounds } from '../money'

class MemoryTransactions implements TransactionRepository {
  private items: Transaction[] = []
  all() { return [...this.items] }
  save(transaction: Transaction) {
    this.items = [...this.items.filter((item) => item.id !== transaction.id), transaction]
  }
  remove(id: string) { this.items = this.items.filter((item) => item.id !== id) }
}

const NOW = new Date('2026-12-29T21:00:00')

describe('الفلوس', () => {
  it('بتحوّل الجنيه لقرش بدون أخطاء عشرية', () => {
    expect(fromPounds(12.34)).toBe(1234)
    expect(fromPounds(0.1) + fromPounds(0.2)).toBe(30)
    expect(toPounds(1234)).toBe(12.34)
  })

  it('بتقرا المبلغ المكتوب بأرقام عربية وإنجليزية', () => {
    expect(parseAmount('25')).toBe(2500)
    expect(parseAmount('٢٥')).toBe(2500)
    expect(parseAmount('12.5')).toBe(1250)
    expect(parseAmount('١٢٫٥٠')).toBe(1250)
    expect(parseAmount('1,200')).toBe(120000)
    expect(parseAmount('')).toBeNull()
    expect(parseAmount('abc')).toBeNull()
    expect(parseAmount('12.345')).toBeNull()
  })

  it('بتنسّق العرض بالجنيه', () => {
    expect(formatMoney(123456)).toBe('1,234.56 جنيه')
    expect(formatMoney(-2500)).toBe('-25 جنيه')
  })
})

describe('إضافة حركة', () => {
  let transactions: MemoryTransactions
  beforeEach(() => { transactions = new MemoryTransactions() })

  it('بتحفظ حركة صحيحة', () => {
    const created = addTransaction(transactions, {
      type: 'expense', amount: 5000, categoryId: 'food', note: '  غدا  ',
    }, NOW)
    expect(created.amount).toBe(5000)
    expect(created.note).toBe('غدا')
    expect(created.date).toBe('2026-12-29')
    expect(transactions.all()).toHaveLength(1)
  })

  it('بترفض المبلغ الصفري أو السالب', () => {
    expect(() => addTransaction(transactions, { type: 'expense', amount: 0, categoryId: 'food' })).toThrow(ValidationError)
    expect(() => addTransaction(transactions, { type: 'expense', amount: -100, categoryId: 'food' })).toThrow(ValidationError)
  })

  it('بترفض المبلغ اللي فوق الحد', () => {
    expect(() => addTransaction(transactions, { type: 'expense', amount: 2_000_000_000, categoryId: 'food' })).toThrow(ValidationError)
  })

  it('بترفض من غير تصنيف', () => {
    expect(() => addTransaction(transactions, { type: 'expense', amount: 100, categoryId: '' })).toThrow(ValidationError)
  })

  it('بترفض تاريخ غلط', () => {
    expect(() => validateNewTransaction({ type: 'expense', amount: 100, categoryId: 'food', date: '29-12-2026' })).toThrow(ValidationError)
  })

  it('بتمسح الحركة', () => {
    const created = addTransaction(transactions, { type: 'income', amount: 1000, categoryId: 'salary' }, NOW)
    deleteTransaction(transactions, created.id)
    expect(transactions.all()).toHaveLength(0)
  })
})

describe('الرصيد والإحصاءات', () => {
  const base: Transaction[] = [
    { id: '1', type: 'income', amount: 100000, categoryId: 'salary', note: '', date: '2026-12-01', createdAt: '2026-12-01T10:00:00' },
    { id: '2', type: 'expense', amount: 20000, categoryId: 'food', note: '', date: '2026-12-29', createdAt: '2026-12-29T12:00:00' },
    { id: '3', type: 'expense', amount: 5000, categoryId: 'food', note: '', date: '2026-12-29', createdAt: '2026-12-29T18:00:00' },
    { id: '4', type: 'expense', amount: 30000, categoryId: 'market', note: '', date: '2026-12-15', createdAt: '2026-12-15T09:00:00' },
    { id: '5', type: 'expense', amount: 9000, categoryId: 'transport', note: '', date: '2026-11-30', createdAt: '2026-11-30T09:00:00' },
  ]

  it('بتحسب الرصيد صح', () => {
    expect(balanceOf(base)).toBe(100000 - 20000 - 5000 - 30000 - 9000)
  })

  it('بتحسب إجماليات الدخل والمصروف', () => {
    const totals = totalsOf(base)
    expect(totals.income).toBe(100000)
    expect(totals.expense).toBe(64000)
    expect(totals.net).toBe(36000)
  })

  it('بتحسب إحصاءات الشهر الحالي بس', () => {
    const stats = statsOf(base, NOW)
    expect(stats.todayExpense).toBe(25000)
    expect(stats.monthExpense).toBe(55000)
    expect(stats.monthIncome).toBe(100000)
    expect(stats.topCategory).toEqual({ categoryId: 'market', amount: 30000 })
  })

  it('بترجع من غير أكبر تصنيف لو مفيش مصروفات', () => {
    const stats = statsOf([base[0]], NOW)
    expect(stats.topCategory).toBeNull()
    expect(stats.monthExpense).toBe(0)
  })

  it('بتجمّع الحركات تحت اليوم الأحدث الأول', () => {
    const groups = groupByDay(base)
    expect(groups[0].day).toBe('2026-12-29')
    expect(groups[0].items).toHaveLength(2)
    expect(groups[0].items[0].id).toBe('3')
    expect(groups.at(-1)?.day).toBe('2026-11-30')
  })

  it('بتفلتر التصنيفات حسب نوع الحركة', () => {
    const categories: Category[] = [
      { id: 'food', name: 'أكل', icon: '🍔', color: '#f97316', scope: 'expense', builtIn: true },
      { id: 'salary', name: 'دخل', icon: '💼', color: '#16a34a', scope: 'income', builtIn: true },
      { id: 'transfer', name: 'تحويل', icon: '💰', color: '#0d9488', scope: 'both', builtIn: true },
    ]
    expect(categoriesFor(categories, 'expense').map((c) => c.id)).toEqual(['food', 'transfer'])
    expect(categoriesFor(categories, 'income').map((c) => c.id)).toEqual(['salary', 'transfer'])
  })

  it('بتطلّع مفاتيح اليوم والشهر صح', () => {
    expect(toDayKey(new Date('2026-01-05T23:30:00'))).toBe('2026-01-05')
    expect(monthKeyOf('2026-01-05')).toBe('2026-01')
  })
})
