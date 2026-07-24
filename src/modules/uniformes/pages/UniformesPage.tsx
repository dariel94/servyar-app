import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Plus, ChevronUp, Trash2, Loader2, Shirt, Undo2 } from 'lucide-react'
import { useAllUniformes, useCreateUniforme, useDeleteUniforme } from '../hooks/useUniformes'
import { useEmpleados } from '../../personal/hooks/useEmpleados'
import { useServicios } from '../../servicios/hooks/useServicios'
import { useAuth } from '../../../hooks/useAuth'
import BuscadorPersona from '../../../components/ui/BuscadorPersona'
import { formatDateShort } from '../../../utils/format'
import type { TipoUniforme, EstadoUniforme, Uniforme } from '../types'
import PageHeader from '../../../components/ui/PageHeader'
import MetricCard from '../../../components/ui/MetricCard'
import ContentPanel from '../../../components/ui/ContentPanel'
import FilterSelect from '../../../components/ui/FilterSelect'
import EmptyState from '../../../components/ui/EmptyState'
import StatusPill, { type StatusVariant } from '../../../components/ui/StatusPill'

const tipoLabel: Record<TipoUniforme, string> = {
  camisa: 'Camisa', pantalon: 'Pantalón', zapatos: 'Zapatos',
  guantes: 'Guantes', casco: 'Casco', chaleco: 'Chaleco',
  overall: 'Overall', ambo: 'Ambo', otro: 'Otro',
}

const estadoConfig: Record<EstadoUniforme, { label: string; style: string }> = {
  nuevo:      { label: 'Nuevo',        style: 'bg-teal-50 text-teal-700 border-teal-200' },
  bueno:      { label: 'Buen estado',  style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  regular:    { label: 'Regular',      style: 'bg-amber-50 text-amber-700 border-amber-200' },
  deteriorado:{ label: 'Deteriorado',  style: 'bg-red-50 text-red-600 border-red-200' },
  devuelto:   { label: 'Devuelto',     style: 'bg-slate-100 text-slate-500 border-slate-200' },
}
const estadoVariant: Record<EstadoUniforme, StatusVariant> = {
  nuevo: 'info', bueno: 'ok', regular: 'warn', deteriorado: 'crit', devuelto: 'off',
}

const IC = 'w-full rounded-xl border border-ui-border bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:ring-2 focus:ring-brand'

export default function UniformesPage() {
  const { can } = useAuth()
  const canManage = can('deposito_uniformes', 'crear')
  const { data: uniformes = [], isLoading } = useAllUniformes()
  const { data: servicios = [] } = useServicios()
  const remove = useDeleteUniforme('')

  const [filtroServicio, setFiltroServicio] = useState('')
  const [showForm, setShowForm]     = useState(false)
  const [confirmId, setConfirmId]   = useState<string | null>(null)

  const filtrados = useMemo(
    () => filtroServicio ? uniformes.filter(u => u.servicio === filtroServicio) : uniformes,
    [uniformes, filtroServicio],
  )

  const activos = filtrados.filter(u => u.estado !== 'devuelto').length
  const regulares = filtrados.filter(u => u.estado === 'regular' || u.estado === 'deteriorado').length
  const devueltos = filtrados.filter(u => u.estado === 'devuelto').length

  return (
    <div className="flex h-full flex-col bg-canvas">
      <PageHeader Icon={Shirt} title="Uniformes" count={filtrados.length} subtitle="Entregas, estado y devolución de indumentaria"
        actions={<>
          {canManage && !showForm && (
            <button onClick={() => setShowForm(true)}
              className="flex h-8 items-center gap-1.5 rounded-md bg-brand px-3 text-[13px] font-medium text-white">
              <Plus size={16} /> Nueva entrega
            </button>
          )}
          {showForm && (
            <button onClick={() => setShowForm(false)}
              className="flex items-center gap-1.5 text-slate-500 text-sm font-medium">
              <ChevronUp size={16} /> Cancelar
            </button>
          )}
        </>} />

      <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-6 lg:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard Icon={Shirt} label="Total" value={filtrados.length} />
          <MetricCard Icon={CheckCircle2} label="En uso" value={activos} tone="ok" />
          <MetricCard Icon={AlertTriangle} label="A revisar" value={regulares} tone="warn" />
          <MetricCard Icon={Undo2} label="Devueltos" value={devueltos} tone="off" />
        </div>

        {!showForm && servicios.length > 0 && (
          <ContentPanel className="flex justify-end p-3">
            <FilterSelect label="Servicio" value={filtroServicio} defaultValue="" defaultLabel="Todos"
              options={servicios.map(servicio => ({ value: servicio.id, label: servicio.nombre }))} onChange={setFiltroServicio} />
          </ContentPanel>
        )}
        {showForm && canManage && <NuevaEntregaForm onDone={() => setShowForm(false)} />}

        {!showForm && (
          <>
            {isLoading && <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>}

            {!isLoading && filtrados.length === 0 && (
              <EmptyState Icon={Shirt} title="Sin uniformes registrados" />
            )}

            <ContentPanel className="space-y-2 p-3">
              {filtrados.map(u => (
                <UniformeRow
                  key={u.id}
                  uniforme={u}
                  canManage={canManage}
                  confirming={confirmId === u.id}
                  onAskDelete={() => setConfirmId(u.id)}
                  onCancelDelete={() => setConfirmId(null)}
                  onDelete={() => remove.mutate(u.id, { onSuccess: () => setConfirmId(null) })}
                />
              ))}
            </ContentPanel>
          </>
        )}
      </div>
    </div>
  )
}

function UniformeRow({
  uniforme: u, canManage, confirming, onAskDelete, onCancelDelete, onDelete,
}: {
  uniforme: Uniforme; canManage: boolean; confirming: boolean
  onAskDelete: () => void; onCancelDelete: () => void; onDelete: () => void
}) {
  const est = estadoConfig[u.estado] ?? estadoConfig.bueno
  const emp = u.expand?.empleado
  const serv = u.expand?.servicio

  return (
    <div className={`overflow-hidden rounded-xl border border-ui-border bg-surface ${u.estado === 'devuelto' ? 'opacity-60' : ''}`}>
      <div className="px-4 py-3 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
          <Shirt size={16} className="text-teal-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link to={`/personal/${u.empleado}`} className="text-sm font-semibold text-slate-800 hover:text-teal-600">
              {emp ? `${emp.apellido}, ${emp.nombre}` : 'Empleado'}
            </Link>
            <span className="text-xs text-slate-400">{tipoLabel[u.tipo] ?? u.tipo}</span>
            {u.talle && <span className="text-xs text-slate-400">Talle {u.talle}</span>}
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <StatusPill variant={estadoVariant[u.estado] ?? 'off'}>{est.label}</StatusPill>
            {serv && <span className="text-xs text-teal-600 font-medium">{serv.nombre}</span>}
            {u.fecha_entrega && (
              <span className="text-xs text-slate-400">Entregado {formatDateShort(u.fecha_entrega)}</span>
            )}
          </div>
        </div>
        {canManage && (
          <button onClick={onAskDelete}
            className="p-3 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0">
            <Trash2 size={14} />
          </button>
        )}
      </div>
      {confirming && (
        <div className="border-t border-red-100 bg-red-50 px-4 py-3 flex items-center gap-3">
          <p className="flex-1 text-xs text-red-700 font-medium">¿Eliminar esta prenda?</p>
          <button onClick={onDelete} className="text-xs font-semibold text-white bg-red-600 px-3 py-1.5 rounded-lg">Sí</button>
          <button onClick={onCancelDelete} className="text-xs font-medium text-slate-600 bg-white border border-stone-200 px-3 py-1.5 rounded-lg">No</button>
        </div>
      )}
    </div>
  )
}

function NuevaEntregaForm({ onDone }: { onDone: () => void }) {
  const { data: empleados = [] } = useEmpleados()
  const { data: servicios = [] } = useServicios()
  const [empleadoId, setEmpleadoId] = useState('')
  const create = useCreateUniforme(empleadoId)

  const personas = empleados.map(e => ({ id: e.id, nombre: `${e.apellido}, ${e.nombre}`, sub: e.puesto || undefined }))

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!empleadoId) return
    const fd = new FormData(e.currentTarget)
    create.mutate({
      empleado:         empleadoId,
      servicio:         (fd.get('servicio') as string) || undefined,
      tipo:             fd.get('tipo')             as TipoUniforme,
      talle:            fd.get('talle')            as string,
      estado:           fd.get('estado')           as EstadoUniforme,
      fecha_entrega:    fd.get('fecha_entrega')    as string,
      fecha_devolucion: (fd.get('fecha_devolucion') as string) || undefined,
      observaciones:    fd.get('observaciones')    as string,
    }, { onSuccess: onDone })
  }

  return (
    <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-xs">
      <p className="border-b border-ui-divider bg-surface-2 px-4 py-2.5 text-xs font-semibold text-fg-muted">
        Nueva entrega
      </p>
      <div className="px-4 py-3 space-y-3">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Empleado *</label>
          <BuscadorPersona personas={personas} value={empleadoId} onChange={setEmpleadoId} placeholder="Buscar empleado…" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Tipo *</label>
            <select name="tipo" required defaultValue="camisa" className={IC}>
              {(Object.entries(tipoLabel) as [TipoUniforme, string][]).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Talle</label>
            <input name="talle" placeholder="S, M, L, XL, 42…" className={IC} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Estado</label>
            <select name="estado" defaultValue="nuevo" className={IC}>
              <option value="nuevo">Nuevo</option>
              <option value="bueno">Buen estado</option>
              <option value="regular">Regular</option>
              <option value="deteriorado">Deteriorado</option>
              <option value="devuelto">Devuelto</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Servicio (opcional)</label>
            <select name="servicio" defaultValue="" className={IC}>
              <option value="">— Sin especificar —</option>
              {servicios.map(s => (
                <option key={s.id} value={s.id}>{s.nombre}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Fecha entrega</label>
            <input name="fecha_entrega" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className={IC} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Fecha devolución</label>
            <input name="fecha_devolucion" type="date" className={IC} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Observaciones</label>
          <input name="observaciones" placeholder="Notas adicionales…" className={IC} />
        </div>
        <button type="submit" disabled={create.isPending || !empleadoId}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          {create.isPending && <Loader2 size={14} className="animate-spin" />}
          {create.isPending ? 'Guardando…' : 'Registrar entrega'}
        </button>
      </div>
    </form>
  )
}
