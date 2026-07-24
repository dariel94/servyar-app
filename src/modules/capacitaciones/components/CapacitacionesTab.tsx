import { useRef, useState } from 'react'
import { GraduationCap, Plus, X, Users, ChevronDown, ChevronUp, Trash2, CheckCircle2, Camera } from 'lucide-react'
import { useCapacitaciones, useCreateCapacitacion, useDeleteCapacitacion } from '../hooks/useCapacitaciones'
import { pb } from '../../../lib/pocketbase'
import { useServicios }        from '../../servicios/hooks/useServicios'
import { useEmpleados }        from '../../personal/hooks/useEmpleados'
import { useAllTurnosActivos } from '../../turnos/hooks/useTurnos'
import { useAuth }             from '../../../hooks/useAuth'
import type { Capacitacion, EmpleadoPresente } from '../types'
import ContentPanel from '../../../components/ui/ContentPanel'
import EmptyState from '../../../components/ui/EmptyState'
import MetricCard from '../../../components/ui/MetricCard'

type View = 'list' | 'new'

export default function CapacitacionesTab() {
  const [view, setView] = useState<View>('list')
  return view === 'list'
    ? <CapacitacionesList onNew={() => setView('new')} />
    : <NuevaCapacitacionForm onBack={() => setView('list')} />
}

// ── Lista ─────────────────────────────────────────────────────────────────────

function CapacitacionesList({ onNew }: { onNew: () => void }) {
  const { can }                        = useAuth()
  const puedeCrear                     = can('supervision', 'crear')
  const puedeEliminar                  = can('supervision', 'editar')
  const { data: caps = [], isLoading } = useCapacitaciones()
  const { mutate: del }                = useDeleteCapacitacion()

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-6 lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard Icon={GraduationCap} label="Capacitaciones" value={caps.length} />
        <MetricCard Icon={Users} label="Asistencias" value={caps.reduce((total, cap) => total + (Array.isArray(cap.empleados_presentes) ? cap.empleados_presentes.length : 0), 0)} tone="ok" />
      </div>
      {caps.length === 0 && (
        <EmptyState Icon={GraduationCap} title="Sin capacitaciones registradas" />
      )}

      <ContentPanel className="divide-y divide-ui-divider">
        {caps.map(c => (
          <CapacitacionRow key={c.id} cap={c} puedeEliminar={puedeEliminar} onDelete={() => del(c.id)} />
        ))}
      </ContentPanel>

      {puedeCrear && (
        <button
          onClick={onNew}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand px-3 text-[13px] font-medium text-white"
          aria-label="Nueva capacitación"
        >
          <Plus size={15} /> Nueva capacitación
        </button>
      )}
    </div>
  )
}

function CapacitacionRow({ cap: c, puedeEliminar, onDelete }: { cap: Capacitacion; puedeEliminar: boolean; onDelete: () => void }) {
  const [expanded,   setExpanded]   = useState(false)
  const [confirming, setConfirming] = useState(false)

  const fecha     = new Date(c.fecha).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })
  const empleados = Array.isArray(c.empleados_presentes) ? c.empleados_presentes : []
  const servNombre = c.expand?.servicio?.nombre

  return (
    <div className="bg-surface px-4 py-3">
      <button className="w-full text-left" onClick={() => setExpanded(p => !p)}>
        <div className="flex items-start gap-3">
          <GraduationCap size={16} className="text-teal-500 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 whitespace-pre-wrap">{c.temas}</p>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="text-xs text-slate-400">{fecha}</span>
              {c.lugar && <span className="text-xs text-slate-400">· {c.lugar}</span>}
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
          {(c.capacitador_nombre || c.capacitador_matricula) && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-0.5">Capacitador</p>
              <p className="text-sm text-slate-700">
                {c.capacitador_nombre}{c.capacitador_matricula ? ` · Mat. ${c.capacitador_matricula}` : ''}
              </p>
            </div>
          )}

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

          {c.foto && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">Comprobante</p>
              <a
                href={pb.files.getURL(c, c.foto)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-teal-600 font-medium"
              >
                Ver planilla firmada
              </a>
            </div>
          )}

          {puedeEliminar && (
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
          )}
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
  const { data: turnosActivos = [] } = useAllTurnosActivos()
  const { mutate: crear, isPending } = useCreateCapacitacion()

  const [temas,       setTemas]       = useState('')
  const [lugar,       setLugar]       = useState('')
  const [servicio,    setServicio]    = useState('')
  const [fecha,       setFecha]       = useState(new Date().toISOString().slice(0, 10))
  const [capNombre,   setCapNombre]   = useState('')
  const [capMatricula,setCapMatricula]= useState('')
  const [resultado,   setResultado]   = useState('')
  const [obs,         setObs]         = useState('')
  const [selected,    setSelected]    = useState<Set<string>>(new Set())
  const [foto,        setFoto]        = useState<File | null>(null)
  const [preview,     setPreview]     = useState<string | null>(null)
  const [done,        setDone]        = useState(false)
  const fileRef                       = useRef<HTMLInputElement>(null)

  // Empleados candidatos: si hay servicio, solo los asignados; sino, todos
  const candidatos = servicio
    ? empleados.filter(e => turnosActivos.some(a => a.servicio === servicio && a.empleado === e.id))
    : empleados

  function toggleEmpleado(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFoto(f)
    setPreview(URL.createObjectURL(f))
  }

  function handleSubmit() {
    if (!temas.trim()) return
    const presentes: EmpleadoPresente[] = empleados
      .filter(e => selected.has(e.id))
      .map(e => ({ id: e.id, nombre: e.nombre, apellido: e.apellido }))

    crear({
      supervisor: userId,
      servicio:   servicio || undefined,
      temas:      temas.trim(),
      lugar:      lugar.trim() || undefined,
      fecha:      fecha + ' 12:00:00',
      empleados_presentes: presentes,
      capacitador_nombre:    capNombre.trim() || undefined,
      capacitador_matricula: capMatricula.trim() || undefined,
      resultado:  resultado.trim() || undefined,
      observaciones: obs.trim() || undefined,
      foto: foto ?? undefined,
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
    <div className="flex-1 overflow-y-auto bg-canvas">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-stone-200 px-4 lg:px-8 py-3 z-10 flex items-center gap-3">
        <button onClick={onBack} className="p-1 -ml-1 text-slate-400 active:text-slate-600">
          <X size={20} />
        </button>
        <p className="font-semibold text-slate-800">Nueva capacitación</p>
      </div>

      <div className="mx-auto max-w-4xl space-y-4 px-4 py-4 lg:px-6 lg:py-6">

        {/* Temas */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Temas tratados <span className="text-red-400">*</span>
          </label>
          <textarea
            value={temas}
            onChange={e => setTemas(e.target.value)}
            rows={3}
            placeholder="Uno o varios temas, ej: Uso de EPP, Procedimientos de emergencia…"
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500 resize-none"
          />
        </div>

        {/* Lugar + Fecha */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Lugar</label>
            <input
              type="text"
              value={lugar}
              onChange={e => setLugar(e.target.value)}
              placeholder="Ej: Sala de capacitación"
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={e => setFecha(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500"
            />
          </div>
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

        {/* Capacitador externo */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Capacitador (opcional)</label>
            <input
              type="text"
              value={capNombre}
              onChange={e => setCapNombre(e.target.value)}
              placeholder="Nombre del capacitador externo"
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Matrícula</label>
            <input
              type="text"
              value={capMatricula}
              onChange={e => setCapMatricula(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500"
            />
          </div>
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

        {/* Comprobante */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Comprobante (opcional)</label>
          <input ref={fileRef} type="file" accept="image/*,application/pdf" capture="environment" className="hidden" onChange={handleFoto} />
          {preview ? (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-stone-100">
              <img src={preview} alt="comprobante" className="w-full h-full object-cover" />
              <button
                onClick={() => { setFoto(null); setPreview(null) }}
                className="absolute top-2 right-2 bg-black/50 rounded-full p-1"
              >
                <X size={14} className="text-white" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-stone-200 rounded-xl py-6 flex flex-col items-center gap-2 text-slate-400 active:bg-stone-50"
            >
              <Camera size={22} />
              <span className="text-sm">Escanear/fotografiar planilla firmada</span>
            </button>
          )}
        </div>

        <button
          onClick={handleSubmit}
          disabled={isPending || !temas.trim()}
          className="w-full bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-50 active:bg-teal-700 transition-colors"
        >
          {isPending ? 'Guardando…' : 'Registrar capacitación'}
        </button>
      </div>
    </div>
  )
}
