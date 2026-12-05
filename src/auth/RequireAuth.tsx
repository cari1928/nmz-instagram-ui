import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './useAuth'

/** Route wrapper for the app pages: sends anonymous users to /login, remembering where they were. */
export default function RequireAuth() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}
