import { useState, useMemo } from 'react'
import {
  ChevronLeft, ChevronRight,
  CheckCircle2, XCircle, AlertTriangle, MapPin, Clock,
  LogIn, LogOut, Loader2, CalendarDays,
} from 'lucide-react'
import { useFichadasHistorial }  from '../hooks/useAsistencia'
import { useTurnosHistoricosByEmpleado } from '../../turnos/hooks/useTurnos'
import { analizarDia, type DiaInfo } from '../utils/estadoDia'
import { GEO_METROS } from '../constants'

// ── Helpers ───────────────────────────────────────────────────────────────────

function horaStr(fechaHora: string) {
  return new Date(fechaHora).toLocaleTimeString('es-AR', {
    hour: '2-digit', minute: '2-digit',
  })
}

function diasDelMes(year: number, month: number): string[] {
  const total = new Date(year, month, 0).getDate()
  return Array.from({ length: total }, (_, i) =>
    `${year}-${String(month).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`,
  )
}

function mesLabel(year: number, month: number) {
  return new Date(year, month - 1, 1)
    .toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
}

function hoyStr() {
  return new Date().toISOString().slice(0, 10)
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function AsistenciaEmpleadoTab({ empleadoId }: { empleadoId: string }) {
  const hoy = hoyStr()
  const ahora = new Date()

  const [year,  setYear]  = useState(ahora.getFullYear())
  const [month, setMonth] = useState(ahora.getMonth() + 1)

  const primerDia = `${year}-${String(month).padStart(2, '0')}-01`
  const ultimoDia = (() => {
    const last = new Date(year, month, 0).toISOString().slice(0, 10)
    return last > hoy ? hoy : last  // no proyectar hacia el futuro
  })()

  const { data: fichadas = [], isLoading: loadFich } = useFichadasHistorial(empleadoId, primerDia, ultimoDia)
  const { data: turnos   = [], isLoading: loadAsig } = useTurnosHistoricosByEmpleado(empleadoId)

  const dias = useMemo(() => {
    return diasDelMes(year, month)
      .filter(d => d <= hoy)  // solo días pasados o hoy
      .map(d => analizarDia(d, fichadas, turnos, hoy))
  }, [year, month, fichadas, turnos, hoy])

  // ── Métricas del mes ──────────────────────────────────────────────────────

  const metricas = useMemo(() => {
    const laborables      = dias.filter(d => d.esDiaLaboral)
    const presentes       = laborables.filter(d => d.presente)
    const ausencias       = laborables.filter(d => d.ausente)
    const tardanzas       = laborables.filter(d => d.tarde)
    const salidaAntic     = laborables.filter(d => d.salidaAnticipada)
    const geoAlertas      = laborables.filter(d => d.geoAlerta)
    const incompletos     = laborables.filter(d => d.incompleto)
    const presentismo     = laborables.length > 0
      ? Math.round((presentes.length / laborables.length) * 100)
      : null
    return { laborables, presentes, ausencias, tardanzas, salidaAntic, geoAlertas, incompletos, presentismo }
  }, [dias])

  // ── Navegación de mes ─────────────────────────────────────────────────────

  function prevMes() {
    if (month === 1) { setMonth(12); setYear(y => y - 1) }
    else              setMonth(m => m - 1)
  }
  function nextMes() {
    const nextY = month === 12 ? year + 1 : year
    const nextM = month === 12 ? 1 : month + 1
    const primerNextMes = `${nextY}-${String(nextM).padStart(2, '0')}-01`
    if (primerNextMes > hoy) return  // no avanzar al futuro
    if (month === 12) { setMonth(1); setYear(y => y + 1) }
    else               setMonth(m => m + 1)
  }

  const isCurrentMonth = year === ahora.getFullYear() && month === ahora.getMonth() + 1
  const isLoading      = loadFich || loadAsig

  return (
    <div className="space-y-4">

      {/* ── Selector de mes ── */}
      <div className="flex items-center justify-between bg-white rounded-xl border border-stone-100 px-4 py-2.5">
        <button onClick={prevMes} className="p-1.5 rounded-lg text-slate-400 active:bg-stone-100 transition-colors">
          <ChevronLeft size={18} />
        </button>
        <span className="text-sm font-semibold text-slate-700 capitalize">{mesLabel(year, month)}</span>
        <button
          onClick={nextMes}
          disabled={isCurrentMonth}
          className="p-1.5 rounded-lg text-slate-400 active:bg-stone-100 transition-colors disabled:opacity-30"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {isLoading && (
        <div className="flex justify-center py-10">
          <Loader2 size={22} className="animate-spin text-teal-500" />
        </div>
      )}

      {!isLoading && (
        <>
          {/* ── Métricas ── */}
          <div className="grid grid-cols-2 gap-2.5">
            <MetricaCard
              valor={metricas.presentismo !== null ? `${metricas.presentismo}%` : '—'}
              label="Presentismo"
              sub={`${metricas.presentes.length}/${metricas.laborables.length} días`}
              color={
                metricas.presentismo === null ? 'slate' :
                metricas.presentismo >= 90   ? 'emerald' :
                metricas.presentismo >= 75   ? 'amber'   : 'red'
              }
              icon={<CheckCircle2 size={16} />}
            />
            <MetricaCard
              valor={String(metricas.ausencias.length)}
              label="Ausencias"
              sub={metricas.ausencias.length === 0 ? 'Sin ausencias' : `${metricas.ausencias.length} día${metricas.ausencias.length !== 1 ? 's' : ''}`}
              color={metricas.ausencias.length === 0 ? 'slate' : 'red'}
              icon={<XCircle size={16} />}
            />
            <MetricaCard
              valor={String(metricas.tardanzas.length)}
              label="Llegadas tarde"
              sub="Según horario asignado"
              color={metricas.tardanzas.length === 0 ? 'slate' : 'amber'}
              icon={<Clock size={16} />}
            />
            <MetricaCard
              valor={String(metricas.geoAlertas.length)}
              label="Alertas geo"
              sub={`Radio +${GEO_METROS}m`}
              color={metricas.geoAlertas.length === 0 ? 'slate' : 'amber'}
              icon={<MapPin size={16} />}
            />
          </div>

          {/* ── Sin datos ── */}
          {metricas.laborables.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-10 text-slate-300">
              <CalendarDays size={40} strokeWidth={1} />
              <p className="text-sm text-slate-400 text-center">
                Sin turnos registrados en este período
              </p>
            </div>
          )}

          {/* ── Lista de días ── */}
          {metricas.laborables.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                Detalle del mes
              </p>
              <div className="bg-white rounded-xl border border-stone-100 overflow-hidden divide-y divide-stone-100">
                {dias
                  .filter(d => d.tieneTurno || d.fichadas.length > 0)
                  .reverse()  // más reciente primero
                  .map(d => <DiaRow key={d.fecha} dia={d} hoy={hoy} />)
                }
              </div>
            </div>
          )}

          {/* Días con fichadas sin turno */}
          {dias.some(d => !d.tieneTurno && d.fichadas.length > 0) && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                Fichadas sin turno
              </p>
              <div className="bg-white rounded-xl border border-stone-100 overflow-hidden divide-y divide-stone-100">
                {dias
                  .filter(d => !d.tieneTurno && d.fichadas.length > 0)
                  .reverse()
                  .map(d => <DiaRow key={d.fecha} dia={d} hoy={hoy} />)
                }
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ── Tarjeta de métrica ────────────────────────────────────────────────────────

type ColorTono = 'emerald' | 'amber' | 'red' | 'slate'

const colorMap: Record<ColorTono, { bg: string; text: string; icon: string }> = {
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: 'text-emerald-500' },
  amber:   { bg: 'bg-amber-50',   text: 'text-amber-700',   icon: 'text-amber-500'   },
  red:     { bg: 'bg-red-50',     text: 'text-red-700',     icon: 'text-red-500'     },
  slate:   { bg: 'bg-stone-50',   text: 'text-slate-700',   icon: 'text-slate-400'   },
}

function MetricaCard({
  valor, label, sub, color, icon,
}: {
  valor: string; label: string; sub: string
  color: ColorTono; icon: React.ReactNode
}) {
  const c = colorMap[color]
  return (
    <div className={`${c.bg} rounded-xl px-3 py-3 flex flex-col gap-1`}>
      <div className={`flex items-center gap-1.5 ${c.icon}`}>
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className={`text-2xl font-bold ${c.text} leading-none`}>{valor}</p>
      <p className="text-xs text-slate-400">{sub}</p>
    </div>
  )
}

// ── Fila de día ───────────────────────────────────────────────────────────────

function DiaRow({ dia, hoy }: { dia: DiaInfo; hoy: string }) {
  const esHoy   = dia.fecha === hoy

  // Icono y color principal del estado del día
  const { icon: StateIcon, color: stateColor, bg: stateBg } = (() => {
    if (!dia.esDiaLaboral) return { icon: null, color: 'text-slate-400', bg: 'bg-stone-100' }
    if (dia.ausente)     return { icon: XCircle,       color: 'text-red-500',     bg: 'bg-red-50'     }
    if (dia.geoAlerta)   return { icon: MapPin,         color: 'text-amber-500',   bg: 'bg-amber-50'   }
    if (dia.tarde)       return { icon: AlertTriangle,  color: 'text-amber-500',   bg: 'bg-amber-50'   }
    if (dia.incompleto)  return { icon: AlertTriangle,  color: 'text-amber-500',   bg: 'bg-amber-50'   }
    return               { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50' }
  })()

  // Label del día
  const fechaLabel = new Date(dia.fecha + 'T12:00:00')
    .toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' })
    .replace('.', '')

  const entradas = dia.fichadas.filter(f => f.tipo === 'entrada').sort((a, b) => a.fecha_hora.localeCompare(b.fecha_hora))
  const salidas  = dia.fichadas.filter(f => f.tipo === 'salida').sort((a, b)  => a.fecha_hora.localeCompare(b.fecha_hora))

  // Alertas del día
  const alertas: string[] = []
  if (dia.tarde)            alertas.push(`Tardanza ${horaStr(entradas[0]?.fecha_hora ?? '')}`)
  if (dia.salidaAnticipada) alertas.push(`Salida anticipada ${horaStr(salidas.at(-1)?.fecha_hora ?? '')}`)
  if (dia.incompleto)       alertas.push('Sin fichada de salida')
  if (dia.geoAlerta)        alertas.push(`${dia.geoMaxMetros}m del punto`)

  return (
    <div className="px-4 py-3">
      <div className="flex items-center gap-3">
        {/* Ícono estado */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${stateBg}`}>
          {StateIcon
            ? <StateIcon size={15} className={stateColor} />
            : <CalendarDays size={13} className="text-slate-400" />}
        </div>

        {/* Fecha */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-semibold capitalize ${esHoy ? 'text-teal-600' : 'text-slate-700'}`}>
              {esHoy ? 'Hoy' : fechaLabel}
            </span>
            {dia.ausente && (
              <span className="text-xs text-red-500 font-medium">Ausente</span>
            )}
          </div>

          {/* Horarios entrada / salida */}
          {dia.fichadas.length > 0 && (
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              {entradas[0] && (
                <span className="flex items-center gap-0.5 text-xs text-slate-500">
                  <LogIn size={10} className="text-emerald-500" />
                  {horaStr(entradas[0].fecha_hora)}
                </span>
              )}
              {salidas.at(-1) && (
                <span className="flex items-center gap-0.5 text-xs text-slate-500">
                  <LogOut size={10} className="text-slate-400" />
                  {horaStr(salidas.at(-1)!.fecha_hora)}
                </span>
              )}
            </div>
          )}

          {/* Alertas */}
          {alertas.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {alertas.map(a => (
                <span key={a} className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-full">
                  {a}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Horario esperado del día */}
        {dia.horario && (
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full border shrink-0 bg-teal-50 text-teal-700 border-teal-100">
            {dia.horario.entrada}-{dia.horario.salida}
          </span>
        )}
      </div>
    </div>
  )
}
