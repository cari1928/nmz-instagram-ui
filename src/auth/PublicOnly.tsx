import { Navigate, Outlet } from 'react-router'
import { useAuth } from './useAuth'

/** Route wrapper for /login and /register: signed-in users go to the feed instead. */
export default function PublicOnly() {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}
