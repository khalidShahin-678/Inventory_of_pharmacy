import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { api, session } from '../api/client'
import type { AuthUser } from '../api/client'

interface AuthContextValue {
  user: AuthUser | null
  login: (name: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => session.user)

  const login = useCallback(async (name: string, password: string) => {
    const result = await api.login(name, password)
    session.save(result)
    setUser({ id: result.id, name: result.name, role: result.role })
  }, [])

  const logout = useCallback(() => {
    session.clear()
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth لازم يتستخدم جوه AuthProvider')
  return context
}
