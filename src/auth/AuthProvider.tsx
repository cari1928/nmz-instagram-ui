import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setUnauthorizedHandler } from '../api/client'
import { AuthContext, type AuthState } from './AuthContext'
import { decodeToken, isUsable } from './jwt'
import { clearStoredToken, getStoredToken, storeToken } from './tokenStorage'

/** The stored token if it is still usable; anything else is discarded. */
function readInitialToken(): string | null {
  const token = getStoredToken()
  if (token === null) {
    return null
  }
  if (!isUsable(token)) {
    clearStoredToken()
    return null
  }
  return token
}

/** Keeps the login state in one place and in sync with localStorage. */
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readInitialToken)

  const login = useCallback((newToken: string) => {
    if (!isUsable(newToken)) {
      throw new Error('The server returned an unusable token')
    }
    storeToken(newToken)
    setToken(newToken)
  }, [])

  const logout = useCallback(() => {
    clearStoredToken()
    setToken(null)
  }, [])

  // A 401 from any call means the server no longer accepts the token
  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  const value = useMemo<AuthState>(() => {
    const claims = token ? decodeToken(token) : null
    return {
      token,
      userId: claims?.userId ?? null,
      username: claims?.username ?? null,
      isAuthenticated: token !== null,
      login,
      logout,
    }
  }, [token, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
