import { createBrowserRouter, Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar/Navbar'
import ChatModal from '../components/ChatModal/ChatModal'
import { ToastProvider } from '../components/Toast/ToastProvider'
import HomePage from '../pages/HomePage/HomePage'
import CatalogPage from '../pages/CatalogPage/CatalogPage'
import MovieDetailPage from '../pages/MovieDetailPage/MovieDetailPage'
import LoginPage from '../pages/LoginPage/LoginPage'
import ProfilePage from '../pages/ProfilePage/ProfilePage'
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute'

// eslint-disable-next-line react-refresh/only-export-components
const Layout = () => (
  <ToastProvider>
    <Navbar />
    <Outlet />
    <ChatModal />
  </ToastProvider>
)

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/movies', element: <CatalogPage /> },
      { path: '/movies/:id', element: <MovieDetailPage /> },
      { path: '/login', element: <LoginPage /> },
      {
        path: '/profile',
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
    ],
  },
])

export default router
