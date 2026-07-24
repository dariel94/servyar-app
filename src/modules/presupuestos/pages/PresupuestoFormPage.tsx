import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Loader2 } from 'lucide-react'
import { useCreatePresupuesto, useUpdatePresupuesto, usePresupuesto } from '../hooks/usePresupuestos'
import { useClientes } from '../../clientes/hooks/useClientes'
import type { EstadoPresupuesto, ItemPresupuesto } from '../types'

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatPeso(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

const newItem = (): ItemPresupuesto => ({
  concepto: '', descripcion: '', cantidad: 1, unidad: 'mes', precio_unitario: 0, monto: 0,
})

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const inputCls = 'w-full rounded-xl border border-ui-border bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:ring-2 focus:ring-brand'

// ── Página ────────────────────────────────────────────────────────────────────

export default function PresupuestoFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit  = !!id
  const navigate = useNavigate()

  const { data: presupuesto, isLoading: loadingPre } = usePresupuesto(id ?? '')
  const { data: clientes = [] } = useClientes()
  const create = useCreatePresupuesto()
  const update = useUpdatePresupuesto(id ?? '')

  const [items, setItems] = useState<ItemPresupuesto[]>([newItem()])

  // Rellenar items al editar
  useEffect(() => {
    if (presupuesto?.items?.length) {
      setItems(presupuesto.items)
    }
  }, [presupuesto])

  const total = items.reduce((sum, it) => sum + it.monto, 0)

  function setItem(i: number, patch: Partial<ItemPresupuesto>) {
    setItems(prev => {
      const next = [...prev]
      const updated = { ...next[i], ...patch }
      // Recalcular monto automáticamente
      if ('cantidad' in patch || 'precio_unitario' in patch) {
        updated.monto = (updated.cantidad || 0) * (updated.precio_unitario || 0)
      }
      next[i] = updated
      return next
    })
  }

  function removeItem(i: number) {
    setItems(prev => prev.filter((_, idx) => idx !== i))
  }

  const isPending = create.isPending || update.isPending
  const error     = create.error     || update.error

  if (isEdit && loadingPre) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)

    const data = {
      cliente:        fd.get('cliente')       as string,
      nombre:         fd.get('nombre')        as string,
      fecha:          fd.get('fecha')         as string,
      fecha_validez:  fd.get('fecha_validez') as string || '',
      estado:         (fd.get('estado') as EstadoPresupuesto) || 'borrador',
      items,
      monto_total:    total,
      observaciones:  fd.get('observaciones') as string,
      notas_internas: fd.get('notas_internas') as string,
    }

    if (isEdit) {
      update.mutate(data, { onSuccess: () => navigate(`/presupuestos/${id}`) })
    } else {
      create.mutate(data, { onSuccess: (r) => navigate(`/presupuestos/${r.id}`) })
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
          {isEdit ? 'Editar presupuesto' : 'Nuevo presupuesto'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl space-y-5 px-4 py-5 pb-24 lg:px-8 lg:py-6">

        {/* Cliente */}
        <FormField label="Cliente *">
          <select name="cliente" required defaultValue={presupuesto?.cliente ?? ''}
            className={inputCls}>
            <option value="" disabled>Seleccionar cliente…</option>
            {clientes.map(c => (
              <option key={c.id} value={c.id}>
                {c.nombre_fantasia || c.razon_social}
              </option>
            ))}
          </select>
        </FormField>

        {/* Nombre */}
        <FormField label="Nombre del presupuesto *">
          <input name="nombre" type="text" required
            defaultValue={presupuesto?.nombre ?? ''}
            placeholder="Ej: Servicio de seguridad 2026"
            className={inputCls} />
        </FormField>

        {/* Fechas y estado */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Fecha *">
            <input name="fecha" type="date" required
              defaultValue={presupuesto?.fecha?.slice(0, 10) ?? new Date().toISOString().slice(0, 10)}
              className={inputCls} />
          </FormField>
          <FormField label="Válido hasta">
            <input name="fecha_validez" type="date"
              defaultValue={presupuesto?.fecha_validez?.slice(0, 10) ?? ''}
              className={inputCls} />
          </FormField>
        </div>

        <FormField label="Estado">
          <select name="estado" defaultValue={presupuesto?.estado ?? 'borrador'} className={inputCls}>
            <option value="borrador">Borrador</option>
            <option value="enviado">Enviado</option>
            <option value="aprobado">Aprobado</option>
            <option value="rechazado">Rechazado</option>
            <option value="vencido">Vencido</option>
          </select>
        </FormField>

        {/* ── Ítems ─────────────────────────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-stone-50 border-b border-stone-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Ítems del presupuesto
            </p>
            <button type="button" onClick={() => setItems(p => [...p, newItem()])}
              className="flex items-center gap-1 text-teal-600 text-xs font-medium">
              <Plus size={13} /> Agregar ítem
            </button>
          </div>

          <div className="divide-y divide-stone-100">
            {items.map((item, i) => (
              <div key={i} className="px-4 py-3 space-y-2">
                {/* Concepto */}
                <div className="flex gap-2">
                  <input
                    value={item.concepto}
                    onChange={e => setItem(i, { concepto: e.target.value })}
                    placeholder="Concepto *"
                    className="flex-1 border border-stone-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 bg-white"
                  />
                  <button type="button" onClick={() => removeItem(i)}
                    className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>

                {/* Descripción */}
                <input
                  value={item.descripcion}
                  onChange={e => setItem(i, { descripcion: e.target.value })}
                  placeholder="Descripción (opcional)"
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 bg-white"
                />

                {/* Cantidad / Unidad / Precio / Monto */}
                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">Cant.</label>
                    <input
                      type="number" min="0" step="0.01"
                      value={item.cantidad || ''}
                      onChange={e => setItem(i, { cantidad: parseFloat(e.target.value) || 0 })}
                      className="w-full border border-stone-200 rounded-lg px-2 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">Unidad</label>
                    <input
                      value={item.unidad}
                      onChange={e => setItem(i, { unidad: e.target.value })}
                      placeholder="mes"
                      className="w-full border border-stone-200 rounded-lg px-2 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">P. unitario</label>
                    <input
                      type="number" min="0" step="0.01"
                      value={item.precio_unitario || ''}
                      onChange={e => setItem(i, { precio_unitario: parseFloat(e.target.value) || 0 })}
                      className="w-full border border-stone-200 rounded-lg px-2 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">Subtotal</label>
                    <div className="w-full border border-stone-100 rounded-lg px-2 py-2 text-sm font-medium text-teal-700 bg-teal-50/50">
                      {formatPeso(item.monto)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Total */}
          {items.length > 0 && (
            <div className="px-4 py-3 bg-teal-50 border-t border-teal-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-teal-800">Total</p>
              <p className="text-lg font-bold text-teal-800">{formatPeso(total)}</p>
            </div>
          )}
        </div>

        {/* Observaciones */}
        <FormField label="Observaciones para el cliente">
          <textarea name="observaciones" rows={3}
            defaultValue={presupuesto?.observaciones ?? ''}
            placeholder="Condiciones, validez, incluye/excluye…"
            className={`${inputCls} resize-none`} />
        </FormField>

        {/* Notas internas */}
        <FormField label="Notas internas">
          <textarea name="notas_internas" rows={2}
            defaultValue={presupuesto?.notas_internas ?? ''}
            placeholder="Solo visible internamente…"
            className={`${inputCls} resize-none`} />
        </FormField>

        {error && (
          <p className="text-xs text-red-600 font-medium">Error al guardar. Verificá los datos.</p>
        )}

        <button type="submit" disabled={isPending}
          className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60 active:bg-teal-700">
          {isPending && <Loader2 size={14} className="animate-spin" />}
          {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear presupuesto'}
        </button>
      </form>
    </div>
  )
}
