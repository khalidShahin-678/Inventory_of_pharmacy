export type TxType = 'income' | 'expense'

export interface Category {
  id: string
  name: string
  icon: string
  color: string
  /** تصنيف بيستخدم في الإيداع، أو المصروف، أو الاتنين */
  scope: TxType | 'both'
  /** التصنيفات الافتراضية مش بتتمسح */
  builtIn: boolean
}

export interface Transaction {
  id: string
  type: TxType
  /** المبلغ بالقرش، دايمًا موجب */
  amount: number
  categoryId: string
  note: string
  /** يوم الحركة بصيغة YYYY-MM-DD */
  date: string
  createdAt: string
}

export interface NewTransaction {
  type: TxType
  amount: number
  categoryId: string
  note?: string
  date?: string
}
