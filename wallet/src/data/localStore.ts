/**
 * غلاف رفيع حوالين التخزين المحلي.
 *
 * كل البيانات على الجهاز، مفيش أي طلب شبكة في التطبيق كله.
 * النسخة (version) موجودة عشان لو شكل البيانات اتغير بكرة نقدر ننقل القديم.
 */
const STORAGE_KEY = 'mahfazaty.db.v1'

export interface Database {
  version: 1
  transactions: unknown[]
  categories: unknown[]
}

const EMPTY: Database = { version: 1, transactions: [], categories: [] }

export function readDatabase(): Database {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...EMPTY }
    const parsed = JSON.parse(raw) as Partial<Database>
    return {
      version: 1,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
    }
  } catch {
    // ملف بايظ أو متعدّل: بنبدأ من جديد بدل ما التطبيق يقع
    return { ...EMPTY }
  }
}

export function writeDatabase(database: Database): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...database, version: 1 }))
}

/** للاختبارات: تصفير التخزين. */
export function clearDatabase(): void {
  localStorage.removeItem(STORAGE_KEY)
}
