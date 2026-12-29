import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Category, NewTransaction, Transaction } from '../domain/types'
import { LocalCategoryRepository, LocalTransactionRepository, seedCategories } from '../data/repositories'
import {
  addTransaction,
  balanceOf,
  deleteTransaction,
  statsOf,
  totalsOf,
  toDayKey,
} from '../domain/usecases'

const transactionsRepo = new LocalTransactionRepository()
const categoriesRepo = new LocalCategoryRepository()

export interface WalletState {
  transactions: Transaction[]
  categories: Category[]
  balance: number
  totals: ReturnType<typeof totalsOf>
  stats: ReturnType<typeof statsOf>
  today: string
  add: (input: NewTransaction) => void
  remove: (id: string) => void
  addCategory: (category: Category) => void
  removeCategory: (id: string) => void
  categoryById: (id: string) => Category | undefined
}

/** حالة التطبيق كلها: بتقرا من التخزين المحلي، وبتكتب فيه، ومفيش أي شبكة. */
export function useWallet(): WalletState {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [today, setToday] = useState(() => toDayKey(new Date()))

  useEffect(() => {
    setCategories(seedCategories(categoriesRepo))
    setTransactions(transactionsRepo.all())
    const timer = window.setInterval(() => setToday(toDayKey(new Date())), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  const add = useCallback((input: NewTransaction) => {
    addTransaction(transactionsRepo, input)
    setTransactions(transactionsRepo.all())
  }, [])

  const remove = useCallback((id: string) => {
    deleteTransaction(transactionsRepo, id)
    setTransactions(transactionsRepo.all())
  }, [])

  const addCategory = useCallback((category: Category) => {
    categoriesRepo.save(category)
    setCategories(categoriesRepo.all())
  }, [])

  const removeCategory = useCallback((id: string) => {
    categoriesRepo.remove(id)
    setCategories(categoriesRepo.all())
  }, [])

  const categoryById = useCallback(
    (id: string) => categories.find((category) => category.id === id),
    [categories],
  )

  return useMemo(
    () => ({
      transactions,
      categories,
      balance: balanceOf(transactions),
      totals: totalsOf(transactions),
      stats: statsOf(transactions),
      today,
      add,
      remove,
      addCategory,
      removeCategory,
      categoryById,
    }),
    [transactions, categories, today, add, remove, addCategory, removeCategory, categoryById],
  )
}
