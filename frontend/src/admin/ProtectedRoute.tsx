import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

export default function ProtectedRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) return null
  if (!user?.authenticated) return <Navigate to="/organisateur/connexion" replace />

  return <Outlet />
}
