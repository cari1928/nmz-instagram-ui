import { Outlet } from 'react-router'
import NavBar from './NavBar'

/** Navigation bar plus a content area for the app pages. */
export default function Layout() {
  return (
    <>
      <NavBar />
      <main className="content">
        <Outlet />
      </main>
    </>
  )
}
