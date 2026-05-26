import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

/**
 * Bloquea el acceso de operarios a rutas de gestión.
 * Si el usuario es operario → redirige a inicio.
 */
export default function OperarioGuard() {
  const { isAuthenticated, rol } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (rol === 'operario')  return <Navigate to="/" replace />
  return <Outlet />
}
