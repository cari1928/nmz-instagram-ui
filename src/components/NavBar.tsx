import { NavLink, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth'

/** Top navigation, shown on the app pages (which require a signed-in user). */
export default function NavBar() {
  const { userId, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <nav className="nav">
      <NavLink to="/" end>
        Feed
      </NavLink>
      <NavLink to="/new">New post</NavLink>
      <NavLink to={`/users/${userId}`}>Profile</NavLink>
      <button type="button" className="nav-logout" onClick={handleLogout}>
        Logout
      </button>
    </nav>
  )
}
