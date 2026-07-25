import { Link } from 'react-router-dom'
import { ChevronRight, MapPin, Users, RefreshCw, Clock, CheckCircle2 } from 'lucide-react'
import type { Servicio } from '../types'
import { formatDateShort } from '../../../utils/format'

const estadoStyle: Record<string, string> = {
  activo:     'border border-ok-bd bg-ok-bg text-ok-fg',
  suspendido: 'border border-warn-bd bg-warn-bg text-warn-fg',
  finalizado: 'border border-off-bd bg-off-bg text-off-fg',
}

const estadoLabel: Record<string, string> = {
  activo: 'Activo', suspendido: 'Suspendido', finalizado: 'Finalizado',
}

interface Props {
  servicio:       Servicio
  operarios?:     string[]  // nombres para mostrar (puede fallar si empleados no cargó)
  asignados?:     number    // conteo directo desde turnos (siempre fiable)
}

export default function ServicioCard({ servicio: s, operarios, asignados }: Props) {
  const desde  = formatDateShort(s.fecha_inicio)
  const hasta  = formatDateShort(s.fecha_fin)

  return (
    <Link
      to={`/servicios/${s.id}`}
      className="flex items-center gap-3.5 border-b border-ui-divider bg-surface px-4 py-4 transition-colors last:border-b-0 hover:bg-surface-hover"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="truncate text-[15px] font-semibold text-fg">{s.nombre}</p>
        </div>

        {s.nombre_cliente && (
          <p className="truncate text-xs text-fg-muted">{s.nombre_cliente}</p>
        )}

        {s.nombre_localizacion && (
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-fg-subtle">
            <MapPin size={10} />
            {s.nombre_localizacion}
          </p>
        )}

        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          {s.tipo && (
            <span className="flex items-center gap-1 text-xs text-fg-subtle">
              {s.tipo === 'recurrente'
                ? <RefreshCw size={10} />
                : <Clock size={10} />}
              {s.tipo === 'recurrente' ? 'Recurrente' : 'Una vez'}
            </span>
          )}
          {(desde || hasta) && (
            <span className="text-xs text-fg-subtle">
              {desde} {hasta ? `→ ${hasta}` : ''}
            </span>
          )}
          <PersonalBadge
            operarios={operarios}
            asignados={asignados}
            planCnt={s.cantidad_personal ?? 0}
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${estadoStyle[s.estado] ?? estadoStyle.activo}`}>
          {estadoLabel[s.estado] ?? s.estado}
        </span>
        <ChevronRight size={15} className="text-fg-subtle" />
      </div>
    </Link>
  )
}

// ── Sub-componente: indicador de personal ────────────────────────────────────

function PersonalBadge({
  operarios,
  asignados,
  planCnt,
}: {
  operarios?: string[]
  asignados?: number
  planCnt:    number
}) {
  // asignados es el conteo fiable desde la query directa de turnos.
  // operarios puede tener menos nombres si el lookup de empleados es parcial,
  // pero la cantidad es siempre correcta.
  const asigCnt = asignados ?? operarios?.length ?? 0

  if (asigCnt === 0 && planCnt === 0) return null

  const isFull    = planCnt > 0 && asigCnt >= planCnt
  const isPartial = asigCnt > 0 && (!planCnt || asigCnt < planCnt)

  const colorCls = isFull    ? 'text-ok-fg' :
                   isPartial ? 'text-brand'     :
                               'text-fg-subtle'     // 0 asignados

  // Texto a mostrar para los asignados
  let asigLabel: string
  if (asigCnt === 0) {
    asigLabel = 'sin asignar'
  } else if (operarios && operarios.length === asigCnt && asigCnt <= 2) {
    asigLabel = operarios.join(', ')
  } else {
    asigLabel = `${asigCnt} asignado${asigCnt !== 1 ? 's' : ''}`
  }

  return (
    <span className={`flex items-center gap-1 text-xs font-medium ${colorCls}`}>
      {isFull
        ? <CheckCircle2 size={11} />
        : <Users size={10} className={asigCnt === 0 ? 'text-fg-subtle' : ''} />
      }
      <span className={asigCnt === 0 ? 'font-normal' : ''}>{asigLabel}</span>
      {planCnt > 0 && (
        <span className="font-normal text-fg-subtle">
          {asigCnt > 0 ? `· ${planCnt} plan.` : `· ${planCnt} planeados`}
        </span>
      )}
    </span>
  )
}
