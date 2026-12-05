import { BrowserRouter, Route, Routes } from 'react-router'
import AuthProvider from './auth/AuthProvider'
import PublicOnly from './auth/PublicOnly'
import RequireAuth from './auth/RequireAuth'
import Layout from './components/Layout'
import FeedPage from './pages/FeedPage'
import FollowListPage from './pages/FollowListPage'
import LoginPage from './pages/LoginPage'
import NewPostPage from './pages/NewPostPage'
import NotFoundPage from './pages/NotFoundPage'
import ProfilePage from './pages/ProfilePage'
import RegisterPage from './pages/RegisterPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicOnly />}>
            <Route path="/login" element={<main className="content"><LoginPage /></main>} />
            <Route path="/register" element={<main className="content"><RegisterPage /></main>} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route element={<Layout />}>
              <Route path="/" element={<FeedPage />} />
              <Route path="/new" element={<NewPostPage />} />
              <Route path="/users/:userId" element={<ProfilePage />} />
              <Route path="/users/:userId/followers" element={<FollowListPage kind="followers" />} />
              <Route path="/users/:userId/following" element={<FollowListPage kind="following" />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
