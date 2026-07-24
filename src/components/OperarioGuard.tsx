import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const SIN_ACCESO_GESTION = ['operario', 'encargado']

/**
 * Bloquea el acceso de operario y encargado a rutas de gestión.
 * Ambos roles tienen acceso limitado a su propio ámbito (fichada propia u
 * operario, fichadas de su equipo encargado) — ver docs/plan-requerimientos-16-7.md Fase 1.
 */
export default function OperarioGuard() {
  const { isAuthenticated, rol } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (SIN_ACCESO_GESTION.includes(rol)) return <Navigate to="/" replace />
  return <Outlet />
}
