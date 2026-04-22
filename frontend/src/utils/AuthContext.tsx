import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react'
import api from '../api/axios'
import { User } from '../types'

interface AuthContextType {
  currentUser: User | null
  loading: boolean
  login: (userData: User, token: string) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const token = sessionStorage.getItem('token')
        if (token) {
          const res = await api.get('/users/profile')
          setCurrentUser({ role: 'user', userEmail: res.data.userEmail })
        }
      } catch (err) {
        console.error('Token ไม่ถูกต้อง หรือหมดอายุ:', err)
        sessionStorage.removeItem('token')
        setCurrentUser(null)
      } finally {
        setLoading(false)
      }
    }
    verifyUser()
  }, [])

  const login = (userData: User, token: string) => {
    setCurrentUser(userData)
    sessionStorage.setItem('token', token)
  }

  const logout = async () => {
    try {
      await api.post('/users/logout', currentUser?.userId)
    } catch (err) {
      console.error('Logout API failed:', err)
    } finally {
      setCurrentUser(null)
      sessionStorage.removeItem('token')
    }
  }

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
