import { useState } from 'react'
import { ChevronLeft, ChevronRight, LogIn, LogOut, MapPin, Clock, Users } from 'lucide-react'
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
    <div>
      {/* Header fijo */}
      <div className="bg-white border-b border-stone-100 sticky top-0 z-10">
        <div className="px-4 lg:px-8 py-3">
          <h1 className="font-semibold text-slate-800">Control de asistencia</h1>
        </div>

        {/* Navegación de fecha */}
        <div className="flex items-center gap-2 px-4 lg:px-8 pb-3">
          <button
            onClick={() => setFecha(d => addDays(d, -1))}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-stone-100 active:bg-stone-200"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="flex-1 text-center">
            <p className="text-sm font-semibold text-slate-800">
              {isHoy(fecha) ? 'Hoy' : fechaLabel(fecha)}
            </p>
            {!isHoy(fecha) && (
              <p className="text-xs text-slate-400">{fechaLabel(fecha)}</p>
            )}
          </div>
          <button
            onClick={() => setFecha(d => addDays(d, 1))}
            disabled={isHoy(fecha)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-stone-100 active:bg-stone-200 disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
          {!isHoy(fecha) && (
            <button
              onClick={() => setFecha(new Date().toISOString().slice(0, 10))}
              className="text-xs font-medium text-teal-600 px-2 py-1 rounded-lg hover:bg-teal-50"
            >
              Hoy
            </button>
          )}
        </div>
      </div>

      {/* Resumen rápido */}
      {!isLoading && fichadas && (
        <div className="flex gap-3 px-4 lg:px-8 py-3 max-w-4xl">
          <div className="flex-1 bg-white rounded-xl border border-stone-100 px-3 py-2.5 flex items-center gap-2">
            <Users size={16} className="text-teal-500" />
            <div>
              <p className="text-xs text-slate-400">Empleados</p>
              <p className="text-sm font-bold text-slate-800">{cantEmpleados}</p>
            </div>
          </div>
          <div className="flex-1 bg-white rounded-xl border border-stone-100 px-3 py-2.5 flex items-center gap-2">
            <LogIn size={16} className="text-emerald-500" />
            <div>
              <p className="text-xs text-slate-400">Entradas</p>
              <p className="text-sm font-bold text-slate-800">
                {fichadas.filter(f => f.tipo === 'entrada').length}
              </p>
            </div>
          </div>
          <div className="flex-1 bg-white rounded-xl border border-stone-100 px-3 py-2.5 flex items-center gap-2">
            <LogOut size={16} className="text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Salidas</p>
              <p className="text-sm font-bold text-slate-800">
                {fichadas.filter(f => f.tipo === 'salida').length}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Lista */}
      <div className="px-4 lg:px-8 pb-6 space-y-3 max-w-4xl">
        {isLoading && (
          <p className="text-center text-slate-400 text-sm py-12">Cargando…</p>
        )}

        {!isLoading && cantFichadas === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Clock size={36} className="text-slate-200" strokeWidth={1.5} />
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
            <div key={fics[0].empleado} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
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
