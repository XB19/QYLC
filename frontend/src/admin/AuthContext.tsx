import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { ApiError } from '../api/client'
import type { AuthUser } from '../api/types'

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function loadStaffUser(userId: string, email: string): Promise<AuthUser> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('is_staff, full_name')
    .eq('id', userId)
    .single()

  if (!profile?.is_staff) return { authenticated: false }
  return {
    authenticated: true,
    username: email,
    full_name: profile.full_name || email,
    is_staff: true,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession()
      .then(async ({ data: { session } }) => {
        if (!session?.user) {
          setUser({ authenticated: false })
        } else {
          setUser(await loadStaffUser(session.user.id, session.user.email ?? ''))
        }
      })
      .catch(() => setUser({ authenticated: false }))
      .finally(() => setIsLoading(false))
  }, [])

  async function login(username: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: username, password })
    if (error || !data.user) {
      throw new ApiError(400, { detail: 'Identifiants invalides.' })
    }

    const staffUser = await loadStaffUser(data.user.id, data.user.email ?? username)
    if (!staffUser.authenticated) {
      await supabase.auth.signOut()
      throw new ApiError(403, { detail: "Ce compte n'a pas accès à l'espace organisateur." })
    }

    setUser(staffUser)
  }

  async function logout() {
    await supabase.auth.signOut().catch(() => {})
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
