import { useState } from 'react'
import { Plus, ChevronUp, Trash2, Pencil, Loader2, Clock } from 'lucide-react'
import { useHHEE, useCreateHHEE, useUpdateHHEE, useDeleteHHEE } from '../hooks/useHHEE'
import { useAuth } from '../../../hooks/useAuth'
import type { TipoHHEE, EstadoHHEE, HHEE } from '../types'
import { formatDateShort } from '../../../utils/format'

// ── Config ────────────────────────────────────────────────────────────────────

const tipoConfig: Record<TipoHHEE, { label: string; short: string; desc: string }> = {
  parte_a_50:  { label: 'Parte A 50%',  short: 'A 50%',  desc: 'Días hábiles (factor 1.5)'          },
  parte_a_100: { label: 'Parte A 100%', short: 'A 100%', desc: 'Feriados / domingos (factor 2.0)'   },
  parte_b:     { label: 'Parte B',      short: 'Part.B', desc: 'No remunerativa'                    },
}

const estadoConfig: Record<EstadoHHEE, { label: string; style: string }> = {
  pendiente: { label: 'Pendiente', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  aprobada:  { label: 'Aprobada',  style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rechazada: { label: 'Rechazada', style: 'bg-red-50 text-red-600 border-red-200' },
}

function formatPeso(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

// ── Componente ────────────────────────────────────────────────────────────────

interface Props { empleadoId: string }
type FormMode = { mode: 'create' } | { mode: 'edit'; registro: HHEE }

export default function HHEETab({ empleadoId }: Props) {
  const { can, user } = useAuth()
  const canManage = can('hhee', 'editar')
  const { data: registros = [], isLoading } = useHHEE(empleadoId)
  const create = useCreateHHEE(empleadoId)
  const update = useUpdateHHEE(empleadoId)
  const remove = useDeleteHHEE(empleadoId)

  const [formMode, setFormMode]   = useState<FormMode | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd     = new FormData(e.currentTarget)
    const estado = fd.get('estado') as EstadoHHEE
    const data: Partial<HHEE> = {
      empleado:      empleadoId,
      fecha:         fd.get('fecha')         as string,
      tipo:          fd.get('tipo')          as TipoHHEE,
      horas:         Number(fd.get('horas')) || 0,
      monto:         Number(fd.get('monto')) || 0,
      estado,
      observaciones: fd.get('observaciones') as string,
    }
    // Quien edita directamente el estado (aprueba/rechaza) desde acá también
    // queda registrado como aprobador — mismo criterio que el panel dedicado.
    if (estado !== 'pendiente' && user?.id) {
      data.aprobado_por     = user.id
      data.fecha_aprobacion = new Date().toISOString()
    }

    if (formMode?.mode === 'edit') {
      update.mutate({ id: formMode.registro.id, data }, { onSuccess: () => setFormMode(null) })
    } else {
      create.mutate({ ...data, creado_por: user?.id }, { onSuccess: () => setFormMode(null) })
    }
  }

  const isPending = create.isPending || update.isPending
  const formError = create.error || update.error

  // Totales
  const totalHoras = registros.reduce((a, r) => a + r.horas, 0)
  const totalMonto = registros.reduce((a, r) => a + (r.monto || 0), 0)

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  return (
    <div className="space-y-3">

      {/* Resumen */}
      {registros.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-stone-50 rounded-xl border border-stone-100 px-4 py-3 text-center">
            <p className="text-xl font-bold text-slate-800">{totalHoras.toFixed(1)}h</p>
            <p className="text-xs text-slate-400 mt-0.5">Total horas</p>
          </div>
          {totalMonto > 0 && (
            <div className="bg-teal-50 rounded-xl border border-teal-100 px-4 py-3 text-center">
              <p className="text-xl font-bold text-teal-700">{formatPeso(totalMonto)}</p>
              <p className="text-xs text-teal-500 mt-0.5">Total cargado</p>
            </div>
          )}
        </div>
      )}

      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {registros.length} registro{registros.length !== 1 ? 's' : ''}
        </p>
        {canManage && !formMode && (
          <button onClick={() => setFormMode({ mode: 'create' })}
            className="flex items-center gap-1.5 text-teal-600 text-sm font-medium">
            <Plus size={16} /> Registrar HHEE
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
            {formMode.mode === 'edit' ? 'Editar registro' : 'Nuevas HHEE'}
          </p>
          <div className="px-4 py-3 space-y-3">

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Fecha *">
                <input name="fecha" type="date" required
                  defaultValue={formMode.mode === 'edit' ? formMode.registro.fecha?.slice(0, 10) : ''}
                  className={inputCls} />
              </FormField>
              <FormField label="Tipo *">
                <select name="tipo" required
                  defaultValue={formMode.mode === 'edit' ? formMode.registro.tipo : ''}
                  className={inputCls}>
                  <option value="" disabled>Seleccionar…</option>
                  {(Object.entries(tipoConfig) as [TipoHHEE, { label: string }][]).map(([k, { label }]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Cantidad de horas *">
                <input name="horas" type="number" min="0.5" step="0.5" required
                  defaultValue={formMode.mode === 'edit' ? formMode.registro.horas : ''}
                  placeholder="0" className={inputCls} />
              </FormField>
              <FormField label="Monto $ (opcional)">
                <input name="monto" type="number" min="0" step="0.01"
                  defaultValue={formMode.mode === 'edit' ? formMode.registro.monto || '' : ''}
                  placeholder="Calculado luego" className={inputCls} />
              </FormField>
            </div>

            <FormField label="Observaciones">
              <input name="observaciones" type="text"
                defaultValue={formMode.mode === 'edit' ? formMode.registro.observaciones : ''}
                placeholder="Servicio, motivo…" className={inputCls} />
            </FormField>

            <FormField label="Estado">
              <select name="estado"
                defaultValue={formMode.mode === 'edit' ? formMode.registro.estado : 'pendiente'}
                className={inputCls}>
                <option value="pendiente">Pendiente</option>
                <option value="aprobada">Aprobada</option>
                <option value="rechazada">Rechazada</option>
              </select>
            </FormField>

            {formError && (
              <p className="text-xs text-red-600 font-medium">No se pudo guardar. Verificá los datos.</p>
            )}

            <button type="submit" disabled={isPending}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 active:bg-teal-700">
              {isPending && <Loader2 size={14} className="animate-spin" />}
              {isPending ? 'Guardando…' : formMode.mode === 'edit' ? 'Guardar cambios' : 'Registrar'}
            </button>
          </div>
        </form>
      )}

      {/* Estado vacío */}
      {registros.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-10 text-slate-300">
          <Clock size={40} strokeWidth={1} />
          <p className="text-sm text-slate-400 text-center">Sin horas extra registradas</p>
          {canManage && !formMode && (
            <button onClick={() => setFormMode({ mode: 'create' })} className="text-sm text-teal-600 font-medium">
              Registrar el primero
            </button>
          )}
        </div>
      )}

      {/* Lista */}
      {registros.map(reg => {
        const tipo   = tipoConfig[reg.tipo] ?? { label: reg.tipo, short: reg.tipo, desc: '' }
        const isConf = confirmId === reg.id

        return (
          <div key={reg.id} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
            <div className="px-4 py-3 flex items-start gap-3">

              {/* Badge horas */}
              <div className="w-14 h-14 rounded-xl bg-slate-100 flex flex-col items-center justify-center shrink-0">
                <span className="text-base font-bold text-slate-800 leading-none">{reg.horas}h</span>
                <span className="text-[10px] text-slate-500 font-semibold leading-none mt-0.5">{tipo.short}</span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800">{tipo.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatDateShort(reg.fecha)}
                  {reg.monto > 0 && ` · ${formatPeso(reg.monto)}`}
                </p>
                {tipo.desc && (
                  <p className="text-xs text-slate-400 italic mt-0.5">{tipo.desc}</p>
                )}
                {reg.observaciones && (
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{reg.observaciones}</p>
                )}
                <span className={`inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full border font-medium ${
                  (estadoConfig[reg.estado] ?? estadoConfig.pendiente).style
                }`}>
                  {(estadoConfig[reg.estado] ?? estadoConfig.pendiente).label}
                </span>
              </div>

              {/* Acciones */}
              {canManage && (
                <div className="flex items-center gap-0.5 shrink-0">
                  <button onClick={() => setFormMode({ mode: 'edit', registro: reg })}
                    className="p-3 rounded-lg text-slate-300 hover:text-teal-600 hover:bg-teal-50 transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => setConfirmId(reg.id)}
                    className="p-3 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>

            {isConf && (
              <div className="border-t border-red-100 bg-red-50 px-4 py-3 flex items-center gap-3">
                <p className="flex-1 text-xs text-red-700 font-medium">¿Eliminar este registro?</p>
                <button onClick={() => remove.mutate(reg.id, { onSuccess: () => setConfirmId(null) })}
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
