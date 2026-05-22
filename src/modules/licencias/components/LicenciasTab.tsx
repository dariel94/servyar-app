import { useState } from 'react'
import { Plus, ChevronUp, Trash2, Pencil, Loader2, CalendarDays } from 'lucide-react'
import { useLicencias, useCreateLicencia, useUpdateLicencia, useDeleteLicencia } from '../hooks/useLicencias'
import { useAuth } from '../../../hooks/useAuth'
import type { TipoLicencia, EstadoLicencia, Licencia } from '../types'
import { formatDateShort } from '../../../utils/format'

const tipoConfig: Record<TipoLicencia, { label: string }> = {
  vacaciones: { label: 'Vacaciones' },
  enfermedad: { label: 'Enfermedad' },
  maternidad: { label: 'Maternidad' },
  paternidad: { label: 'Paternidad' },
  estudio:    { label: 'Estudio / Examen' },
  sin_goce:   { label: 'Sin goce de sueldo' },
  personal:   { label: 'Días personales' },
  otro:       { label: 'Otro' },
}

const estadoConfig: Record<EstadoLicencia, { label: string; style: string }> = {
  pendiente: { label: 'Pendiente', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  aprobada:  { label: 'Aprobada',  style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rechazada: { label: 'Rechazada', style: 'bg-red-50 text-red-600 border-red-200' },
}

function calcDias(desde: string, hasta: string) {
  if (!desde || !hasta) return 0
  const diff = new Date(hasta).getTime() - new Date(desde).getTime()
  return Math.round(diff / (1000 * 60 * 60 * 24)) + 1
}

interface Props { empleadoId: string }

type FormMode = { mode: 'create' } | { mode: 'edit'; licencia: Licencia }

export default function LicenciasTab({ empleadoId }: Props) {
  const { canManage } = useAuth()
  const { data: licencias = [], isLoading } = useLicencias(empleadoId)
  const create = useCreateLicencia(empleadoId)
  const update = useUpdateLicencia(empleadoId)
  const remove = useDeleteLicencia(empleadoId)

  const [formMode, setFormMode]   = useState<FormMode | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const data: Partial<Licencia> = {
      empleado:      empleadoId,
      tipo:          fd.get('tipo')          as TipoLicencia,
      fecha_desde:   fd.get('fecha_desde')   as string,
      fecha_hasta:   fd.get('fecha_hasta')   as string,
      estado:        fd.get('estado')        as EstadoLicencia,
      observaciones: fd.get('observaciones') as string,
    }

    if (formMode?.mode === 'edit') {
      update.mutate(
        { id: formMode.licencia.id, data },
        { onSuccess: () => setFormMode(null) },
      )
    } else {
      create.mutate(data, {
        onSuccess: () => {
          setFormMode(null)
          ;(e.target as HTMLFormElement).reset()
        },
      })
    }
  }

  const isPending = create.isPending || update.isPending
  const formError = create.error || update.error

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  const activas = licencias.filter(l => l.estado === 'aprobada').length

  return (
    <div className="space-y-3">
      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {activas} aprobada{activas !== 1 ? 's' : ''} · {licencias.length} total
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
          <button
            onClick={() => setFormMode(null)}
            className="flex items-center gap-1.5 text-slate-500 text-sm font-medium"
          >
            <ChevronUp size={16} /> Cancelar
          </button>
        )}
      </div>

      {/* Formulario */}
      {formMode && canManage && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            {formMode.mode === 'edit' ? 'Editar licencia' : 'Nueva licencia'}
          </p>
          <div className="px-4 py-3 space-y-3">
            <FormField label="Tipo *">
              <select name="tipo" required defaultValue={formMode.mode === 'edit' ? formMode.licencia.tipo : ''} className={inputCls}>
                <option value="" disabled>Seleccionar tipo…</option>
                {(Object.entries(tipoConfig) as [TipoLicencia, { label: string }][]).map(([k, { label }]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </select>
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Desde *">
                <input name="fecha_desde" type="date" required
                  defaultValue={formMode.mode === 'edit' ? formMode.licencia.fecha_desde?.slice(0, 10) : ''}
                  className={inputCls} />
              </FormField>
              <FormField label="Hasta *">
                <input name="fecha_hasta" type="date" required
                  defaultValue={formMode.mode === 'edit' ? formMode.licencia.fecha_hasta?.slice(0, 10) : ''}
                  className={inputCls} />
              </FormField>
            </div>

            <FormField label="Estado">
              <select name="estado" defaultValue={formMode.mode === 'edit' ? formMode.licencia.estado : 'pendiente'} className={inputCls}>
                <option value="pendiente">Pendiente</option>
                <option value="aprobada">Aprobada</option>
                <option value="rechazada">Rechazada</option>
              </select>
            </FormField>

            <FormField label="Observaciones">
              <input name="observaciones" type="text"
                defaultValue={formMode.mode === 'edit' ? formMode.licencia.observaciones : ''}
                placeholder="Notas adicionales…" className={inputCls} />
            </FormField>

            {formError && (
              <p className="text-xs text-red-600 font-medium">No se pudo guardar. Verificá los datos.</p>
            )}

            <button type="submit" disabled={isPending}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 active:bg-teal-700 transition-colors">
              {isPending && <Loader2 size={14} className="animate-spin" />}
              {isPending ? 'Guardando…' : formMode.mode === 'edit' ? 'Guardar cambios' : 'Registrar licencia'}
            </button>
          </div>
        </form>
      )}

      {/* Estado vacío */}
      {licencias.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-10 text-slate-300">
          <CalendarDays size={40} strokeWidth={1} />
          <p className="text-sm text-slate-400 text-center">Sin licencias registradas</p>
          {canManage && !formMode && (
            <button onClick={() => setFormMode({ mode: 'create' })} className="text-sm text-teal-600 font-medium">
              Registrar la primera
            </button>
          )}
        </div>
      )}

      {/* Lista */}
      {licencias.map(lic => {
        const tipo   = tipoConfig[lic.tipo]   ?? { label: lic.tipo }
        const estado = estadoConfig[lic.estado] ?? estadoConfig.pendiente
        const dias   = calcDias(lic.fecha_desde, lic.fecha_hasta)
        const desde  = formatDateShort(lic.fecha_desde)
        const hasta  = formatDateShort(lic.fecha_hasta)
        const isConf = confirmId === lic.id

        return (
          <div key={lic.id} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
            <div className="px-4 py-3 flex items-start gap-3">
              {/* Días */}
              <div className="w-11 h-11 rounded-xl bg-teal-50 flex flex-col items-center justify-center shrink-0">
                <span className="text-base font-bold text-teal-700 leading-none">{dias}</span>
                <span className="text-[10px] text-teal-500 leading-none mt-0.5">días</span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800">{tipo.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {desde ?? '—'}{hasta ? ` → ${hasta}` : ''}
                </p>
                {lic.observaciones && (
                  <p className="text-xs text-slate-400 mt-1 italic">{lic.observaciones}</p>
                )}
                <span className={`inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full border font-medium ${estado.style}`}>
                  {estado.label}
                </span>
              </div>

              {/* Acciones */}
              {canManage && (
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    onClick={() => setFormMode({ mode: 'edit', licencia: lic })}
                    className="p-1.5 rounded-lg text-slate-300 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setConfirmId(lic.id)}
                    className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Confirmar eliminación */}
            {isConf && (
              <div className="border-t border-red-100 bg-red-50 px-4 py-3 flex items-center gap-3">
                <p className="flex-1 text-xs text-red-700 font-medium">¿Eliminar esta licencia?</p>
                <button
                  onClick={() => remove.mutate(lic.id, { onSuccess: () => setConfirmId(null) })}
                  disabled={remove.isPending}
                  className="text-xs font-semibold text-white bg-red-600 px-3 py-1.5 rounded-lg disabled:opacity-60"
                >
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
