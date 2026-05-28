import { useState } from 'react'
import { Plus, ChevronUp, Trash2, Loader2, ClipboardList } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { pb } from '../../../lib/pocketbase'
import { useAuth } from '../../../hooks/useAuth'
import { formatDate } from '../../../utils/format'
import type { RecordModel } from 'pocketbase'

// ── Types ─────────────────────────────────────────────────────────────────────

type Conformidad = 'conforme' | 'observaciones' | 'no_conforme'

interface Visita extends RecordModel {
  servicio:      string
  fecha:         string
  responsable:   string
  conformidad:   Conformidad
  observaciones: string
}

// ── API ───────────────────────────────────────────────────────────────────────

function getVisitas(servicioId: string) {
  return pb.collection('visitas').getFullList<Visita>({
    filter:     `servicio = "${servicioId}"`,
    sort:       '-fecha',
    requestKey: `visitas-${servicioId}`,
  })
}

// ── Config ────────────────────────────────────────────────────────────────────

const conformidadConfig: Record<Conformidad, { label: string; style: string; dot: string }> = {
  conforme:       { label: 'Conforme',       style: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  observaciones:  { label: 'Con obs.',       style: 'bg-amber-50 text-amber-700 border-amber-200',     dot: 'bg-amber-400'  },
  no_conforme:    { label: 'No conforme',    style: 'bg-red-50 text-red-600 border-red-200',            dot: 'bg-red-500'    },
}

const inputCls = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 bg-white'

// ── Componente ────────────────────────────────────────────────────────────────

export default function VisitasTab({ servicioId }: { servicioId: string }) {
  const { canManage } = useAuth()
  const qc = useQueryClient()
  const { data: visitas = [], isLoading } = useQuery({
    queryKey: ['visitas', servicioId],
    queryFn:  () => getVisitas(servicioId),
    enabled:  !!servicioId,
  })

  const create = useMutation({
    mutationFn: (data: Partial<Visita>) => pb.collection('visitas').create<Visita>(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['visitas', servicioId] }),
  })
  const remove = useMutation({
    mutationFn: (id: string) => pb.collection('visitas').delete(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['visitas', servicioId] }),
  })

  const [showForm, setShowForm]   = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    create.mutate({
      servicio:      servicioId,
      fecha:         fd.get('fecha')         as string,
      responsable:   fd.get('responsable')   as string,
      conformidad:   fd.get('conformidad')   as Conformidad,
      observaciones: fd.get('observaciones') as string,
    }, { onSuccess: () => { setShowForm(false); (e.target as HTMLFormElement).reset() } })
  }

  if (isLoading) return <p className="text-center text-slate-400 py-8 text-sm">Cargando…</p>

  return (
    <div className="space-y-3">

      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {visitas.length} visita{visitas.length !== 1 ? 's' : ''}
        </p>
        {canManage && !showForm && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 text-teal-600 text-sm font-medium">
            <Plus size={16} /> Registrar visita
          </button>
        )}
        {showForm && (
          <button onClick={() => setShowForm(false)}
            className="flex items-center gap-1.5 text-slate-500 text-sm font-medium">
            <ChevronUp size={16} /> Cancelar
          </button>
        )}
      </div>

      {/* Formulario */}
      {showForm && canManage && (
        <form onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Nueva visita
          </p>
          <div className="px-4 py-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Fecha *</label>
                <input name="fecha" type="date" required
                  defaultValue={new Date().toISOString().slice(0, 10)}
                  className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Conformidad</label>
                <select name="conformidad" defaultValue="conforme" className={inputCls}>
                  <option value="conforme">Conforme</option>
                  <option value="observaciones">Con observaciones</option>
                  <option value="no_conforme">No conforme</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Responsable</label>
              <input name="responsable" type="text" placeholder="Nombre del supervisor…"
                className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Observaciones</label>
              <textarea name="observaciones" rows={3}
                placeholder="Detalles de la visita, novedades…"
                className={`${inputCls} resize-none`} />
            </div>
            {create.error && (
              <p className="text-xs text-red-600 font-medium">No se pudo guardar.</p>
            )}
            <button type="submit" disabled={create.isPending}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
              {create.isPending && <Loader2 size={14} className="animate-spin" />}
              {create.isPending ? 'Guardando…' : 'Registrar visita'}
            </button>
          </div>
        </form>
      )}

      {/* Estado vacío */}
      {visitas.length === 0 && !showForm && (
        <div className="flex flex-col items-center gap-3 py-10 text-slate-300">
          <ClipboardList size={40} strokeWidth={1} />
          <p className="text-sm text-slate-400 text-center">Sin visitas registradas</p>
          {canManage && (
            <button onClick={() => setShowForm(true)} className="text-sm text-teal-600 font-medium">
              Registrar la primera visita
            </button>
          )}
        </div>
      )}

      {/* Lista */}
      {visitas.map(v => {
        const conf   = conformidadConfig[v.conformidad] ?? conformidadConfig.conforme
        const isConf = confirmId === v.id
        return (
          <div key={v.id} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
            <div className="px-4 py-3 flex items-start gap-3">
              {/* Dot estado */}
              <div className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 ${conf.dot}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800">{formatDate(v.fecha)}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full border shrink-0 ${conf.style}`}>
                    {conf.label}
                  </span>
                </div>
                {v.responsable && (
                  <p className="text-xs text-slate-400 mt-0.5">{v.responsable}</p>
                )}
                {v.observaciones && (
                  <p className="text-xs text-slate-600 mt-1 whitespace-pre-wrap leading-relaxed">
                    {v.observaciones}
                  </p>
                )}
              </div>
              {canManage && (
                <button onClick={() => setConfirmId(v.id)}
                  className="p-3 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
            {isConf && (
              <div className="border-t border-red-100 bg-red-50 px-4 py-3 flex items-center gap-3">
                <p className="flex-1 text-xs text-red-700 font-medium">¿Eliminar esta visita?</p>
                <button
                  onClick={() => remove.mutate(v.id, { onSuccess: () => setConfirmId(null) })}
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
