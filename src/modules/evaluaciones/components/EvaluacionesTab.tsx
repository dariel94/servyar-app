import { useState } from 'react'
import { Plus, ChevronUp, Trash2, Pencil, Loader2, Star, TrendingUp } from 'lucide-react'
import { useEvaluaciones, useCreateEvaluacion, useUpdateEvaluacion, useDeleteEvaluacion } from '../hooks/useEvaluaciones'
import { useAuth } from '../../../hooks/useAuth'
import type { Evaluacion, EstadoEvaluacion } from '../types'
import { CATEGORIAS } from '../types'
import { formatDateShort } from '../../../utils/format'

// ── Helpers ───────────────────────────────────────────────────────────────────

function calcPromedio(data: Partial<Evaluacion>): number {
  const vals = CATEGORIAS.map(c => Number(data[c.key]) || 0).filter(v => v > 0)
  if (!vals.length) return 0
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10
}

function puntajeColor(p: number): string {
  if (p >= 4.5) return 'text-emerald-600'
  if (p >= 3.5) return 'text-teal-600'
  if (p >= 2.5) return 'text-amber-600'
  return 'text-red-500'
}

function puntajeBg(p: number): string {
  if (p >= 4.5) return 'bg-emerald-50 border-emerald-200'
  if (p >= 3.5) return 'bg-teal-50 border-teal-100'
  if (p >= 2.5) return 'bg-amber-50 border-amber-200'
  return 'bg-red-50 border-red-200'
}

function StarRating({ value, name, defaultValue = 0 }: { value?: number; name?: string; defaultValue?: number }) {
  const [hovered, setHovered] = useState(0)
  const [selected, setSelected] = useState(defaultValue)

  if (!name) {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map(i => (
          <Star
            key={i}
            size={14}
            className={i <= (value ?? 0) ? 'text-amber-400 fill-amber-400' : 'text-stone-200'}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="flex gap-1">
      <input type="hidden" name={name} value={selected} />
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => setSelected(i)}
          className="p-0.5"
        >
          <Star
            size={22}
            className={i <= (hovered || selected)
              ? 'text-amber-400 fill-amber-400'
              : 'text-stone-300'
            }
          />
        </button>
      ))}
      {selected > 0 && (
        <span className="ml-1 text-xs text-slate-400 self-center">{selected}/5</span>
      )}
    </div>
  )
}

// ── Componente principal ──────────────────────────────────────────────────────

interface Props { empleadoId: string }
type FormMode = { mode: 'create' } | { mode: 'edit'; evaluacion: Evaluacion }

export default function EvaluacionesTab({ empleadoId }: Props) {
  const { can } = useAuth()
  const canManage = can('evaluaciones', 'editar')
  const { data: evaluaciones = [], isLoading } = useEvaluaciones(empleadoId)
  const create = useCreateEvaluacion(empleadoId)
  const update = useUpdateEvaluacion(empleadoId)
  const remove = useDeleteEvaluacion(empleadoId)

  const [formMode, setFormMode]   = useState<FormMode | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [expandId, setExpandId]   = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const partial: Partial<Evaluacion> = {
      empleado:       empleadoId,
      fecha:          fd.get('fecha')         as string,
      periodo:        fd.get('periodo')       as string,
      evaluador:      fd.get('evaluador')     as string,
      puntualidad:    Number(fd.get('puntualidad'))    || 0,
      presentacion:   Number(fd.get('presentacion'))   || 0,
      rendimiento:    Number(fd.get('rendimiento'))    || 0,
      actitud:        Number(fd.get('actitud'))        || 0,
      trabajo_equipo: Number(fd.get('trabajo_equipo')) || 0,
      observaciones:  fd.get('observaciones') as string,
      estado:         fd.get('estado')        as EstadoEvaluacion,
    }
    partial.puntaje_total = calcPromedio(partial)

    if (formMode?.mode === 'edit') {
      update.mutate({ id: formMode.evaluacion.id, data: partial }, { onSuccess: () => setFormMode(null) })
    } else {
      create.mutate(partial, { onSuccess: () => setFormMode(null) })
    }
  }

  const isPending = create.isPending || update.isPending
  const formError = create.error || update.error

  const completadas = evaluaciones.filter(e => e.estado === 'completada')
  const promGeneral = completadas.length
    ? Math.round(completadas.reduce((a, e) => a + e.puntaje_total, 0) / completadas.length * 10) / 10
    : null

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  return (
    <div className="space-y-3">

      {/* Resumen promedio histórico */}
      {promGeneral !== null && (
        <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${puntajeBg(promGeneral)}`}>
          <TrendingUp size={18} className={puntajeColor(promGeneral)} />
          <div>
            <p className="text-xs font-semibold text-slate-500">Promedio histórico</p>
            <p className={`text-xl font-bold ${puntajeColor(promGeneral)}`}>
              {promGeneral.toFixed(1)}<span className="text-sm font-normal text-slate-400"> / 5</span>
            </p>
          </div>
          <div className="ml-auto flex gap-0.5">
            <StarRating value={promGeneral} />
          </div>
        </div>
      )}

      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {evaluaciones.length} evaluación{evaluaciones.length !== 1 ? 'es' : ''}
        </p>
        {canManage && !formMode && (
          <button onClick={() => setFormMode({ mode: 'create' })}
            className="flex items-center gap-1.5 text-teal-600 text-sm font-medium">
            <Plus size={16} /> Nueva evaluación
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
            {formMode.mode === 'edit' ? 'Editar evaluación' : 'Nueva evaluación'}
          </p>
          <div className="px-4 py-3 space-y-4">

            <div className="grid grid-cols-2 gap-3">
              <Field label="Fecha *">
                <input name="fecha" type="date" required
                  defaultValue={formMode.mode === 'edit' ? formMode.evaluacion.fecha?.slice(0,10) : ''}
                  className={IC} />
              </Field>
              <Field label="Período *">
                <input name="periodo" type="text" required
                  defaultValue={formMode.mode === 'edit' ? formMode.evaluacion.periodo : ''}
                  placeholder="Mayo 2026…" className={IC} />
              </Field>
            </div>

            <Field label="Evaluador">
              <input name="evaluador" type="text"
                defaultValue={formMode.mode === 'edit' ? formMode.evaluacion.evaluador : ''}
                placeholder="Nombre del evaluador…" className={IC} />
            </Field>

            {/* Categorías */}
            <div className="space-y-3 pt-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Puntuación (1–5 estrellas)</p>
              {CATEGORIAS.map(c => (
                <div key={c.key} className="flex items-center justify-between gap-3">
                  <span className="text-sm text-slate-700 font-medium w-36 shrink-0">{c.label}</span>
                  <StarRating
                    name={c.key}
                    defaultValue={formMode.mode === 'edit' ? formMode.evaluacion[c.key] : 0}
                  />
                </div>
              ))}
            </div>

            <Field label="Observaciones">
              <textarea name="observaciones" rows={3}
                defaultValue={formMode.mode === 'edit' ? formMode.evaluacion.observaciones : ''}
                placeholder="Fortalezas, áreas de mejora, comentarios…"
                className={`${IC} resize-none`} />
            </Field>

            <Field label="Estado">
              <select name="estado"
                defaultValue={formMode.mode === 'edit' ? formMode.evaluacion.estado : 'borrador'}
                className={IC}>
                <option value="borrador">Borrador</option>
                <option value="completada">Completada</option>
              </select>
            </Field>

            {formError && (
              <p className="text-xs text-red-600 font-medium">No se pudo guardar. Verificá los datos.</p>
            )}

            <button type="submit" disabled={isPending}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 active:bg-teal-700">
              {isPending && <Loader2 size={14} className="animate-spin" />}
              {isPending ? 'Guardando…' : formMode.mode === 'edit' ? 'Guardar cambios' : 'Crear evaluación'}
            </button>
          </div>
        </form>
      )}

      {/* Estado vacío */}
      {evaluaciones.length === 0 && !formMode && (
        <div className="flex flex-col items-center gap-3 py-10 text-slate-300">
          <Star size={40} strokeWidth={1} />
          <p className="text-sm text-slate-400 text-center">Sin evaluaciones registradas</p>
          {canManage && (
            <button onClick={() => setFormMode({ mode: 'create' })} className="text-sm text-teal-600 font-medium">
              Crear la primera
            </button>
          )}
        </div>
      )}

      {/* Lista */}
      {evaluaciones.map(ev => {
        const isExpanded = expandId === ev.id
        const isConf     = confirmId === ev.id
        const isDraft    = ev.estado === 'borrador'

        return (
          <div key={ev.id} className={`bg-white rounded-xl border overflow-hidden ${isDraft ? 'border-dashed border-stone-200' : 'border-stone-100'}`}>
            <button
              type="button"
              onClick={() => setExpandId(isExpanded ? null : ev.id)}
              className="w-full px-4 py-3 flex items-center gap-3 text-left"
            >
              {/* Puntaje badge */}
              <div className={`w-14 h-14 rounded-xl border flex flex-col items-center justify-center shrink-0 ${puntajeBg(ev.puntaje_total)}`}>
                <span className={`text-lg font-bold leading-none ${puntajeColor(ev.puntaje_total)}`}>
                  {ev.puntaje_total > 0 ? ev.puntaje_total.toFixed(1) : '—'}
                </span>
                <span className="text-[9px] text-slate-400 font-medium mt-0.5">/ 5</span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-slate-800 truncate">{ev.periodo}</p>
                  {isDraft && (
                    <span className="text-xs px-1.5 py-0.5 rounded-full bg-stone-100 text-slate-500 border border-stone-200 font-medium">
                      Borrador
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatDateShort(ev.fecha)}
                  {ev.evaluador && ` · ${ev.evaluador}`}
                </p>
                {!isExpanded && ev.puntaje_total > 0 && (
                  <div className="mt-1">
                    <StarRating value={ev.puntaje_total} />
                  </div>
                )}
              </div>

              {/* Acciones */}
              {canManage && (
                <div className="flex gap-0.5 shrink-0" onClick={e => e.stopPropagation()}>
                  <button onClick={() => setFormMode({ mode: 'edit', evaluacion: ev })}
                    className="p-2.5 rounded-lg text-slate-300 hover:text-teal-600 hover:bg-teal-50 transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => setConfirmId(ev.id)}
                    className="p-2.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </button>

            {/* Detalle expandido */}
            {isExpanded && (
              <div className="border-t border-stone-100 px-4 py-3 space-y-2.5 bg-stone-50/50">
                {CATEGORIAS.map(c => (
                  <div key={c.key} className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">{c.label}</span>
                    <div className="flex items-center gap-2">
                      <StarRating value={ev[c.key]} />
                      <span className="text-xs text-slate-400 w-4 text-right">{ev[c.key] || '—'}</span>
                    </div>
                  </div>
                ))}
                {ev.observaciones && (
                  <div className="pt-2 border-t border-stone-100">
                    <p className="text-xs text-slate-400 uppercase font-semibold tracking-wide mb-1">Observaciones</p>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap">{ev.observaciones}</p>
                  </div>
                )}
              </div>
            )}

            {/* Confirmar eliminación */}
            {isConf && (
              <div className="border-t border-red-100 bg-red-50 px-4 py-3 flex items-center gap-3">
                <p className="flex-1 text-xs text-red-700 font-medium">¿Eliminar esta evaluación?</p>
                <button onClick={() => remove.mutate(ev.id, { onSuccess: () => setConfirmId(null) })}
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const IC = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white'
