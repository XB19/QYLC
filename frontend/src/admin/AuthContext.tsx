import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { fetchMe, login as loginRequest, logout as logoutRequest } from '../api/auth'
import type { AuthUser } from '../api/types'
import { ApiError } from '../api/client'

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchMe()
      .then(setUser)
      .catch(() => setUser({ authenticated: false }))
      .finally(() => setIsLoading(false))
  }, [])

  async function login(username: string, password: string) {
    try {
      const data = await loginRequest(username, password)
      setUser({ ...data, authenticated: true })
    } catch (err) {
      if (err instanceof ApiError) throw err
      throw new ApiError(500, { detail: 'Une erreur est survenue.' })
    }
  }

  async function logout() {
    await logoutRequest().catch(() => {})
    setUser({ authenticated: false })
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans un AuthProvider')
  return ctx
}
