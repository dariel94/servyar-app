import { Link } from 'react-router-dom'
import { ChevronRight, MapPin, Users, RefreshCw, Clock } from 'lucide-react'
import type { Servicio } from '../types'
import { formatDateShort } from '../../../utils/format'

const estadoStyle: Record<string, string> = {
  activo:     'bg-emerald-50 text-emerald-700 border border-emerald-200',
  suspendido: 'bg-amber-50 text-amber-700 border border-amber-200',
  finalizado: 'bg-slate-100 text-slate-500 border border-slate-200',
}

const estadoLabel: Record<string, string> = {
  activo: 'Activo', suspendido: 'Suspendido', finalizado: 'Finalizado',
}

export default function ServicioCard({ servicio: s, operarios }: { servicio: Servicio; operarios?: string[] }) {
  const desde  = formatDateShort(s.fecha_inicio)
  const hasta  = formatDateShort(s.fecha_fin)

  return (
    <Link
      to={`/servicios/${s.id}`}
      className="flex items-center gap-3.5 bg-white px-4 py-4 border-b border-stone-100 active:bg-stone-50 transition-colors"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="font-semibold text-slate-800 truncate text-[15px]">{s.nombre}</p>
        </div>

        {s.nombre_cliente && (
          <p className="text-xs text-slate-500 truncate">{s.nombre_cliente}</p>
        )}

        {s.nombre_localizacion && (
          <p className="text-xs text-slate-400 truncate flex items-center gap-1 mt-0.5">
            <MapPin size={10} />
            {s.nombre_localizacion}
          </p>
        )}

        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          {s.tipo && (
            <span className="flex items-center gap-1 text-xs text-slate-400">
              {s.tipo === 'recurrente'
                ? <RefreshCw size={10} />
                : <Clock size={10} />}
              {s.tipo === 'recurrente' ? 'Recurrente' : 'Una vez'}
            </span>
          )}
          {(desde || hasta) && (
            <span className="text-xs text-slate-400">
              {desde} {hasta ? `→ ${hasta}` : ''}
            </span>
          )}
          {operarios && operarios.length > 0 ? (
            <span className="flex items-center gap-1 text-xs text-teal-600 font-medium">
              <Users size={10} />
              {operarios.slice(0, 2).join(', ')}
              {operarios.length > 2 && ` +${operarios.length - 2} más`}
            </span>
          ) : s.cantidad_personal > 0 ? (
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <Users size={10} />
              {s.cantidad_personal} pers. planeadas
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${estadoStyle[s.estado] ?? estadoStyle.activo}`}>
          {estadoLabel[s.estado] ?? s.estado}
        </span>
        <ChevronRight size={15} className="text-slate-300" />
      </div>
    </Link>
  )
}
