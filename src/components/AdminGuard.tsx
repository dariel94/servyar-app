import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ShieldOff } from 'lucide-react'

/**
 * Protege rutas que solo puede ver un usuario con rol "admin".
 * - Si no está autenticado → redirige a /login
 * - Si está autenticado pero no es admin → muestra pantalla de acceso denegado
 */
export default function AdminGuard() {
  const { isAuthenticated, rol } = useAuth()

  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (rol !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-32 px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center">
          <ShieldOff size={32} className="text-rose-400" strokeWidth={1.5} />
        </div>
        <div>
          <p className="font-semibold text-slate-800 text-base">Acceso restringido</p>
          <p className="text-sm text-slate-400 mt-1">
            Esta sección es solo para administradores.
          </p>
        </div>
        <a
          href="/"
          className="mt-2 text-sm font-medium text-teal-600 hover:underline"
        >
          Volver al inicio
        </a>
      </div>
    )
  }

  return <Outlet />
}
