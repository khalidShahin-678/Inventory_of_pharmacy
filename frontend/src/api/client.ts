import { getServerUrl } from './server'

export type Role = 'ADMIN' | 'PHARMACIST' | 'NORMAL_USER'

export interface AuthUser {
  id: number
  name: string
  role: Role
}

export interface LoginResult {
  id: number
  token: string
  name: string
  role: Role
  expiresInSeconds: number
}

export interface Item {
  id: number
  barcode: string | null
  arabicName: string
  englishName: string
  quantity: number
  categoryId: number
  categoryName: string
  createdById: number | null
  createdByName: string | null
  createdAt: string
}

export interface Category {
  id: number
  name: string
}

const TOKEN_KEY = 'pharmacy.token'
const USER_KEY = 'pharmacy.user'

export const session = {
  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY)
  },
  get user(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  },
  save(login: LoginResult) {
    localStorage.setItem(TOKEN_KEY, login.token)
    localStorage.setItem(
      USER_KEY,
      JSON.stringify({ id: login.id, name: login.name, role: login.role }),
    )
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },
}

export interface UserRow {
  id: number
  name: string
  role: Role
  joinedAt: string
}

export type InvoiceStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED'

export interface InvoiceSummary {
  id: number
  type: string
  status: InvoiceStatus
  userName: string
  createdAt: string
  lineCount: number
  totalQuantity: number
}

export interface Stats {
  totalItems: number
  totalQuantity: number
  outOfStock: number
  lowStock: number
  totalInvoices: number
  totalRecords: number
  movementsLast7Days: number
  lowStockItems: { id: number; arabicName: string; categoryName: string; quantity: number }[]
  topItems: { id: number; arabicName: string; movedQuantity: number }[]
}

export interface RecordProblem {
  position: number
  itemId: number | null
  itemName: string | null
  requested: number
  available: number
  message: string
}

export interface RecordResult {
  id: number
  itemId: number
  arabicName: string
  englishName: string
  quantity: number
  qtyBefore: number
  qtyAfter: number
}

export interface InvoiceResult {
  id: number
  type: string
  status: InvoiceStatus
  userId: number
  userName: string
  createdAt: string
  records: RecordResult[]
}

/** خطأ جاي من الـ API، ومعاه رسالة عربية جاهزة للعرض. */
export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string>
  recordProblems: RecordProblem[]

  constructor(
    status: number,
    message: string,
    fieldErrors: Record<string, string> = {},
    recordProblems: RecordProblem[] = [],
  ) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
    this.recordProblems = recordProblems
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  auth?: boolean
}

/** مهلة قصوى للطلب، ولو المتصفح/الويب فيو مش بيدعمها بنكمّل من غيرها. */
export function timeoutSignal(ms: number): AbortSignal | undefined {
  const impl = AbortSignal as unknown as { timeout?: (value: number) => AbortSignal }
  return typeof impl.timeout === 'function' ? impl.timeout(ms) : undefined
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options
  const headers: Record<string, string> = {}

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (auth) {
    const token = session.token
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
  }

  // على الموبايل بنستخدم عنوان السيرفر المحفوظ، وعلى الكمبيوتر العنوان النسبي.
  let response: Response
  try {
    response = await fetch(`${getServerUrl()}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      // لو العنوان غلط الطلب ممكن يعلّق دقايق، فبنقطعه بعد 20 ثانية
      signal: timeoutSignal(20000),
    })
  } catch {
    throw new ApiError(0, 'السيرفر مش بيرد. راجع عنوان السيرفر والشبكة.')
  }

  if (response.status === 401) {
    session.clear()
    throw new ApiError(401, 'انتهت الجلسة، سجّل الدخول من جديد')
  }

  if (!response.ok) {
    let message = 'حصل خطأ، جرّب تاني'
    let fieldErrors: Record<string, string> = {}
    let recordProblems: RecordProblem[] = []
    try {
      const payload = await response.json()
      if (typeof payload?.error === 'string') message = payload.error
      if (payload?.errors) fieldErrors = payload.errors as Record<string, string>
      if (Array.isArray(payload?.records)) recordProblems = payload.records as RecordProblem[]
    } catch {
      // رد مش JSON، بنسيب الرسالة الافتراضية
    }
    throw new ApiError(response.status, message, fieldErrors, recordProblems)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export const api = {
  login(name: string, password: string) {
    return request<LoginResult>('/auth/login', {
      method: 'POST',
      body: { name, password },
      auth: false,
    })
  },
  items() {
    return request<Item[]>('/items')
  },
  item(id: number) {
    return request<Item>(`/items/${id}`)
  },
  updateItem(
    id: number,
    input: { arabicName: string; englishName: string; barcode: string | null; categoryId: number },
  ) {
    return request<Item>(`/items/${id}`, { method: 'PUT', body: input })
  },
  categories() {
    return request<Category[]>('/categories')
  },
  users() {
    return request<UserRow[]>('/users')
  },
  createUser(input: { name: string; password: string; role: Role }) {
    return request<UserRow>('/users', { method: 'POST', body: input })
  },
  updateUser(id: number, input: { name: string; password: string; role: Role }) {
    return request<UserRow>(`/users/${id}`, { method: 'PUT', body: input })
  },
  invoices() {
    return request<InvoiceSummary[]>('/invoices')
  },
  invoice(id: number) {
    return request<InvoiceResult>(`/invoices/${id}`)
  },
  stats() {
    return request<Stats>('/stats')
  },
  /** طلب سحب من الموبايل: بيتسجل معلق ومستني تأكيد من الكمبيوتر. */
  requestWithdraw(input: { type: string | null; records: { itemId: number; quantity: number }[] }) {
    return request<InvoiceResult>('/invoices/requests', { method: 'POST', body: input })
  },
  pendingInvoices() {
    return request<InvoiceSummary[]>('/invoices/pending')
  },
  confirmInvoice(id: number) {
    return request<InvoiceResult>(`/invoices/${id}/confirm`, { method: 'POST' })
  },
  rejectInvoice(id: number) {
    return request<InvoiceResult>(`/invoices/${id}/reject`, { method: 'POST' })
  },
  createInvoice(
    mode: 'withdraw' | 'add',
    input: { type: string | null; records: { itemId: number; quantity: number }[] },
  ) {
    return request<InvoiceResult>(`/invoices/${mode}`, { method: 'POST', body: input })
  },
  createItem(input: {
    arabicName: string
    englishName: string
    barcode: string | null
    categoryId: number
    quantity: number
  }) {
    return request<Item>('/items', { method: 'POST', body: input })
  },
}
