import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import Contato from './pages/Contato.jsx'
import GenreList from './pages/GenreListPage.jsx'
import Home from './pages/Home.jsx'
import MovieDetailPage from './pages/MovieDetailPage.jsx'
import MovieListPage from './pages/MovieListPage.jsx'
import MoviesByGenrePage from './pages/MoviesByGenrePage.jsx'
import PageNotFound from './pages/PageNotFound.jsx'
import WatchlistPage from './pages/WatchlistPage.jsx'
import WatchedPage from './pages/WatchedPage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import AdminAuthPage from './pages/AdminAuthPage.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <AuthPage />  
  },
  {
    path: '/admin/auth',
    element: <AdminAuthPage />
  },
  {
    path: '/admin/dashboard',
    element: <AdminDashboard />
  },
  {
    path: '/admin/users',
    element: <AdminDashboard />
  },
  {
    path: '/admin/ratings',
    element: <AdminDashboard />
  },
  {
    path: '/admin/stats',
    element: <AdminDashboard />
  },
  {
    path: '/app',  
    element: <App />,
    children: [
      { index: true, element: <Home /> },  
      { path: 'movies', element: <MovieListPage /> },  
      { path: 'movies/:id', element: <MovieDetailPage /> }, 
      { path: 'watchlist', element: <WatchlistPage /> },
      { path: 'watched', element: <WatchedPage /> },
      { path: 'genre', element: <GenreList /> },
      { path: 'genres/:id', element: <MoviesByGenrePage /> },
      { path: 'contato', element: <Contato /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: '*', element: <PageNotFound /> }
    ]
  }
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)