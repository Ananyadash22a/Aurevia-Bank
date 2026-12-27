import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('aurevia-user') || 'null')
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('aurevia-token')))
  const navigate = useNavigate()

  useEffect(() => {
    const expire = () => {
      setUser(null)
      setLoading(false)
      navigate('/login', { replace: true })
    }
    window.addEventListener('aurevia:session-expired', expire)
    return () => window.removeEventListener('aurevia:session-expired', expire)
  }, [navigate])

  useEffect(() => {
    if (!localStorage.getItem('aurevia-token')) {
      setLoading(false)
      return
    }
    api.get('/profile')
      .then(({ data }) => {
        setUser(data)
        localStorage.setItem('aurevia-user', JSON.stringify(data))
      })
      .catch(() => {
        localStorage.removeItem('aurevia-token')
        localStorage.removeItem('aurevia-user')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const establishSession = (data) => {
    localStorage.setItem('aurevia-token', data.token)
    localStorage.setItem('aurevia-user', JSON.stringify(data.user))
    setUser(data.user)
  }

  const logout = () => {
    localStorage.removeItem('aurevia-token')
    localStorage.removeItem('aurevia-user')
    setUser(null)
    navigate('/', { replace: true })
  }

  const value = useMemo(() => ({ user, loading, establishSession, logout }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
