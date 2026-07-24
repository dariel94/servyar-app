import { useState } from 'react'
import { Plus, ChevronUp, Trash2, Pencil, Loader2, Banknote, Check } from 'lucide-react'
import { useNovedades, useCreateNovedad, useUpdateNovedad, useDeleteNovedad } from '../hooks/useNovedades'
import { useAuth } from '../../../hooks/useAuth'
import type { TipoNovedad, EstadoNovedad, Novedad } from '../types'
import { formatDateShort } from '../../../utils/format'

// ── Config ────────────────────────────────────────────────────────────────────

const tipoConfig: Record<TipoNovedad, { label: string; color: string }> = {
  adelanto: { label: 'Adelanto',  color: 'bg-amber-50 text-amber-700 border-amber-200'      },
  embargo:  { label: 'Embargo',   color: 'bg-red-50 text-red-600 border-red-200'            },
  premio:   { label: 'Premio',    color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  bono:     { label: 'Bono',      color: 'bg-teal-50 text-teal-700 border-teal-200'         },
  otro:     { label: 'Otro',      color: 'bg-stone-100 text-slate-500 border-stone-200'     },
}

const estadoConfig: Record<EstadoNovedad, { label: string; style: string }> = {
  activo:     { label: 'Activo',     style: 'bg-blue-50 text-blue-700 border-blue-200'        },
  completado: { label: 'Completado', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelado:  { label: 'Cancelado',  style: 'bg-stone-100 text-slate-500 border-stone-200'    },
}

function formatPeso(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

// ── Componente ────────────────────────────────────────────────────────────────

interface Props { empleadoId: string }
type FormMode = { mode: 'create' } | { mode: 'edit'; novedad: Novedad }

export default function NovedadesTab({ empleadoId }: Props) {
  const { can } = useAuth()
  const canManage = can('novedades', 'editar')
  const { data: novedades = [], isLoading } = useNovedades(empleadoId)
  const create = useCreateNovedad(empleadoId)
  const update = useUpdateNovedad(empleadoId)
  const remove = useDeleteNovedad(empleadoId)

  const [formMode, setFormMode]   = useState<FormMode | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd      = new FormData(e.currentTarget)
    const cuotas  = Number(fd.get('cuotas')) || 1
    const data: Partial<Novedad> = {
      empleado:       empleadoId,
      tipo:           fd.get('tipo')           as TipoNovedad,
      monto:          Number(fd.get('monto'))  || 0,
      fecha:          fd.get('fecha')          as string,
      cuotas,
      cuotas_pagadas: formMode?.mode === 'edit' ? formMode.novedad.cuotas_pagadas : 0,
      estado:         fd.get('estado')         as EstadoNovedad,
      observaciones:  fd.get('observaciones')  as string,
    }

    if (formMode?.mode === 'edit') {
      update.mutate({ id: formMode.novedad.id, data }, { onSuccess: () => setFormMode(null) })
    } else {
      create.mutate(data, { onSuccess: () => setFormMode(null) })
    }
  }

  function registrarCuota(nov: Novedad) {
    const nuevas = Math.min(nov.cuotas_pagadas + 1, nov.cuotas)
    const estado: EstadoNovedad = nuevas >= nov.cuotas ? 'completado' : 'activo'
    update.mutate({ id: nov.id, data: { cuotas_pagadas: nuevas, estado } })
  }

  const isPending  = create.isPending || update.isPending
  const formError  = create.error || update.error

  // Totales activos
  const pendienteDeDescuento = novedades
    .filter(n => n.estado === 'activo' && (n.tipo === 'adelanto' || n.tipo === 'embargo'))
    .reduce((acc, n) => {
      const montoPorCuota = n.cuotas > 1 ? n.monto / n.cuotas : n.monto
      return acc + montoPorCuota * (n.cuotas - n.cuotas_pagadas)
    }, 0)

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  return (
    <div className="space-y-3">

      {/* Resumen */}
      {pendienteDeDescuento > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl border bg-amber-50 border-amber-200">
          <Banknote size={16} className="text-amber-600 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-amber-700">Pendiente de descuento</p>
            <p className="text-sm font-bold text-amber-800">{formatPeso(pendienteDeDescuento)}</p>
          </div>
        </div>
      )}

      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {novedades.length} novedad{novedades.length !== 1 ? 'es' : ''}
        </p>
        {canManage && !formMode && (
          <button
            onClick={() => setFormMode({ mode: 'create' })}
            className="flex items-center gap-1.5 text-teal-600 text-sm font-medium"
          >
            <Plus size={16} /> Nueva
          </button>
        )}
        {formMode && (
          <button onClick={() => setFormMode(null)}
            className="flex items-center gap-1.5 text-slate-500 text-sm font-medium">
            <ChevronUp size={16} /> Cancelar
          </button>
        )}
      </div>

      {/* Formulario */}
      {formMode && canManage && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            {formMode.mode === 'edit' ? 'Editar novedad' : 'Nueva novedad'}
          </p>
          <div className="px-4 py-3 space-y-3">

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Tipo *">
                <select name="tipo" required defaultValue={formMode.mode === 'edit' ? formMode.novedad.tipo : ''} className={inputCls}>
                  <option value="" disabled>Seleccionar…</option>
                  {(Object.entries(tipoConfig) as [TipoNovedad, { label: string }][]).map(([k, { label }]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Fecha *">
                <input name="fecha" type="date" required
                  defaultValue={formMode.mode === 'edit' ? formMode.novedad.fecha?.slice(0, 10) : ''}
                  className={inputCls} />
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Monto total $ *">
                <input name="monto" type="number" min="0" step="0.01" required
                  defaultValue={formMode.mode === 'edit' ? formMode.novedad.monto : ''}
                  placeholder="0" className={inputCls} />
              </FormField>
              <FormField label="Cuotas">
                <input name="cuotas" type="number" min="1" step="1"
                  defaultValue={formMode.mode === 'edit' ? formMode.novedad.cuotas : 1}
                  className={inputCls} />
              </FormField>
            </div>

            <FormField label="Estado">
              <select name="estado" defaultValue={formMode.mode === 'edit' ? formMode.novedad.estado : 'activo'} className={inputCls}>
                <option value="activo">Activo</option>
                <option value="completado">Completado</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </FormField>

            <FormField label="Observaciones">
              <input name="observaciones" type="text"
                defaultValue={formMode.mode === 'edit' ? formMode.novedad.observaciones : ''}
                placeholder="Detalle adicional…" className={inputCls} />
            </FormField>

            {formError && (
              <p className="text-xs text-red-600 font-medium">No se pudo guardar. Verificá los datos.</p>
            )}

            <button type="submit" disabled={isPending}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 active:bg-teal-700">
              {isPending && <Loader2 size={14} className="animate-spin" />}
              {isPending ? 'Guardando…' : formMode.mode === 'edit' ? 'Guardar cambios' : 'Registrar novedad'}
            </button>
          </div>
        </form>
      )}

      {/* Estado vacío */}
      {novedades.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-10 text-slate-300">
          <Banknote size={40} strokeWidth={1} />
          <p className="text-sm text-slate-400 text-center">Sin novedades registradas</p>
          {canManage && !formMode && (
            <button onClick={() => setFormMode({ mode: 'create' })} className="text-sm text-teal-600 font-medium">
              Registrar la primera
            </button>
          )}
        </div>
      )}

      {/* Lista */}
      {novedades.map(nov => {
        const tipo   = tipoConfig[nov.tipo]   ?? tipoConfig.otro
        const estado = estadoConfig[nov.estado] ?? estadoConfig.activo
        const isConf = confirmId === nov.id
        const montoCuota = nov.cuotas > 1 ? nov.monto / nov.cuotas : nov.monto
        const esCuotas   = nov.cuotas > 1
        const esDescuento = nov.tipo === 'adelanto' || nov.tipo === 'embargo'

        return (
          <div key={nov.id} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
            <div className="px-4 py-3 flex items-start gap-3">

              {/* Monto */}
              <div className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center shrink-0 border ${tipo.color}`}>
                <span className="text-[10px] font-semibold uppercase leading-none">{tipo.label}</span>
                <span className="text-xs font-bold leading-tight mt-0.5">
                  {formatPeso(montoCuota).replace('ARS', '').replace(/\s/g, '')}
                </span>
                {esCuotas && (
                  <span className="text-[9px] leading-none mt-0.5 opacity-70">
                    {nov.cuotas_pagadas}/{nov.cuotas}
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-slate-800">
                    {esCuotas ? `${formatPeso(nov.monto)} en ${nov.cuotas} cuotas` : formatPeso(nov.monto)}
                  </p>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full border font-medium ${estado.style}`}>
                    {estado.label}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatDateShort(nov.fecha)}
                  {esCuotas && ` · ${nov.cuotas - nov.cuotas_pagadas} cuota${nov.cuotas - nov.cuotas_pagadas !== 1 ? 's' : ''} pendiente${nov.cuotas - nov.cuotas_pagadas !== 1 ? 's' : ''}`}
                </p>
                {nov.observaciones && (
                  <p className="text-xs text-slate-400 mt-0.5 italic truncate">{nov.observaciones}</p>
                )}

                {/* Botón registrar cuota */}
                {canManage && esDescuento && nov.estado === 'activo' && esCuotas && (
                  <button
                    onClick={() => registrarCuota(nov)}
                    disabled={update.isPending}
                    className="mt-2 flex items-center gap-1 text-xs text-teal-600 font-semibold active:text-teal-800 disabled:opacity-50"
                  >
                    <Check size={12} /> Registrar cuota pagada
                  </button>
                )}
              </div>

              {/* Acciones */}
              {canManage && (
                <div className="flex items-center gap-0.5 shrink-0">
                  <button onClick={() => setFormMode({ mode: 'edit', novedad: nov })}
                    className="p-3 rounded-lg text-slate-300 hover:text-teal-600 hover:bg-teal-50 transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => setConfirmId(nov.id)}
                    className="p-3 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Confirmar eliminación */}
            {isConf && (
              <div className="border-t border-red-100 bg-red-50 px-4 py-3 flex items-center gap-3">
                <p className="flex-1 text-xs text-red-700 font-medium">¿Eliminar esta novedad?</p>
                <button onClick={() => remove.mutate(nov.id, { onSuccess: () => setConfirmId(null) })}
                  disabled={remove.isPending}
                  className="text-xs font-semibold text-white bg-red-600 px-3 py-1.5 rounded-lg disabled:opacity-60">
                  {remove.isPending ? '…' : 'Sí, eliminar'}
                </button>
                <button onClick={() => setConfirmId(null)}
                  className="text-xs font-medium text-slate-600 bg-white border border-stone-200 px-3 py-1.5 rounded-lg">
                  Cancelar
                </button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const inputCls = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white'
