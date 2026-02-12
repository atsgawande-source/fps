import { useState, useEffect, createContext, useContext, ReactNode } from 'react'
import { authAPI } from '../services/api'
import { User } from '../types'

interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token')
      if (token) {
        try {
          // Jenvha page refresh hote, tenvha user data parat milvane
          const response = await authAPI.getMe()
          setUser(response.data)
        } catch (error) {
          console.error("Session expired")
          localStorage.removeItem('access_token')
          setUser(null)
        }
      }
      setIsLoading(false)
    }

    checkAuth()
  }, [])

  const login = async (username: string, password: string) => {
    try {
      // 1. Backend la request pathvne (api.ts madhe Form-Data logic aahe)
      const response = await authAPI.login({ username, password })
      
      // 2. Token store karne
      localStorage.setItem('access_token', response.data.access_token)
      
      // 3. User info milvane (Role vgere sathi)
      const userResponse = await authAPI.getMe()
      setUser(userResponse.data)
      
    } catch (error) {
      // Error parat throw kara jyamule Login.tsx madhe to handle karta yeil
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    setUser(null)
    window.location.href = '/login' // Logout nantar direct login var
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}