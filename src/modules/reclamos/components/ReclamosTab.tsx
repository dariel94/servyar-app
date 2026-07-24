import { useState } from 'react'
import { MessageSquareWarning, Plus, X, ChevronDown, ChevronUp, CheckCircle2, Trash2 } from 'lucide-react'
import { useReclamos, useCreateReclamo, useUpdateReclamo, useDeleteReclamo } from '../hooks/useReclamos'
import { useClientes }  from '../../clientes/hooks/useClientes'
import { useServicios } from '../../servicios/hooks/useServicios'
import { useAuth }      from '../../../hooks/useAuth'
import type { Reclamo, EstadoReclamo, PrioridadReclamo } from '../types'
import ContentPanel from '../../../components/ui/ContentPanel'
import EmptyState from '../../../components/ui/EmptyState'
import MetricCard from '../../../components/ui/MetricCard'
import StatusPill, { type StatusVariant } from '../../../components/ui/StatusPill'

const estadoConfig: Record<EstadoReclamo, { label: string; style: string }> = {
  abierto:     { label: 'Abierto',      style: 'bg-red-50 text-red-600 border-red-200' },
  en_progreso: { label: 'En progreso',  style: 'bg-amber-50 text-amber-700 border-amber-200' },
  resuelto:    { label: 'Resuelto',     style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cerrado:     { label: 'Cerrado',      style: 'bg-slate-100 text-slate-500 border-slate-200' },
}
const estadoVariant: Record<EstadoReclamo, StatusVariant> = {
  abierto: 'crit', en_progreso: 'warn', resuelto: 'ok', cerrado: 'off',
}

const prioridadConfig: Record<PrioridadReclamo, { label: string; dot: string }> = {
  alta:  { label: 'Alta',  dot: 'bg-red-500' },
  media: { label: 'Media', dot: 'bg-amber-400' },
  baja:  { label: 'Baja',  dot: 'bg-slate-300' },
}

function nombreCliente(c: { nombre_fantasia?: string; razon_social?: string } | undefined): string {
  return c?.nombre_fantasia || c?.razon_social || '—'
}

type View = 'list' | 'new'

export default function ReclamosTab() {
  const { can } = useAuth()
  const puedeCrear = can('reclamos', 'crear')
  const [view, setView] = useState<View>('list')
  return view === 'list'
    ? <ReclamosList onNew={puedeCrear ? () => setView('new') : undefined} />
    : <NuevoReclamoForm onBack={() => setView('list')} />
}

// ── Lista ─────────────────────────────────────────────────────────────────────

function ReclamosList({ onNew }: { onNew?: () => void }) {
  const { can }                          = useAuth()
  const puedeEditar                      = can('reclamos', 'editar')
  const puedeEliminar                    = can('reclamos', 'eliminar')
  const { data: reclamos = [], isLoading } = useReclamos()
  const { mutate: actualizar }           = useUpdateReclamo()
  const { mutate: eliminar }             = useDeleteReclamo()

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-6 lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard Icon={MessageSquareWarning} label="Total" value={reclamos.length} />
        <MetricCard Icon={MessageSquareWarning} label="Abiertos" value={reclamos.filter(reclamo => reclamo.estado === 'abierto').length} tone="warn" />
        <MetricCard Icon={CheckCircle2} label="Resueltos" value={reclamos.filter(reclamo => reclamo.estado === 'resuelto').length} tone="ok" />
        <MetricCard Icon={CheckCircle2} label="Cerrados" value={reclamos.filter(reclamo => reclamo.estado === 'cerrado').length} tone="off" />
      </div>
      {reclamos.length === 0 && (
        <EmptyState Icon={MessageSquareWarning} title="Sin reclamos registrados" />
      )}

      <ContentPanel className="divide-y divide-ui-divider">
        {reclamos.map(r => (
          <ReclamoRow
            key={r.id}
            reclamo={r}
            puedeEditar={puedeEditar}
            puedeEliminar={puedeEliminar}
            onEstadoChange={estado => actualizar({ id: r.id, data: { estado } })}
            onDelete={() => eliminar(r.id)}
          />
        ))}
      </ContentPanel>

      {onNew && (
        <button
          onClick={onNew}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand px-3 text-[13px] font-medium text-white"
          aria-label="Nuevo reclamo"
        >
          <Plus size={15} /> Nuevo reclamo
        </button>
      )}
    </div>
  )
}

function ReclamoRow({
  reclamo: r, puedeEditar, puedeEliminar, onEstadoChange, onDelete,
}: {
  reclamo: Reclamo; puedeEditar: boolean; puedeEliminar: boolean
  onEstadoChange: (estado: EstadoReclamo) => void; onDelete: () => void
}) {
  const [expanded,   setExpanded]   = useState(false)
  const [confirming, setConfirming] = useState(false)

  const est  = estadoConfig[r.estado] ?? estadoConfig.abierto
  const prio = prioridadConfig[r.prioridad] ?? prioridadConfig.media
  const fecha = r.fecha ? new Date(r.fecha).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

  return (
    <div className="bg-surface px-4 py-3">
      <button className="w-full text-left" onClick={() => setExpanded(p => !p)}>
        <div className="flex items-start gap-3">
          <span className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${prio.dot}`} title={`Prioridad ${prio.label}`} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-semibold text-slate-800">{r.titulo}</p>
              <StatusPill variant={estadoVariant[r.estado] ?? 'off'}>{est.label}</StatusPill>
            </div>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="text-xs text-slate-400">{nombreCliente(r.expand?.cliente)}</span>
              {r.expand?.servicio && (
                <span className="text-xs text-teal-600 font-medium">{r.expand.servicio.nombre}</span>
              )}
              {fecha && <span className="text-xs text-slate-400">{fecha}</span>}
            </div>
          </div>
          {expanded ? <ChevronUp size={15} className="text-slate-300 shrink-0 mt-1" /> : <ChevronDown size={15} className="text-slate-300 shrink-0 mt-1" />}
        </div>
      </button>

      {expanded && (
        <div className="mt-3 ml-5 space-y-2">
          {r.descripcion && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-0.5">Descripción</p>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{r.descripcion}</p>
            </div>
          )}
          {r.responsable && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-0.5">Responsable</p>
              <p className="text-sm text-slate-700">{r.responsable}</p>
            </div>
          )}
          {r.resolucion && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-0.5">Resolución</p>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{r.resolucion}</p>
            </div>
          )}

          {puedeEditar && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">Cambiar estado</p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.entries(estadoConfig) as [EstadoReclamo, typeof estadoConfig[EstadoReclamo]][]).map(([k, v]) => (
                  <button
                    key={k}
                    onClick={() => onEstadoChange(k)}
                    disabled={r.estado === k}
                    className={`text-xs font-medium px-2.5 py-1 rounded-full border transition-colors ${
                      r.estado === k ? v.style : 'bg-white text-slate-500 border-stone-200 active:bg-stone-50'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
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
                  <button onClick={() => setConfirming(false)} className="text-xs text-slate-500 px-2 py-1.5">
                    Cancelar
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirming(true)} className="flex items-center gap-1.5 text-xs text-slate-400 active:text-red-500">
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

function NuevoReclamoForm({ onBack }: { onBack: () => void }) {
  const { user }                      = useAuth()
  const userId                        = (user as Record<string, unknown>)?.['id'] as string ?? ''
  const { data: clientes = [] }       = useClientes()
  const { data: servicios = [] }      = useServicios()
  const { mutate: crear, isPending }  = useCreateReclamo()

  const [cliente,     setCliente]     = useState('')
  const [servicio,    setServicio]    = useState('')
  const [titulo,      setTitulo]      = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [prioridad,   setPrioridad]   = useState<PrioridadReclamo>('media')
  const [fecha,       setFecha]       = useState(new Date().toISOString().slice(0, 10))
  const [responsable, setResponsable] = useState('')
  const [done,        setDone]        = useState(false)

  const serviciosDelCliente = cliente ? servicios.filter(s => s.cliente === cliente) : servicios

  function handleSubmit() {
    if (!cliente || !titulo.trim()) return
    crear({
      cliente,
      servicio:    servicio || undefined,
      titulo:      titulo.trim(),
      descripcion: descripcion.trim() || undefined,
      estado:      'abierto',
      prioridad,
      fecha,
      responsable: responsable.trim() || undefined,
      creado_por:  userId,
    }, { onSuccess: () => setDone(true) })
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 px-6 text-center">
        <CheckCircle2 size={48} className="text-emerald-500" strokeWidth={1.5} />
        <p className="text-base font-semibold text-slate-800">Reclamo registrado</p>
        <button onClick={onBack} className="text-sm text-teal-600 font-medium">Ver reclamos</button>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto bg-canvas">
      <div className="sticky top-0 bg-white border-b border-stone-200 px-4 lg:px-8 py-3 z-10 flex items-center gap-3">
        <button onClick={onBack} className="p-1 -ml-1 text-slate-400 active:text-slate-600">
          <X size={20} />
        </button>
        <p className="font-semibold text-slate-800">Nuevo reclamo</p>
      </div>

      <div className="mx-auto max-w-4xl space-y-4 px-4 py-4 lg:px-6 lg:py-6">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Cliente <span className="text-red-400">*</span>
          </label>
          <select
            value={cliente}
            onChange={e => { setCliente(e.target.value); setServicio('') }}
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 bg-white"
          >
            <option value="">— Seleccionar —</option>
            {clientes.map(c => (
              <option key={c.id} value={c.id}>{nombreCliente(c)}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Servicio (opcional)</label>
          <select
            value={servicio}
            onChange={e => setServicio(e.target.value)}
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 bg-white"
          >
            <option value="">— Sin especificar —</option>
            {serviciosDelCliente.map(s => (
              <option key={s.id} value={s.id}>{s.nombre}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Título <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={titulo}
            onChange={e => setTitulo(e.target.value)}
            placeholder="Resumen breve del reclamo"
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Descripción</label>
          <textarea
            value={descripcion}
            onChange={e => setDescripcion(e.target.value)}
            rows={3}
            placeholder="Detalle del reclamo…"
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Prioridad</label>
            <select
              value={prioridad}
              onChange={e => setPrioridad(e.target.value as PrioridadReclamo)}
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 bg-white"
            >
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
            </select>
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

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Responsable (opcional)</label>
          <input
            type="text"
            value={responsable}
            onChange={e => setResponsable(e.target.value)}
            placeholder="Quién atiende el reclamo"
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={isPending || !cliente || !titulo.trim()}
          className="w-full bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-50 active:bg-teal-700 transition-colors"
        >
          {isPending ? 'Guardando…' : 'Registrar reclamo'}
        </button>
      </div>
    </div>
  )
}
