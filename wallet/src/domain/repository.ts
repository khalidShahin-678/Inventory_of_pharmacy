import type { Category, Transaction } from './types'

/**
 * الواجهات دي هي الحد الفاصل: طبقة المنطق مش عارفة حاجة عن localStorage
 * ولا عن أي تخزين تاني. لو بكرة حولنا لـ SQLite، بنغيّر التنفيذ بس.
 */
export interface TransactionRepository {
  all(): Transaction[]
  save(transaction: Transaction): void
  remove(id: string): void
}

export interface CategoryRepository {
  all(): Category[]
  save(category: Category): void
  remove(id: string): void
}
