import { useState }                        from 'react'
import { GraduationCap, ChevronDown, ChevronUp, Users } from 'lucide-react'
import { useCapacitacionesByEmpleado }     from '../hooks/useSupervision'
import type { Capacitacion }               from '../types'

interface Props { empleadoId: string }

export default function CapacitacionesLegajoTab({ empleadoId }: Props) {
  const { data: caps = [], isLoading } = useCapacitacionesByEmpleado(empleadoId)

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  if (caps.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center px-6">
        <GraduationCap size={40} strokeWidth={1} className="text-slate-200" />
        <p className="text-sm text-slate-400">Sin capacitaciones registradas</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
        {caps.length} capacitación{caps.length !== 1 ? 'es' : ''}
      </p>
      {caps.map(c => <CapRow key={c.id} cap={c} />)}
    </div>
  )
}

function CapRow({ cap: c }: { cap: Capacitacion }) {
  const [expanded, setExpanded] = useState(false)

  const fecha      = new Date(c.fecha).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })
  const servNombre = c.expand?.servicio?.nombre
  const total      = Array.isArray(c.empleados_presentes) ? c.empleados_presentes.length : 0

  return (
    <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
      <button className="w-full text-left px-4 py-3" onClick={() => setExpanded(p => !p)}>
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center shrink-0">
            <GraduationCap size={14} className="text-teal-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800">{c.tema}</p>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="text-xs text-slate-400">{fecha}</span>
              {servNombre && (
                <span className="text-xs text-teal-600 font-medium">{servNombre}</span>
              )}
              {total > 1 && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Users size={10} />
                  {total} asistentes
                </span>
              )}
            </div>
          </div>
          {expanded
            ? <ChevronUp size={15} className="text-slate-300 shrink-0 mt-1" />
            : <ChevronDown size={15} className="text-slate-300 shrink-0 mt-1" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-stone-100 px-4 py-3 ml-11 space-y-2">
          {c.resultado && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-0.5">Resultado</p>
              <p className="text-sm text-slate-700">{c.resultado}</p>
            </div>
          )}
          {c.observaciones && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-0.5">Observaciones</p>
              <p className="text-sm text-slate-600">{c.observaciones}</p>
            </div>
          )}
          {total > 1 && Array.isArray(c.empleados_presentes) && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">Otros asistentes</p>
              <div className="flex flex-wrap gap-1.5">
                {c.empleados_presentes.map((e, i) => (
                  <span key={i} className="text-xs bg-stone-100 text-slate-600 px-2 py-0.5 rounded-full">
                    {e.apellido} {e.nombre[0]}.
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
