import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useCreateOperativo, useUpdateOperativo, useOperativo } from '../hooks/useOperativos'
import { useClientes } from '../../clientes/hooks/useClientes'
import { useServicios } from '../../servicios/hooks/useServicios'
import type { TipoOperativo, EstadoOperativo } from '../types'

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const inputCls = 'w-full rounded-xl border border-ui-border bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:ring-2 focus:ring-brand'

export default function OperativoFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit  = !!id
  const navigate = useNavigate()

  const { data: operativo, isLoading: loadingOp } = useOperativo(id ?? '')
  const { data: clientes  = [] } = useClientes()
  const { data: servicios = [] } = useServicios()
  const create = useCreateOperativo()
  const update = useUpdateOperativo(id ?? '')

  const isPending = create.isPending || update.isPending
  const error     = create.error     || update.error

  if (isEdit && loadingOp) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)

    const data = {
      cliente:           fd.get('cliente')           as string,
      servicio:          fd.get('servicio')           as string || '',
      nombre:            fd.get('nombre')             as string,
      tipo:              fd.get('tipo')               as TipoOperativo,
      fecha_inicio:      fd.get('fecha_inicio')       as string,
      fecha_fin:         fd.get('fecha_fin')          as string || '',
      cantidad_personal: Number(fd.get('cantidad_personal')) || 0,
      estado:            fd.get('estado')             as EstadoOperativo,
      monto_cliente:     Number(fd.get('monto_cliente'))     || 0,
      monto_empleados:   Number(fd.get('monto_empleados'))   || 0,
      observaciones:     fd.get('observaciones')      as string,
    }

    if (isEdit) {
      update.mutate(data, { onSuccess: () => navigate(`/operativos/${id}`) })
    } else {
      create.mutate(data, { onSuccess: (r) => navigate(`/operativos/${r.id}`) })
    }
  }

  return (
    <div className="min-h-full bg-canvas pb-6">
      {/* Barra superior */}
      <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-ui-border bg-surface px-4 py-3 lg:px-8">
        <button onClick={() => navigate(-1)} className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </button>
        <span className="flex-1 font-semibold text-slate-800">
          {isEdit ? 'Editar operativo' : 'Nuevo operativo'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl space-y-5 px-4 py-5 lg:px-8 lg:py-6">

        {/* Cliente */}
        <FormField label="Cliente *">
          <select name="cliente" required defaultValue={operativo?.cliente ?? ''}
            className={inputCls}>
            <option value="" disabled>Seleccionar cliente…</option>
            {clientes.map(c => (
              <option key={c.id} value={c.id}>
                {c.nombre_fantasia || c.razon_social}
              </option>
            ))}
          </select>
        </FormField>

        {/* Servicio (opcional) */}
        <FormField label="Servicio asociado (opcional)">
          <select name="servicio" defaultValue={operativo?.servicio ?? ''}
            className={inputCls}>
            <option value="">— Sin servicio asociado —</option>
            {servicios.map(s => (
              <option key={s.id} value={s.id}>{s.nombre}</option>
            ))}
          </select>
        </FormField>

        {/* Nombre */}
        <FormField label="Nombre del operativo *">
          <input name="nombre" type="text" required
            defaultValue={operativo?.nombre ?? ''}
            placeholder="Ej: Evento Expo Rural 2026"
            className={inputCls} />
        </FormField>

        {/* Tipo y Estado */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Tipo *">
            <select name="tipo" required defaultValue={operativo?.tipo ?? ''}
              className={inputCls}>
              <option value="" disabled>Tipo…</option>
              <option value="evento">Evento</option>
              <option value="obra">Obra</option>
              <option value="extra">Trabajo extra</option>
              <option value="reemplazo">Reemplazo</option>
            </select>
          </FormField>
          <FormField label="Estado">
            <select name="estado" defaultValue={operativo?.estado ?? 'planificado'}
              className={inputCls}>
              <option value="planificado">Planificado</option>
              <option value="en_curso">En curso</option>
              <option value="finalizado">Finalizado</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </FormField>
        </div>

        {/* Fechas */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Fecha inicio *">
            <input name="fecha_inicio" type="date" required
              defaultValue={operativo?.fecha_inicio?.slice(0, 10) ?? ''}
              className={inputCls} />
          </FormField>
          <FormField label="Fecha fin">
            <input name="fecha_fin" type="date"
              defaultValue={operativo?.fecha_fin?.slice(0, 10) ?? ''}
              className={inputCls} />
          </FormField>
        </div>

        {/* Cantidad de personal */}
        <FormField label="Cantidad de personal">
          <input name="cantidad_personal" type="number" min="0"
            defaultValue={operativo?.cantidad_personal ?? ''}
            placeholder="0"
            className={inputCls} />
        </FormField>

        {/* Montos */}
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Importes
          </p>
          <div className="px-4 py-3 grid grid-cols-2 gap-3">
            <FormField label="Monto cobrado al cliente $">
              <input name="monto_cliente" type="number" min="0" step="0.01"
                defaultValue={operativo?.monto_cliente || ''}
                placeholder="0"
                className={inputCls} />
            </FormField>
            <FormField label="Monto abonado al personal $">
              <input name="monto_empleados" type="number" min="0" step="0.01"
                defaultValue={operativo?.monto_empleados || ''}
                placeholder="0"
                className={inputCls} />
            </FormField>
          </div>
        </div>

        {/* Observaciones */}
        <FormField label="Observaciones">
          <textarea name="observaciones" rows={3}
            defaultValue={operativo?.observaciones ?? ''}
            placeholder="Detalles del operativo…"
            className={`${inputCls} resize-none`} />
        </FormField>

        {error && (
          <p className="text-xs text-red-600 font-medium">Error al guardar. Verificá los datos.</p>
        )}

        <button type="submit" disabled={isPending}
          className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60 active:bg-teal-700">
          {isPending && <Loader2 size={14} className="animate-spin" />}
          {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear operativo'}
        </button>
      </form>
    </div>
  )
}
