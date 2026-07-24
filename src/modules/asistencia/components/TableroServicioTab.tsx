import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronLeft, ChevronRight, CalendarDays, Loader2, Plus, Trash2,
  Printer, Users, Clock3, ArrowLeftRight,
} from 'lucide-react'
import { useTableroServicio } from '../hooks/useTablero'
import { useFeriados, useCreateFeriado, useDeleteFeriado } from '../../feriados/hooks/useFeriados'
import { mesEtiquetaDe, periodoLabel, periodoAdyacente } from '../utils/periodo'
import { tonoDia, codigoDia, type TonoDia } from '../utils/estadoDia'
import { formatDateShort } from '../../../utils/format'
import { useAuth } from '../../../hooks/useAuth'

interface Props { servicioId: string }

const TONO_STYLE: Record<TonoDia, string> = {
  ok:      'bg-emerald-100 text-emerald-800 ring-1 ring-inset ring-emerald-200/60',
  alerta:  'bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-200/70',
  ausente: 'bg-red-100 text-red-700 font-semibold ring-1 ring-inset ring-red-200/70',
  neutro:  'bg-stone-50 text-slate-300',
}

function diaHeaderInfo(fecha: string) {
  const d = new Date(`${fecha}T12:00:00`)
  return {
    numero:      d.getDate(),
    inicial:     d.toLocaleDateString('es-AR', { weekday: 'short' }).slice(0, 1).toUpperCase(),
    esFinde:     d.getDay() === 0 || d.getDay() === 6,
    esInicioMes: d.getDate() === 1,
  }
}

export default function TableroServicioTab({ servicioId }: Props) {
  const { can } = useAuth()
  const puedeGestionarFeriados = can('turnos', 'editar')

  const [mesEtiqueta, setMesEtiqueta] = useState(() => mesEtiquetaDe(new Date().toISOString().slice(0, 10)))
  const [showFeriados, setShowFeriados] = useState(false)

  const { filas, dias, isLoading, rangoPeriodo } = useTableroServicio(servicioId, mesEtiqueta)
  const { data: feriados = [] } = useFeriados(servicioId)
  const crearFeriado    = useCreateFeriado(servicioId)
  const eliminarFeriado = useDeleteFeriado(servicioId)

  const feriadosDelPeriodo = feriados.filter(f => {
    const fecha = f.fecha?.slice(0, 10)
    return fecha >= rangoPeriodo.desde && fecha <= rangoPeriodo.hasta
  })
  const horasTotales = filas.reduce((total, fila) => total + fila.horasTotal, 0)
  const traslados = filas.filter(fila => fila.vieneDe || fila.pasoA).length

  function handleAddFeriado(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const fecha = fd.get('fecha') as string
    const descripcion = fd.get('descripcion') as string
    if (!fecha) return
    crearFeriado.mutate(
      { servicio: servicioId, fecha, descripcion: descripcion || undefined },
      { onSuccess: () => (e.target as HTMLFormElement).reset() },
    )
  }

  return (
    <div className="space-y-5">
      {/* Selector de período */}
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">Presentismo</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-800">Tablero del servicio</h2>
          <p className="mt-1 text-xs text-slate-400">Asistencia y cumplimiento según los turnos asignados.</p>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 p-1.5 sm:min-w-72">
        <button onClick={() => setMesEtiqueta(m => periodoAdyacente(m, -1))}
          aria-label="Período anterior"
          className="rounded-lg bg-white p-2 text-slate-500 shadow-sm transition-colors hover:text-teal-700 active:bg-stone-100">
          <ChevronLeft size={19} />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <span className="block truncate text-sm font-semibold capitalize text-slate-700">{periodoLabel(mesEtiqueta)}</span>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {formatDateShort(rangoPeriodo.desde)} <span className="mx-1">→</span> {formatDateShort(rangoPeriodo.hasta)}
          </p>
        </div>
        <button onClick={() => setMesEtiqueta(m => periodoAdyacente(m, 1))}
          aria-label="Período siguiente"
          className="rounded-lg bg-white p-2 text-slate-500 shadow-sm transition-colors hover:text-teal-700 active:bg-stone-100">
          <ChevronRight size={19} />
        </button>
        </div>
      </div>

      {/* Resumen y acciones */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard icon={<Users size={17} />} label="Operarios" value={`${filas.length}`} />
        <SummaryCard icon={<Clock3 size={17} />} label="Horas registradas" value={`${horasTotales.toLocaleString('es-AR')} h`} />
        <SummaryCard icon={<CalendarDays size={17} />} label="Feriados" value={`${feriadosDelPeriodo.length}`} />
        <SummaryCard icon={<ArrowLeftRight size={17} />} label="Con traslados" value={`${traslados}`} />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <button
          onClick={() => setShowFeriados(v => !v)}
          aria-expanded={showFeriados}
          className={`flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors ${
            showFeriados
              ? 'border-teal-200 bg-teal-50 text-teal-700'
              : 'border-stone-200 bg-white text-slate-600 hover:border-stone-300'
          }`}
        >
          <CalendarDays size={15} />
          Feriados{feriadosDelPeriodo.length > 0 ? ` (${feriadosDelPeriodo.length})` : ''}
        </button>
        <Link
          to={`/servicios/${servicioId}/planilla?periodo=${mesEtiqueta}`}
          className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 active:bg-teal-800"
        >
          <Printer size={15} /> Planilla imprimible
        </Link>
      </div>

      {/* Panel de feriados */}
      {showFeriados && (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <p className="border-b border-stone-100 bg-stone-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Feriados de este servicio
          </p>
          {feriadosDelPeriodo.length === 0 && (
            <p className="px-4 py-3 text-xs text-slate-400">Sin feriados cargados en este período.</p>
          )}
          {feriadosDelPeriodo.map(f => (
            <div key={f.id} className="flex items-center gap-3 px-4 py-2 border-b border-stone-100 last:border-0">
              <span className="text-xs font-medium text-slate-700 w-20 shrink-0">{formatDateShort(f.fecha)}</span>
              <span className="flex-1 text-xs text-slate-500 truncate">{f.descripcion || '—'}</span>
              {puedeGestionarFeriados && (
                <button
                  onClick={() => eliminarFeriado.mutate(f.id)}
                  className="p-1.5 text-slate-300 hover:text-red-500 transition-colors shrink-0"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
          {puedeGestionarFeriados && (
            <form onSubmit={handleAddFeriado} className="flex flex-col gap-2 bg-stone-50 px-4 py-3 sm:flex-row sm:items-center">
              <input name="fecha" type="date" required min={rangoPeriodo.desde} max={rangoPeriodo.hasta}
                className="border border-stone-200 rounded-lg px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-teal-500" />
              <input name="descripcion" type="text" placeholder="Descripción (opcional)"
                className="flex-1 border border-stone-200 rounded-lg px-2.5 py-1.5 text-xs bg-white placeholder:text-slate-300 focus:outline-none focus:ring-1 focus:ring-teal-500" />
              <button type="submit" disabled={crearFeriado.isPending}
                className="flex items-center gap-1 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg px-2.5 py-1.5 disabled:opacity-60 shrink-0">
                <Plus size={13} /> Agregar
              </button>
            </form>
          )}
        </div>
      )}

      {/* Leyenda */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-stone-100 bg-white px-4 py-3 text-xs text-slate-500">
        <span className="font-semibold text-slate-600">Referencias</span>
        <LegendItem tono="ok" label="Presente" />
        <LegendItem tono="alerta" label="Tarde / incompleto / geo" />
        <LegendItem tono="ausente" label="Ausente" />
        <LegendItem tono="neutro" label="No laboral / feriado" />
      </div>

      {isLoading && (
        <div className="flex justify-center py-16">
          <Loader2 size={22} className="animate-spin text-teal-500" />
        </div>
      )}

      {!isLoading && filas.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-200 bg-white py-16 text-slate-300">
          <div className="rounded-full bg-stone-50 p-4"><Users size={36} strokeWidth={1.3} /></div>
          <p className="text-sm text-slate-400 text-center">
            Sin operarios con turno en este servicio durante el período
          </p>
        </div>
      )}

      {/* Grilla */}
      {!isLoading && filas.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-stone-100 bg-white px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-700">Detalle diario</p>
              <p className="mt-0.5 text-[11px] text-slate-400">Deslizá horizontalmente para recorrer todos los días.</p>
            </div>
            <span className="hidden rounded-lg bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-slate-500 sm:inline">
              {dias.length} días
            </span>
          </div>
          <div className="max-w-full overflow-x-auto">
          <table className="min-w-max border-separate border-spacing-0 text-xs">
            <thead className="sticky top-0 z-20">
              <tr>
                <th className="sticky left-0 z-30 min-w-16 border-b border-r border-stone-200 bg-stone-50 px-3 py-3 text-left font-semibold text-slate-500">Legajo</th>
                <th className="sticky left-16 z-30 min-w-48 border-b border-r border-stone-200 bg-stone-50 px-3 py-3 text-left font-semibold text-slate-500">Operario</th>
                {dias.map(d => {
                  const info = diaHeaderInfo(d)
                  return (
                    <th key={d}
                      className={`min-w-9 border-b border-stone-200 px-1 py-2 text-center font-medium ${
                        info.esInicioMes ? 'border-l-2 border-l-slate-300' : ''
                      } ${info.esFinde ? 'bg-stone-50 text-slate-400' : 'text-slate-500'}`}
                    >
                      <div className="text-xs">{info.numero}</div>
                      <div className="mt-0.5 text-[9px] font-normal opacity-70">{info.inicial}</div>
                    </th>
                  )
                })}
                <th className="min-w-36 border-b border-l-2 border-stone-200 border-l-slate-300 bg-stone-50 px-3 py-3 text-left font-semibold text-slate-500">Paso a</th>
                <th className="min-w-36 border-b border-stone-200 bg-stone-50 px-3 py-3 text-left font-semibold text-slate-500">Viene de</th>
                <th className="min-w-20 border-b border-stone-200 bg-stone-50 px-3 py-3 text-right font-semibold text-slate-500">Horas</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((fila, index) => (
                <tr key={fila.empleado.id} className="group">
                  <td className={`sticky left-0 z-10 whitespace-nowrap border-b border-r border-stone-100 px-3 py-3 text-slate-500 group-hover:bg-teal-50/50 ${index % 2 ? 'bg-stone-50/60' : 'bg-white'}`}>
                    {fila.empleado.legajo_num || '—'}
                  </td>
                  <td className={`sticky left-16 z-10 whitespace-nowrap border-b border-r border-stone-100 px-3 py-3 font-medium text-slate-700 group-hover:bg-teal-50/50 ${index % 2 ? 'bg-stone-50/60' : 'bg-white'}`}>
                    {fila.empleado.apellido}, {fila.empleado.nombre}
                  </td>
                  {fila.dias.map(dia => {
                    const tono = tonoDia(dia)
                    const codigo = codigoDia(dia)
                    const titulo = [
                      formatDateShort(dia.fecha),
                      dia.horario ? `Esperado ${dia.horario.entrada}-${dia.horario.salida}` : null,
                      dia.tarde ? 'Tardanza' : null,
                      dia.incompleto ? 'Sin fichada de salida' : null,
                      dia.geoAlerta ? `${dia.geoMaxMetros}m del punto` : null,
                      dia.esFeriado ? 'Feriado' : null,
                    ].filter(Boolean).join(' · ')
                    return (
                      <td key={dia.fecha} title={titulo}
                        className="border-b border-stone-100 px-1 py-2 text-center">
                        <span className={`mx-auto flex h-7 w-7 items-center justify-center rounded-lg ${TONO_STYLE[tono]}`}>
                          {codigo}
                        </span>
                      </td>
                    )
                  })}
                  <td className="whitespace-nowrap border-b border-l-2 border-stone-100 border-l-slate-200 px-3 py-3">
                    {fila.pasoA ? (
                      <span className="text-amber-700">{fila.pasoA.servicioNombre} <span className="text-slate-400">({formatDateShort(fila.pasoA.fecha)})</span></span>
                    ) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="whitespace-nowrap border-b border-stone-100 px-3 py-3">
                    {fila.vieneDe ? (
                      <span className="text-teal-700">{fila.vieneDe.servicioNombre} <span className="text-slate-400">({formatDateShort(fila.vieneDe.fecha)})</span></span>
                    ) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="border-b border-stone-100 px-3 py-3 text-right font-semibold text-slate-700">
                    {fila.horasTotal > 0 ? `${fila.horasTotal}h` : <span className="text-slate-300 font-normal">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  )
}

function LegendItem({ tono, label }: { tono: TonoDia; label: string }) {
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap">
      <span className={`h-3 w-3 rounded ${TONO_STYLE[tono].split(' ')[0]}`} />
      {label}
    </span>
  )
}

function SummaryCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-stone-200 bg-white p-3.5 shadow-sm">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-medium text-slate-400">{label}</p>
        <p className="mt-0.5 truncate text-base font-semibold text-slate-700">{value}</p>
      </div>
    </div>
  )
}
