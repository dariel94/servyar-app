import { useState } from 'react'
import { CalendarCheck } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import PageHeader from '../../../components/ui/PageHeader'
import FichadaPage from './FichadaPage'
import AsistenciaListPage from './AsistenciaListPage'
import AsistenciaServiciosPage from './AsistenciaServiciosPage'

/**
 * Vista unificada de asistencia.
 * - Operario → pantalla de fichada (entrada/salida)
 * - Admin / Supervisor / Gerencia → lista de fichadas del día
 */
export default function AsistenciaPage() {
  const { rol } = useAuth()
  const [vista, setVista] = useState<'mensual' | 'diaria'>('mensual')

  if (rol === 'operario') return <FichadaPage />

  return (
    <div className="flex h-full flex-col bg-canvas">
      <PageHeader
        Icon={CalendarCheck}
        title="Asistencia"
        actions={
          <div className="flex items-center gap-0.5 rounded-md border border-ui-border bg-surface-2 p-0.5">
            <button
              type="button"
              onClick={() => setVista('mensual')}
              className={`h-7 rounded px-3 text-[12px] font-medium transition-colors ${
                vista === 'mensual'
                  ? 'bg-surface text-fg shadow-xs'
                  : 'text-fg-muted hover:text-fg'
              }`}
            >
              Resumen mensual
            </button>
            <button
              type="button"
              onClick={() => setVista('diaria')}
              className={`h-7 rounded px-3 text-[12px] font-medium transition-colors ${
                vista === 'diaria'
                  ? 'bg-surface text-fg shadow-xs'
                  : 'text-fg-muted hover:text-fg'
              }`}
            >
              Fichadas del día
            </button>
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto px-4 py-4 lg:px-8 lg:py-6">
        {vista === 'mensual' ? <AsistenciaServiciosPage /> : <AsistenciaListPage />}
      </div>
    </div>
  )
}
