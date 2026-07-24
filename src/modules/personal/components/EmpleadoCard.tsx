import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import type { Empleado } from '../types'
import { getFotoUrl } from '../api'
import { formatDateShort } from '../../../utils/format'
import StatusPill, { type StatusVariant } from '../../../components/ui/StatusPill'

const estadoVariant: Record<string, StatusVariant> = {
  activo: 'ok',
  inactivo: 'off',
  suspendido: 'warn',
}

const estadoLabel: Record<string, string> = {
  activo: 'Activo',
  inactivo: 'Inactivo',
  suspendido: 'Suspendido',
}

function getInitials(e: Empleado) {
  return `${e.nombre[0] ?? ''}${e.apellido[0] ?? ''}`.toUpperCase()
}

export default function EmpleadoCard({ empleado: e }: { empleado: Empleado }) {
  const fotoUrl = getFotoUrl(e)

  const meta = [
    e.legajo_num ? `#${e.legajo_num}` : null,
    e.categoria || null,
    formatDateShort(e.fecha_ingreso),
  ].filter(Boolean).join(' · ')

  return (
    <Link
      to={`/personal/${e.id}`}
      className="flex items-center gap-3.5 rounded-xl border border-ui-border bg-surface px-4 py-3.5 shadow-xs transition-colors hover:bg-surface-hover active:bg-surface-hover"
    >
      {/* Avatar */}
      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-bg text-sm font-semibold text-brand ring-1 ring-accent-bd">
        {fotoUrl
          ? <img src={fotoUrl} alt="" className="w-full h-full object-cover" />
          : getInitials(e)
        }
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="truncate text-[14px] font-semibold leading-snug text-fg">
          {e.apellido}, {e.nombre}
        </p>
        {e.puesto && (
          <p className="mt-0.5 truncate text-xs text-fg-body">{e.puesto}</p>
        )}
        {meta && (
          <p className="mt-0.5 truncate text-xs font-medium text-fg-muted">{meta}</p>
        )}
      </div>

      {/* Estado + chevron */}
      <div className="flex items-center gap-1.5 shrink-0">
        <StatusPill variant={estadoVariant[e.estado] ?? 'off'}>
          {estadoLabel[e.estado] ?? e.estado}
        </StatusPill>
        <ChevronRight size={15} className="text-fg-subtle" />
      </div>
    </Link>
  )
}
