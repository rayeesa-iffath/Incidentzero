import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { loadUsers, saveUsers } from '../services/storage'
import type { User } from '../types'

export interface AuthContextValue {
  user: User | null
  demoMode: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => void
  launchDemo: () => Promise<boolean>
}

const LOCAL_USER_KEY = 'incidentzero:currentUser'
const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [demoMode, setDemoMode] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_USER_KEY)
      if (raw) {
        setUser(JSON.parse(raw) as User)
      }
    } catch {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    if (user) {
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(LOCAL_USER_KEY)
    }
  }, [user])

  const login = async (email: string, password: string) => {
    const users = loadUsers()
    const match = users.find((entry) => entry.email.toLowerCase() === email.toLowerCase() && entry.password === password)
    if (!match) {
      return false
    }
    setUser(match)
    setDemoMode(match.role === 'demo')
    return true
  }

  const register = async (name: string, email: string, password: string) => {
    const users = loadUsers()
    if (users.some((entry) => entry.email.toLowerCase() === email.toLowerCase())) {
      return false
    }
    const newUser: User = {
      id: `USR-${Date.now()}`,
      name,
      email,
      password,
      role: 'analyst',
    }
    const next = [...users, newUser]
    saveUsers(next)
    setUser(newUser)
    setDemoMode(false)
    return true
  }

  const logout = () => {
    setUser(null)
    setDemoMode(false)
  }

  const launchDemo = async () => {
    const users = loadUsers()
    const demoUser = users.find((entry) => entry.role === 'demo')
    if (!demoUser) return false
    setUser(demoUser)
    setDemoMode(true)
    return true
  }

  const value = useMemo(
    () => ({ user, demoMode, login, register, logout, launchDemo }),
    [user, demoMode],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
