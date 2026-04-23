import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authService } from '@/services/authService'
import type { User } from '@/types'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (accessToken: string, refreshToken: string, user: User) => void
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      if (authService.isAuthenticated()) {
        try {
          const u = await authService.getCurrentUser()
          setUser(u)
        } catch {
          authService.clearTokens()
        }
      }
      setIsLoading(false)
    }
    init()
  }, [])

  const login = (accessToken: string, refreshToken: string, userData: User) => {
    authService.saveTokens(accessToken, refreshToken)
    setUser(userData)
  }

  const logout = () => {
    authService.clearTokens()
    setUser(null)
  }

  const refreshUser = async () => {
    const u = await authService.getCurrentUser()
    setUser(u)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
