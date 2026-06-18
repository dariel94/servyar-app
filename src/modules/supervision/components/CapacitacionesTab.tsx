import { useState } from 'react'
import { GraduationCap, Plus, X, Users, ChevronDown, ChevronUp, Trash2, CheckCircle2 } from 'lucide-react'
import { useCapacitaciones, useCreateCapacitacion, useDeleteCapacitacion } from '../hooks/useSupervision'
import { useServicios }        from '../../servicios/hooks/useServicios'
import { useEmpleados }        from '../../personal/hooks/useEmpleados'
import { useAllAsignacionesActivas } from '../../asignaciones/hooks/useAsignaciones'
import { useAuth }             from '../../../hooks/useAuth'
import type { Capacitacion, EmpleadoPresente } from '../types'

type View = 'list' | 'new'

export default function CapacitacionesTab() {
  const [view, setView] = useState<View>('list')
  return view === 'list'
    ? <CapacitacionesList onNew={() => setView('new')} />
    : <NuevaCapacitacionForm onBack={() => setView('list')} />
}

// ── Lista ─────────────────────────────────────────────────────────────────────

function CapacitacionesList({ onNew }: { onNew: () => void }) {
  const { data: caps = [], isLoading } = useCapacitaciones()
  const { mutate: del }                = useDeleteCapacitacion()

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  return (
    <div>
      {caps.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-16 text-center px-6">
          <GraduationCap size={40} strokeWidth={1} className="text-slate-200" />
          <p className="text-sm text-slate-400">Sin capacitaciones registradas</p>
        </div>
      )}

      <div className="divide-y divide-stone-100">
        {caps.map(c => (
          <CapacitacionRow key={c.id} cap={c} onDelete={() => del(c.id)} />
        ))}
      </div>

      <button
        onClick={onNew}
        className="fixed bottom-6 right-6 w-14 h-14 bg-teal-600 text-white rounded-full flex items-center justify-center hover:bg-teal-700 active:bg-teal-700 transition-colors z-20"
        style={{ boxShadow: '0 8px 20px rgba(15,118,110,.3)' }}
        aria-label="Nueva capacitación"
      >
        <Plus size={24} />
      </button>
    </div>
  )
}

function CapacitacionRow({ cap: c, onDelete }: { cap: Capacitacion; onDelete: () => void }) {
  const [expanded,   setExpanded]   = useState(false)
  const [confirming, setConfirming] = useState(false)

  const fecha     = new Date(c.fecha).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })
  const empleados = Array.isArray(c.empleados_presentes) ? c.empleados_presentes : []
  const servNombre = c.expand?.servicio?.nombre

  return (
    <div className="bg-white px-4 py-3">
      <button className="w-full text-left" onClick={() => setExpanded(p => !p)}>
        <div className="flex items-start gap-3">
          <GraduationCap size={16} className="text-teal-500 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800">{c.tema}</p>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="text-xs text-slate-400">{fecha}</span>
              {servNombre && (
                <span className="text-xs text-teal-600 font-medium">{servNombre}</span>
              )}
              {empleados.length > 0 && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Users size={10} />
                  {empleados.length} asistente{empleados.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
          {expanded ? <ChevronUp size={15} className="text-slate-300 shrink-0 mt-1" /> : <ChevronDown size={15} className="text-slate-300 shrink-0 mt-1" />}
        </div>
      </button>

      {expanded && (
        <div className="mt-3 ml-7 space-y-2">
          {empleados.length > 0 && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">Asistentes</p>
              <div className="flex flex-wrap gap-1.5">
                {empleados.map((e, i) => (
                  <span key={i} className="text-xs bg-stone-100 text-slate-600 px-2 py-0.5 rounded-full">
                    {e.apellido} {e.nombre[0]}.
                  </span>
                ))}
              </div>
            </div>
          )}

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

          <div className="pt-1">
            {confirming ? (
              <div className="flex items-center gap-3">
                <button onClick={() => { onDelete(); setConfirming(false) }}
                  className="text-xs text-red-600 font-medium px-3 py-1.5 rounded-lg bg-red-50">
                  Eliminar
                </button>
                <button onClick={() => setConfirming(false)}
                  className="text-xs text-slate-500 px-2 py-1.5">
                  Cancelar
                </button>
              </div>
            ) : (
              <button onClick={() => setConfirming(true)}
                className="flex items-center gap-1.5 text-xs text-slate-400 active:text-red-500">
                <Trash2 size={12} /> Eliminar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Formulario ────────────────────────────────────────────────────────────────

function NuevaCapacitacionForm({ onBack }: { onBack: () => void }) {
  const { user }                     = useAuth()
  const userId                       = (user as Record<string, unknown>)?.['id'] as string ?? ''
  const { data: servicios = [] }     = useServicios()
  const { data: empleados = [] }     = useEmpleados()
  const { data: asigActivas = [] }   = useAllAsignacionesActivas()
  const { mutate: crear, isPending } = useCreateCapacitacion()

  const [tema,       setTema]       = useState('')
  const [servicio,   setServicio]   = useState('')
  const [fecha,      setFecha]      = useState(new Date().toISOString().slice(0, 10))
  const [resultado,  setResultado]  = useState('')
  const [obs,        setObs]        = useState('')
  const [selected,   setSelected]   = useState<Set<string>>(new Set())
  const [done,       setDone]       = useState(false)

  // Empleados candidatos: si hay servicio, solo los asignados; sino, todos
  const candidatos = servicio
    ? empleados.filter(e => asigActivas.some(a => a.servicio === servicio && a.empleado === e.id))
    : empleados

  function toggleEmpleado(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleSubmit() {
    if (!tema.trim()) return
    const presentes: EmpleadoPresente[] = empleados
      .filter(e => selected.has(e.id))
      .map(e => ({ id: e.id, nombre: e.nombre, apellido: e.apellido }))

    crear({
      supervisor: userId,
      servicio:   servicio || undefined,
      tema:       tema.trim(),
      fecha:      fecha + ' 12:00:00',
      empleados_presentes: presentes,
      resultado:  resultado.trim() || undefined,
      observaciones: obs.trim() || undefined,
    }, {
      onSuccess: () => setDone(true),
    })
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 px-6 text-center">
        <CheckCircle2 size={48} className="text-emerald-500" strokeWidth={1.5} />
        <p className="text-base font-semibold text-slate-800">Capacitación registrada</p>
        <button onClick={onBack} className="text-sm text-teal-600 font-medium">Ver capacitaciones</button>
      </div>
    )
  }

  const serviciosActivos = servicios.filter(s => s.estado === 'activo')

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-stone-200 px-4 lg:px-8 py-3 z-10 flex items-center gap-3">
        <button onClick={onBack} className="p-1 -ml-1 text-slate-400 active:text-slate-600">
          <X size={20} />
        </button>
        <p className="font-semibold text-slate-800">Nueva capacitación</p>
      </div>

      <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 max-w-4xl">

        {/* Tema */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Tema <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={tema}
            onChange={e => setTema(e.target.value)}
            placeholder="Ej: Uso de EPP, Procedimientos de emergencia…"
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500"
          />
        </div>

        {/* Fecha */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Fecha</label>
          <input
            type="date"
            value={fecha}
            onChange={e => setFecha(e.target.value)}
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500"
          />
        </div>

        {/* Servicio */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Servicio asociado (opcional)
          </label>
          <select
            value={servicio}
            onChange={e => { setServicio(e.target.value); setSelected(new Set()) }}
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 bg-white"
          >
            <option value="">— Todos los servicios —</option>
            {serviciosActivos.map(s => (
              <option key={s.id} value={s.id}>{s.nombre}</option>
            ))}
          </select>
        </div>

        {/* Asistentes */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-2">
            Asistentes {servicio ? '(asignados al servicio)' : '(todos los empleados)'}
          </label>
          {candidatos.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">No hay empleados disponibles</p>
          ) : (
            <div className="border border-stone-200 rounded-xl overflow-hidden divide-y divide-stone-100">
              {candidatos.map(e => {
                const checked = selected.has(e.id)
                return (
                  <label key={e.id} className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${checked ? 'bg-teal-50' : 'bg-white active:bg-stone-50'}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleEmpleado(e.id)}
                      className="accent-teal-600 w-4 h-4"
                    />
                    <span className={`text-sm ${checked ? 'text-teal-800 font-medium' : 'text-slate-700'}`}>
                      {e.apellido}, {e.nombre}
                    </span>
                  </label>
                )
              })}
            </div>
          )}
          {selected.size > 0 && (
            <p className="text-xs text-teal-600 mt-1.5 font-medium">
              {selected.size} seleccionado{selected.size !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Resultado */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Resultado (opcional)</label>
          <input
            type="text"
            value={resultado}
            onChange={e => setResultado(e.target.value)}
            placeholder="Aprobado, Pendiente práctica, etc."
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500"
          />
        </div>

        {/* Observaciones */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Observaciones (opcional)</label>
          <textarea
            value={obs}
            onChange={e => setObs(e.target.value)}
            rows={3}
            placeholder="Notas adicionales…"
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500 resize-none"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={isPending || !tema.trim()}
          className="w-full bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-50 active:bg-teal-700 transition-colors"
        >
          {isPending ? 'Guardando…' : 'Registrar capacitación'}
        </button>
      </div>
    </div>
  )
}
