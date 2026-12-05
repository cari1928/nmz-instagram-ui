import { BrowserRouter, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import FeedPage from './pages/FeedPage'
import LoginPage from './pages/LoginPage'
import NewPostPage from './pages/NewPostPage'
import NotFoundPage from './pages/NotFoundPage'
import ProfilePage from './pages/ProfilePage'
import RegisterPage from './pages/RegisterPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<main className="content"><LoginPage /></main>} />
        <Route path="/register" element={<main className="content"><RegisterPage /></main>} />
        <Route element={<Layout />}>
          <Route path="/" element={<FeedPage />} />
          <Route path="/new" element={<NewPostPage />} />
          <Route path="/users/:userId" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
