import { createContext } from 'react'

export interface AuthState {
  token: string | null
  userId: string | null
  username: string | null
  isAuthenticated: boolean
  /** Stores the token and signs the user in; throws if the token is not usable. */
  login: (token: string) => void
  logout: () => void
}

export const AuthContext = createContext<AuthState | null>(null)
