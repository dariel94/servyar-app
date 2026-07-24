import { useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, Clock, LogIn, LogOut, MapPin, Users } from 'lucide-react'
import { useAsistencias } from '../hooks/useAsistencia'
import type { Asistencia } from '../types'
import MiniMap from '../../../components/MiniMap'

function isoToDisplay(fechaIso: string) {
  return new Date(fechaIso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
}

function fechaLabel(iso: string) {
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

function addDays(iso: string, n: number) {
  const d = new Date(iso + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

function isHoy(iso: string) {
  return iso === new Date().toISOString().slice(0, 10)
}

export default function AsistenciaListPage() {
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10))

  const { data: fichadas, isLoading } = useAsistencias({ fecha })

  // Agrupar por empleado
  const porEmpleado = (fichadas ?? []).reduce<Record<string, Asistencia[]>>((acc, f) => {
    const key = f.expand?.empleado?.id ?? f.empleado
    if (!acc[key]) acc[key] = []
    acc[key].push(f)
    return acc
  }, {})

  const cantEmpleados = Object.keys(porEmpleado).length
  const cantFichadas  = fichadas?.length ?? 0

  return (
    <div className="space-y-5">
      {/* Selector de fecha */}
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">Registro diario</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-800">Fichadas del día</h2>
          <p className="mt-1 text-xs text-slate-400">
            Entradas, salidas y ubicación registrada por cada empleado.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 p-1.5 sm:min-w-72">
          <button
            onClick={() => setFecha(d => addDays(d, -1))}
            aria-label="Día anterior"
            className="rounded-lg bg-white p-2 text-slate-500 shadow-sm transition-colors hover:text-teal-700 active:bg-stone-100"
          >
            <ChevronLeft size={19} />
          </button>
          <div className="flex-1 text-center">
            <p className="text-sm font-semibold capitalize text-slate-700">
              {isHoy(fecha) ? 'Hoy' : fechaLabel(fecha)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">{fechaLabel(fecha)}</p>
          </div>
          <button
            onClick={() => setFecha(d => addDays(d, 1))}
            disabled={isHoy(fecha)}
            aria-label="Día siguiente"
            className="rounded-lg bg-white p-2 text-slate-500 shadow-sm transition-colors hover:text-teal-700 active:bg-stone-100 disabled:opacity-30"
          >
            <ChevronRight size={19} />
          </button>
          {!isHoy(fecha) && (
            <button
              onClick={() => setFecha(new Date().toISOString().slice(0, 10))}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-teal-600 hover:bg-teal-50"
            >
              Hoy
            </button>
          )}
        </div>
      </div>

      {/* Resumen rápido */}
      {!isLoading && fichadas && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <DailySummary icon={<Users size={17} />} label="Empleados" value={cantEmpleados} />
          <DailySummary
            icon={<LogIn size={17} />}
            label="Entradas"
            value={fichadas.filter(f => f.tipo === 'entrada').length}
          />
          <DailySummary
            icon={<LogOut size={17} />}
            label="Salidas"
            value={fichadas.filter(f => f.tipo === 'salida').length}
          />
        </div>
      )}

      {/* Lista */}
      <div className="space-y-3">
        {isLoading && (
          <p className="text-center text-slate-400 text-sm py-12">Cargando…</p>
        )}

        {!isLoading && cantFichadas === 0 && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-200 bg-white py-16 text-center">
            <span className="rounded-full bg-stone-50 p-4">
              <CalendarDays size={34} className="text-slate-300" strokeWidth={1.3} />
            </span>
            <div>
              <p className="text-sm font-medium text-slate-500">Sin fichadas registradas</p>
              <p className="text-xs text-slate-400 mt-0.5">para {isHoy(fecha) ? 'hoy' : fechaLabel(fecha)}</p>
            </div>
          </div>
        )}

        {!isLoading && Object.entries(porEmpleado).map(([, fics]) => {
          const emp = fics[0].expand?.empleado
          const nombre = emp ? `${emp.apellido}, ${emp.nombre}` : fics[0].empleado

          return (
            <div key={fics[0].empleado} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
              {/* Nombre del empleado */}
              <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-100">
                <p className="text-xs font-semibold text-slate-600">{nombre}</p>
                {emp?.puesto && (
                  <p className="text-xs text-slate-400 mt-0.5">{emp.puesto}</p>
                )}
              </div>

              {/* Sus fichadas */}
              <div className="divide-y divide-stone-100">
                {fics.map(f => (
                  <FichadaRow key={f.id} fichada={f} />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function DailySummary({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number
}) {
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

function FichadaRow({ fichada }: { fichada: Asistencia }) {
  const isEntrada = fichada.tipo === 'entrada'
  const svc       = fichada.expand?.servicio
  const loc       = svc?.expand?.localizacion
  const direccion = loc?.direccion ?? svc?.nombre_localizacion ?? null

  return (
    <div className="px-4 py-3 space-y-2">

      {/* Fila 1: icono tipo + hora */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
            isEntrada ? 'bg-emerald-50' : 'bg-slate-100'
          }`}>
            {isEntrada
              ? <LogIn  size={13} className="text-emerald-600" />
              : <LogOut size={13} className="text-slate-500"  />}
          </div>
          <span className={`text-sm font-semibold ${isEntrada ? 'text-emerald-700' : 'text-slate-600'}`}>
            {isEntrada ? 'Entrada' : 'Salida'}
          </span>
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
          <Clock size={12} />
          {isoToDisplay(fichada.fecha_hora)}
        </div>
      </div>

      {/* Fila 2: servicio + dirección + mapa (en fila) */}
      <div className="flex items-start gap-2 pl-9">
        <div className="flex-1 min-w-0 space-y-0.5">
          {svc ? (
            <p className="text-xs font-semibold text-slate-700">{svc.nombre}</p>
          ) : (
            <p className="text-xs text-slate-400 italic">Sin servicio asignado</p>
          )}
          {direccion && (
            <p className="flex items-start gap-1 text-xs text-slate-400 leading-snug">
              <MapPin size={10} className="shrink-0 mt-0.5" />
              {direccion}
            </p>
          )}
          {!fichada.latitud && !fichada.longitud && (
            <p className="text-xs text-slate-300">Sin ubicación GPS</p>
          )}
        </div>
        {fichada.latitud && fichada.longitud && (
          <MiniMap lat={fichada.latitud} lng={fichada.longitud} size="w-20 h-20" />
        )}
      </div>

    </div>
  )
}
