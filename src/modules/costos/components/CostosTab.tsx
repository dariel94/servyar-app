import { useState } from 'react'
import { Plus, ChevronUp, Trash2, Pencil, Loader2, DollarSign, ChevronLeft, ChevronRight } from 'lucide-react'
import { useCostos, useCreateCostoItem, useUpdateCostoItem, useDeleteCostoItem } from '../hooks/useCostos'
import { useAuth } from '../../../hooks/useAuth'
import type { CostoItem, TipoCosto } from '../types'
import { TIPO_COSTO_CONFIG } from '../types'

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatPeso(n: number) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency', currency: 'ARS', maximumFractionDigits: 0,
  }).format(n)
}

function periodoLabel(ym: string): string {
  const [y, m] = ym.split('-')
  const d = new Date(Number(y), Number(m) - 1, 1)
  return d.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
}

function prevPeriodo(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  const d = new Date(y, m - 2, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function nextPeriodo(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  const d = new Date(y, m, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function currentPeriodo(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

// ── Componente ────────────────────────────────────────────────────────────────

interface Props { servicioId: string }
type FormMode = { mode: 'create' } | { mode: 'edit'; item: CostoItem }

export default function CostosTab({ servicioId }: Props) {
  const { can } = useAuth()
  const canManage = can('costos', 'editar')
  const [periodo, setPeriodo] = useState(currentPeriodo)
  const [formMode, setFormMode]   = useState<FormMode | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const { data: items = [], isLoading } = useCostos(servicioId, periodo)
  const create = useCreateCostoItem(servicioId, periodo)
  const update = useUpdateCostoItem(servicioId, periodo)
  const remove = useDeleteCostoItem(servicioId, periodo)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const data: Partial<CostoItem> = {
      servicio:      servicioId,
      periodo,
      tipo:          fd.get('tipo')          as TipoCosto,
      concepto:      fd.get('concepto')      as string,
      monto:         Number(fd.get('monto')) || 0,
      observaciones: fd.get('observaciones') as string,
    }
    if (formMode?.mode === 'edit') {
      update.mutate({ id: formMode.item.id, data }, { onSuccess: () => setFormMode(null) })
    } else {
      create.mutate(data, { onSuccess: () => setFormMode(null) })
    }
  }

  const isPending = create.isPending || update.isPending
  const formError = create.error || update.error

  // Totales por tipo
  const totalPorTipo = (Object.keys(TIPO_COSTO_CONFIG) as TipoCosto[]).map(tipo => ({
    tipo,
    total: items.filter(i => i.tipo === tipo).reduce((s, i) => s + i.monto, 0),
  })).filter(t => t.total > 0)

  const totalGeneral = items.reduce((s, i) => s + i.monto, 0)

  // Ítems agrupados por tipo (en el orden del config)
  const itemsPorTipo = (Object.keys(TIPO_COSTO_CONFIG) as TipoCosto[])
    .map(tipo => ({ tipo, items: items.filter(i => i.tipo === tipo) }))
    .filter(g => g.items.length > 0)

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">Finanzas</p>
        <h2 className="mt-1 text-lg font-semibold text-slate-800">Costos del servicio</h2>
        <p className="mt-1 text-xs text-slate-400">Detalle y distribución de gastos del período seleccionado.</p>
      </div>

      {/* Selector de período */}
      <div className="flex items-center gap-0 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <button
          onClick={() => setPeriodo(prevPeriodo(periodo))}
          className="p-3 text-slate-400 hover:text-slate-700 hover:bg-stone-50 transition-colors"
        >
          <ChevronLeft size={16} />
        </button>
        <p className="flex-1 text-center text-sm font-semibold text-slate-800 capitalize">
          {periodoLabel(periodo)}
        </p>
        <button
          onClick={() => setPeriodo(nextPeriodo(periodo))}
          className="p-3 text-slate-400 hover:text-slate-700 hover:bg-stone-50 transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Resumen total */}
      {totalGeneral > 0 && (
        <div className="flex items-center justify-between rounded-2xl bg-slate-900 px-5 py-4 shadow-sm">
          <div>
            <p className="text-xs text-slate-400 font-medium">Total del período</p>
            <p className="text-xl font-bold text-white mt-0.5">{formatPeso(totalGeneral)}</p>
          </div>
          <DollarSign size={28} className="text-slate-600" />
        </div>
      )}

      {/* Desglose por tipo */}
      {totalPorTipo.length > 0 && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {totalPorTipo.map(({ tipo, total }) => {
            const cfg = TIPO_COSTO_CONFIG[tipo]
            const pct = totalGeneral > 0 ? Math.round((total / totalGeneral) * 100) : 0
            return (
              <div key={tipo} className={`rounded-2xl border px-4 py-3.5 ${cfg.bg} ${cfg.border}`}>
                <p className={`text-xs font-semibold truncate ${cfg.color}`}>{cfg.label}</p>
                <p className={`text-base font-bold mt-0.5 ${cfg.color}`}>{formatPeso(total)}</p>
                <p className={`text-xs opacity-60 ${cfg.color}`}>{pct}% del total</p>
              </div>
            )
          })}
        </div>
      )}

      {/* Encabezado lista */}
      <div className="flex items-center justify-between rounded-xl border border-stone-100 bg-white px-4 py-3">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {items.length} ítem{items.length !== 1 ? 's' : ''}
        </p>
        {canManage && !formMode && (
          <button onClick={() => setFormMode({ mode: 'create' })}
            className="flex min-h-9 items-center gap-2 rounded-xl bg-teal-600 px-3 text-sm font-semibold text-white shadow-sm">
            <Plus size={16} /> Agregar ítem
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
        <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            {formMode.mode === 'edit' ? 'Editar ítem' : 'Nuevo ítem de costo'}
          </p>
          <div className="px-4 py-3 space-y-3">

            <div className="grid grid-cols-2 gap-3">
              <Field label="Tipo *">
                <select name="tipo" required
                  defaultValue={formMode.mode === 'edit' ? formMode.item.tipo : 'personal'}
                  className={IC}>
                  {(Object.entries(TIPO_COSTO_CONFIG) as [TipoCosto, { label: string }][]).map(([k, { label }]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Monto $ *">
                <input name="monto" type="number" min="0" step="0.01" required
                  defaultValue={formMode.mode === 'edit' ? formMode.item.monto : ''}
                  placeholder="0" className={IC} />
              </Field>
            </div>

            <Field label="Concepto *">
              <input name="concepto" type="text" required
                defaultValue={formMode.mode === 'edit' ? formMode.item.concepto : ''}
                placeholder="Ej: Salario operarios turno mañana…" className={IC} />
            </Field>

            <Field label="Observaciones">
              <input name="observaciones" type="text"
                defaultValue={formMode.mode === 'edit' ? formMode.item.observaciones : ''}
                placeholder="Detalle adicional…" className={IC} />
            </Field>

            {formError && (
              <p className="text-xs text-red-600 font-medium">No se pudo guardar. Verificá los datos.</p>
            )}

            <button type="submit" disabled={isPending}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 active:bg-teal-700">
              {isPending && <Loader2 size={14} className="animate-spin" />}
              {isPending ? 'Guardando…' : formMode.mode === 'edit' ? 'Guardar cambios' : 'Agregar'}
            </button>
          </div>
        </form>
      )}

      {/* Estado vacío */}
      {items.length === 0 && !formMode && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-200 bg-white py-16 text-slate-300">
          <span className="rounded-full bg-stone-50 p-4"><DollarSign size={36} strokeWidth={1.3} /></span>
          <p className="text-sm text-slate-400 text-center">Sin costos registrados para este período</p>
          {canManage && (
            <button onClick={() => setFormMode({ mode: 'create' })} className="text-sm text-teal-600 font-medium">
              Agregar el primero
            </button>
          )}
        </div>
      )}

      {/* Lista agrupada por tipo */}
      {itemsPorTipo.map(({ tipo, items: grupo }) => {
        const cfg   = TIPO_COSTO_CONFIG[tipo]
        const subtotal = grupo.reduce((s, i) => s + i.monto, 0)
        return (
          <div key={tipo} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            {/* Encabezado grupo */}
            <div className={`flex items-center justify-between px-4 py-2 ${cfg.bg} border-b ${cfg.border}`}>
              <p className={`text-xs font-semibold uppercase tracking-wide ${cfg.color}`}>{cfg.label}</p>
              <span className={`text-xs font-bold ${cfg.color}`}>{formatPeso(subtotal)}</span>
            </div>

            {/* Ítems */}
            {grupo.map(item => {
              const isConf = confirmId === item.id
              return (
                <div key={item.id}>
                  <div className="flex items-center gap-3 border-b border-stone-100 px-4 py-3.5 transition-colors last:border-b-0 hover:bg-stone-50">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{item.concepto}</p>
                      {item.observaciones && (
                        <p className="text-xs text-slate-400 truncate mt-0.5">{item.observaciones}</p>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-slate-700 shrink-0 tabular-nums">
                      {formatPeso(item.monto)}
                    </span>
                    {canManage && (
                      <div className="flex gap-0 shrink-0">
                        <button onClick={() => setFormMode({ mode: 'edit', item })}
                          className="p-2.5 rounded-lg text-slate-300 hover:text-teal-600 hover:bg-teal-50 transition-colors">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => setConfirmId(item.id)}
                          className="p-2.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}
                  </div>

                  {isConf && (
                    <div className="border-t border-red-100 bg-red-50 px-4 py-3 flex items-center gap-3">
                      <p className="flex-1 text-xs text-red-700 font-medium">¿Eliminar "{item.concepto}"?</p>
                      <button onClick={() => remove.mutate(item.id, { onSuccess: () => setConfirmId(null) })}
                        disabled={remove.isPending}
                        className="text-xs font-semibold text-white bg-red-600 px-3 py-1.5 rounded-lg disabled:opacity-60">
                        {remove.isPending ? '…' : 'Sí'}
                      </button>
                      <button onClick={() => setConfirmId(null)}
                        className="text-xs font-medium text-slate-600 bg-white border border-stone-200 px-3 py-1.5 rounded-lg">
                        No
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const IC = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white'
