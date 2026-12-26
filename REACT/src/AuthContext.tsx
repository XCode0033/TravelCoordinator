import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { API_URL } from '../tools/API_URL'

interface User {
  user_id: number
  email: string
  display_name: string
}

interface AuthContextValue {
  user: User | null
  setUser: (user: User | null) => void
  isAuthLoading: boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true)

  useEffect(() => {
    async function rehydrateUser() {
      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          credentials: 'include'
        })
        if (!res.ok) {
          setUser(null)
          return
        }
        const data = await res.json()
        setUser(data.user)
      } catch (err) {
        setUser(null)
      } finally {
        setIsAuthLoading(false)
      }
    }

    rehydrateUser()
  }, [])

  return (
    <AuthContext.Provider value={{ user, setUser, isAuthLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
