import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react'
import { setAuthToken } from '@/services/api'
import { authService } from '@/services/authService'
import type { User } from '@/types'

export interface AuthContextValue {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  const login = useCallback(async (email: string, password: string) => {
    const { user, token } = await authService.login(email, password)
    setAuthToken(token)
    setUser(user)
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    const { user, token } = await authService.register(name, email, password)
    setAuthToken(token)
    setUser(user)
  }, [])

  const logout = useCallback(() => {
    setAuthToken(null)
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, login, register, logout }), [user, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
