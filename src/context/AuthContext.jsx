"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getCurrentUser, logout as apiLogout } from "../Service/authService"
import { DEMO_PREVIEW_AVAILABLE, DEMO_TOKEN, setDemoPreviewEnabled } from "../Service/demoPreview"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const router = useRouter()

  useEffect(() => {
    let isMounted = true

    const checkUser = async () => {
      try {
        // Demo sessions are deliberately local-only and unavailable in production.
        try {
          const localToken = localStorage.getItem('meridian_token')
          const localUserStr = localStorage.getItem('meridian_user')
          if (localToken?.startsWith('demo_')) {
            if (DEMO_PREVIEW_AVAILABLE && localUserStr) {
              const localUser = JSON.parse(localUserStr)
              if (isMounted) {
                setUser(localUser)
                setToken(localToken)
                setIsDemoMode(true)
                setDemoPreviewEnabled(true)
              }
              return
            }

            localStorage.removeItem('meridian_token')
            localStorage.removeItem('meridian_user')
            setDemoPreviewEnabled(false)
          }
        } catch {}

        const result = await getCurrentUser()
        if (!isMounted) return

        if (result && result.user) {
          setUser(result.user)
          setToken("authenticated")
          setIsDemoMode(false)
          setDemoPreviewEnabled(false)
        } else {
          setUser(null)
          setToken(null)
          setIsDemoMode(false)
          setDemoPreviewEnabled(false)
          try {
            localStorage.removeItem('meridian_token')
            localStorage.removeItem('meridian_user')
          } catch {}
        }
      } catch {
        if (!isMounted) return
        setUser(null)
        setToken(null)
        setIsDemoMode(false)
        setDemoPreviewEnabled(false)
        try {
          localStorage.removeItem('meridian_token')
          localStorage.removeItem('meridian_user')
        } catch {}
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    checkUser()

    return () => {
      isMounted = false
    }
  }, [])

  const login = (userData, jwtToken) => {
    const demoSession = DEMO_PREVIEW_AVAILABLE && Boolean(jwtToken?.startsWith('demo_'))
    setUser(userData)
    setToken(jwtToken || "authenticated")
    setIsDemoMode(demoSession)
    setDemoPreviewEnabled(demoSession)
    try {
      if (jwtToken) localStorage.setItem('meridian_token', jwtToken)
      localStorage.setItem('meridian_user', JSON.stringify(userData))
    } catch (error) {
      console.error('Storage write error', error)
    }
  }

  const demoLogin = () => {
    if (!DEMO_PREVIEW_AVAILABLE) return

    const demoUser = {
      id: 1,
      user_id: 1,
      name: 'Alex Johnson',
      first_name: 'Alex',
      last_name: 'Johnson',
      email: 'alex.johnson@meridian.io',
      role: 'Product Lead',
      avatar: '#8b5cf6',
      initials: 'AJ',
      workspace: 'Meridian Studio'
    }

    login(demoUser, DEMO_TOKEN)
    router.push('/dashboard')
  }

  const logout = async () => {
    try {
      if (!isDemoMode) {
        await apiLogout()
      }
    } catch (err) {
      console.error('Logout API error:', err)
    } finally {
      setUser(null)
      setToken(null)
      setIsDemoMode(false)
      setDemoPreviewEnabled(false)
      try {
        localStorage.removeItem('meridian_token')
        localStorage.removeItem('meridian_user')
      } catch (e) {
        console.error('Storage clear error', e)
      }
      router.push('/')
    }
  }

  const isAuthenticated = Boolean(token)

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isDemoMode,
        login,
        demoLogin,
        logout,
      }}
    >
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