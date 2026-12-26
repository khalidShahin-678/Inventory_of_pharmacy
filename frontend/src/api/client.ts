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

/** خطأ جاي من الـ API، ومعاه رسالة عربية جاهزة للعرض. */
export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string>

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  auth?: boolean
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

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (response.status === 401) {
    session.clear()
    throw new ApiError(401, 'انتهت الجلسة، سجّل الدخول من جديد')
  }

  if (!response.ok) {
    let message = 'حصل خطأ، جرّب تاني'
    let fieldErrors: Record<string, string> = {}
    try {
      const payload = await response.json()
      if (typeof payload?.error === 'string') message = payload.error
      if (payload?.errors) fieldErrors = payload.errors as Record<string, string>
    } catch {
      // رد مش JSON، بنسيب الرسالة الافتراضية
    }
    throw new ApiError(response.status, message, fieldErrors)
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
  categories() {
    return request<Category[]>('/categories')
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
