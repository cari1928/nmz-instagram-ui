import { Navigate, Outlet, useLocation, type Location } from 'react-router'
import { useAuth } from './useAuth'

/**
 * Route wrapper for /login and /register: signed-in users go back to the page they were sent
 * away from (saved by RequireAuth), or to the feed.
 */
export default function PublicOnly() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (isAuthenticated) {
    const from = (location.state as { from?: Location } | null)?.from
    return <Navigate to={from ? `${from.pathname}${from.search}` : '/'} replace />
  }
  return <Outlet />
}
