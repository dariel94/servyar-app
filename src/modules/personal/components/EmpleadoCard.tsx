import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import type { Empleado } from '../types'
import { getFotoUrl } from '../api'
import { formatDateShort } from '../../../utils/format'

const estadoStyle: Record<string, string> = {
  activo:     'bg-emerald-50 text-emerald-700 border border-emerald-200',
  inactivo:   'bg-slate-100 text-slate-500 border border-slate-200',
  suspendido: 'bg-amber-50 text-amber-700 border border-amber-200',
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
      className="flex items-center gap-3.5 bg-white px-4 py-4 border-b border-stone-100 active:bg-stone-50 transition-colors"
    >
      {/* Avatar */}
      <div className="w-11 h-11 rounded-full bg-teal-50 text-teal-700 font-semibold text-sm flex items-center justify-center shrink-0 overflow-hidden ring-1 ring-teal-100">
        {fotoUrl
          ? <img src={fotoUrl} alt="" className="w-full h-full object-cover" />
          : getInitials(e)
        }
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-slate-800 truncate text-[15px] leading-snug">
          {e.apellido}, {e.nombre}
        </p>
        {e.puesto && (
          <p className="text-xs text-slate-500 truncate mt-0.5">{e.puesto}</p>
        )}
        {meta && (
          <p className="text-xs text-slate-400 truncate mt-0.5 font-medium">{meta}</p>
        )}
      </div>

      {/* Estado + chevron */}
      <div className="flex items-center gap-1.5 shrink-0">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${estadoStyle[e.estado] ?? estadoStyle.inactivo}`}>
          {estadoLabel[e.estado] ?? e.estado}
        </span>
        <ChevronRight size={15} className="text-slate-300" />
      </div>
    </Link>
  )
}
