import { NavLink } from 'react-router'

/** Top navigation. Logout is a placeholder until ticket-7-2 adds auth state. */
export default function NavBar() {
  return (
    <nav className="nav">
      <NavLink to="/" end>
        Feed
      </NavLink>
      <NavLink to="/new">New post</NavLink>
      <NavLink to="/users/me">Profile</NavLink>
      <button type="button" className="nav-logout">
        Logout
      </button>
    </nav>
  )
}
