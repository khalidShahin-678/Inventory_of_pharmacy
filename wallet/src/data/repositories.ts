import type { Category, Transaction } from '../domain/types'
import type { CategoryRepository, TransactionRepository } from '../domain/repository'
import { readDatabase, writeDatabase } from './localStore'

export class LocalTransactionRepository implements TransactionRepository {
  all(): Transaction[] {
    return readDatabase().transactions as Transaction[]
  }

  save(transaction: Transaction): void {
    const database = readDatabase()
    const transactions = (database.transactions as Transaction[]).filter(
      (existing) => existing.id !== transaction.id,
    )
    writeDatabase({ ...database, transactions: [...transactions, transaction] })
  }

  remove(id: string): void {
    const database = readDatabase()
    writeDatabase({
      ...database,
      transactions: (database.transactions as Transaction[]).filter((item) => item.id !== id),
    })
  }
}

export class LocalCategoryRepository implements CategoryRepository {
  all(): Category[] {
    return readDatabase().categories as Category[]
  }

  save(category: Category): void {
    const database = readDatabase()
    const categories = (database.categories as Category[]).filter(
      (existing) => existing.id !== category.id,
    )
    writeDatabase({ ...database, categories: [...categories, category] })
  }

  remove(id: string): void {
    const database = readDatabase()
    writeDatabase({
      ...database,
      categories: (database.categories as Category[]).filter((item) => item.id !== id),
    })
  }
}

/** التصنيفات الافتراضية اللي بتتحط أول مرة بس. */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'أكل', icon: 'food', color: '#f97316', scope: 'expense', builtIn: true },
  { id: 'transport', name: 'مواصلات', icon: 'transport', color: '#3b82f6', scope: 'expense', builtIn: true },
  { id: 'market', name: 'سوق', icon: 'market', color: '#8b5cf6', scope: 'expense', builtIn: true },
  { id: 'health', name: 'صحة', icon: 'health', color: '#ef4444', scope: 'expense', builtIn: true },
  { id: 'home', name: 'بيت', icon: 'home', color: '#0ea5e9', scope: 'expense', builtIn: true },
  { id: 'study', name: 'دراسة', icon: 'study', color: '#14b8a6', scope: 'expense', builtIn: true },
  { id: 'fun', name: 'ترفيه', icon: 'fun', color: '#ec4899', scope: 'expense', builtIn: true },
  { id: 'other', name: 'مصاريف تانية', icon: 'other', color: '#64748b', scope: 'expense', builtIn: true },
  { id: 'salary', name: 'دخل', icon: 'salary', color: '#16a34a', scope: 'income', builtIn: true },
  { id: 'gift', name: 'هدية', icon: 'gift', color: '#eab308', scope: 'income', builtIn: true },
  { id: 'transfer', name: 'تحويل', icon: 'transfer', color: '#0d9488', scope: 'both', builtIn: true },
]

/** أول تشغيل: بنزرع التصنيفات الافتراضية لو مفيش أي تصنيف. */
export function seedCategories(repository: CategoryRepository): Category[] {
  const existing = repository.all()
  if (existing.length > 0) return existing
  for (const category of DEFAULT_CATEGORIES) repository.save(category)
  return DEFAULT_CATEGORIES
}
