import { useAuth } from '../../../hooks/useAuth'
import FichadaPage from './FichadaPage'
import AsistenciaListPage from './AsistenciaListPage'

/**
 * Vista unificada de asistencia.
 * - Operario → pantalla de fichada (entrada/salida)
 * - Admin / Supervisor / Gerencia → lista de fichadas del día
 */
export default function AsistenciaPage() {
  const { rol } = useAuth()
  if (rol === 'operario') return <FichadaPage />
  return <AsistenciaListPage />
}
