import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ChevronUp, Trash2, Pencil, Loader2, Shirt, FileText } from 'lucide-react'
import { useUniformes, useCreateUniforme, useUpdateUniforme, useDeleteUniforme } from '../hooks/useUniformes'
import { useAuth } from '../../../hooks/useAuth'
import { useServicios } from '../../servicios/hooks/useServicios'
import type { TipoUniforme, EstadoUniforme, Uniforme } from '../types'
import { formatDateShort } from '../../../utils/format'
import ContentPanel from '../../../components/ui/ContentPanel'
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

type FormMode = { mode: 'create' } | { mode: 'edit'; uniforme: Uniforme }

interface Props { empleadoId: string; showPlanillaLink?: boolean }

export default function UniformesTab({ empleadoId, showPlanillaLink = true }: Props) {
  const { can } = useAuth()
  const canManage = can('deposito_uniformes', 'editar')
  const { data: uniformes = [], isLoading } = useUniformes(empleadoId)
  const { data: servicios = [] } = useServicios()
  const create = useCreateUniforme(empleadoId)
  const update = useUpdateUniforme(empleadoId)
  const remove = useDeleteUniforme(empleadoId)

  const [formMode, setFormMode]   = useState<FormMode | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const data: Partial<Uniforme> = {
      empleado:        empleadoId,
      servicio:        (fd.get('servicio') as string) || undefined,
      tipo:            fd.get('tipo')             as TipoUniforme,
      talle:           fd.get('talle')            as string,
      estado:          fd.get('estado')           as EstadoUniforme,
      fecha_entrega:   fd.get('fecha_entrega')    as string,
      fecha_devolucion:(fd.get('fecha_devolucion') as string) || undefined,
      observaciones:   fd.get('observaciones')    as string,
    }
    if (formMode?.mode === 'edit') {
      update.mutate({ id: formMode.uniforme.id, data }, { onSuccess: () => setFormMode(null) })
    } else {
      create.mutate(data, { onSuccess: () => setFormMode(null) })
    }
  }

  const isPending = create.isPending || update.isPending

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  const activos = uniformes.filter(u => u.estado !== 'devuelto').length

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {activos} en uso · {uniformes.length} total
        </p>
        <div className="flex items-center gap-2">
          {showPlanillaLink && canManage && uniformes.length > 0 && !formMode && (
            <Link
              to={`/personal/${empleadoId}/planilla-eepp`}
              className="flex items-center gap-1.5 text-slate-400 text-sm font-medium hover:text-teal-600"
            >
              <FileText size={15} />
            </Link>
          )}
          {canManage && !formMode && (
            <button onClick={() => setFormMode({ mode: 'create' })}
              className="flex items-center gap-1.5 text-teal-600 text-sm font-medium">
              <Plus size={16} /> Agregar
            </button>
          )}
          {formMode && (
            <button onClick={() => setFormMode(null)}
              className="flex items-center gap-1.5 text-slate-500 text-sm font-medium">
              <ChevronUp size={16} /> Cancelar
            </button>
          )}
        </div>
      </div>

      {formMode && canManage && (
        <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-xs">
          <p className="border-b border-ui-divider bg-surface-2 px-4 py-2.5 text-xs font-semibold text-fg-muted">
            {formMode.mode === 'edit' ? 'Editar prenda' : 'Nueva prenda'}
          </p>
          <div className="px-4 py-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Tipo *</label>
                <select name="tipo" required defaultValue={formMode.mode === 'edit' ? formMode.uniforme.tipo : 'camisa'} className={IC}>
                  {(Object.entries(tipoLabel) as [TipoUniforme, string][]).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Talle</label>
                <input name="talle" defaultValue={formMode.mode === 'edit' ? formMode.uniforme.talle : ''}
                  placeholder="S, M, L, XL, 42…" className={IC} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Estado</label>
              <select name="estado" defaultValue={formMode.mode === 'edit' ? formMode.uniforme.estado : 'nuevo'} className={IC}>
                <option value="nuevo">Nuevo</option>
                <option value="bueno">Buen estado</option>
                <option value="regular">Regular</option>
                <option value="deteriorado">Deteriorado</option>
                <option value="devuelto">Devuelto</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Servicio (opcional)</label>
              <select name="servicio" defaultValue={formMode.mode === 'edit' ? formMode.uniforme.servicio ?? '' : ''} className={IC}>
                <option value="">— Sin especificar —</option>
                {servicios.map(s => (
                  <option key={s.id} value={s.id}>{s.nombre}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Fecha entrega</label>
                <input name="fecha_entrega" type="date"
                  defaultValue={formMode.mode === 'edit' ? formMode.uniforme.fecha_entrega?.slice(0,10) : ''} className={IC} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Fecha devolución</label>
                <input name="fecha_devolucion" type="date"
                  defaultValue={formMode.mode === 'edit' ? formMode.uniforme.fecha_devolucion?.slice(0,10) : ''} className={IC} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Observaciones</label>
              <input name="observaciones" defaultValue={formMode.mode === 'edit' ? formMode.uniforme.observaciones : ''}
                placeholder="Notas adicionales…" className={IC} />
            </div>
            <button type="submit" disabled={isPending}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              {isPending && <Loader2 size={14} className="animate-spin" />}
              {isPending ? 'Guardando…' : formMode.mode === 'edit' ? 'Guardar cambios' : 'Registrar prenda'}
            </button>
          </div>
        </form>
      )}

      {uniformes.length === 0 && (
        <EmptyState Icon={Shirt} title="Sin uniformes registrados"
          description={canManage && !formMode ? 'Podés registrar la primera entrega desde Agregar.' : undefined} />
      )}

      {uniformes.map(u => {
        const est    = estadoConfig[u.estado] ?? estadoConfig.bueno
        const isConf = confirmId === u.id
        return (
          <ContentPanel key={u.id} className={u.estado === 'devuelto' ? 'opacity-60' : ''}>
            <div className="px-4 py-3 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
                <Shirt size={16} className="text-teal-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-800">{tipoLabel[u.tipo]}</p>
                  {u.talle && <span className="text-xs text-slate-400">Talle {u.talle}</span>}
                </div>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <StatusPill variant={estadoVariant[u.estado] ?? 'off'}>{est.label}</StatusPill>
                  {u.fecha_entrega && (
                    <span className="text-xs text-slate-400">
                      Entregado {formatDateShort(u.fecha_entrega)}
                      {u.fecha_devolucion ? ` · Devuelto ${formatDateShort(u.fecha_devolucion)}` : ''}
                    </span>
                  )}
                </div>
                {u.observaciones && <p className="text-xs text-slate-400 italic mt-1">{u.observaciones}</p>}
              </div>
              {canManage && (
                <div className="flex gap-0.5 shrink-0">
                  <button onClick={() => setFormMode({ mode: 'edit', uniforme: u })}
                    className="p-3 rounded-lg text-slate-300 hover:text-teal-600 hover:bg-teal-50 transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => setConfirmId(u.id)}
                    className="p-3 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
            {isConf && (
              <div className="border-t border-red-100 bg-red-50 px-4 py-3 flex items-center gap-3">
                <p className="flex-1 text-xs text-red-700 font-medium">¿Eliminar esta prenda?</p>
                <button onClick={() => remove.mutate(u.id, { onSuccess: () => setConfirmId(null) })}
                  className="text-xs font-semibold text-white bg-red-600 px-3 py-1.5 rounded-lg">
                  Sí
                </button>
                <button onClick={() => setConfirmId(null)}
                  className="text-xs font-medium text-slate-600 bg-white border border-stone-200 px-3 py-1.5 rounded-lg">
                  No
                </button>
              </div>
            )}
          </ContentPanel>
        )
      })}
    </div>
  )
}

const IC = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white'
