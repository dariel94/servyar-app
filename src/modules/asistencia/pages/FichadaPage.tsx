import { useState } from 'react'
import { LogIn, LogOut, MapPin, Loader2, AlertCircle, CheckCircle2, Clock, User, ChevronDown } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import { useEmpleadoByUsuario } from '../../personal/hooks/useEmpleados'
import { useUltimaFichada, useCreateFichada, useFichadasPropias } from '../hooks/useAsistencia'
import { useAsignacionesFichaje } from '../../asignaciones/hooks/useAsignaciones'
import { distanciaMetros, formatDistancia } from '../../../utils/geo'
import { formatDate } from '../../../utils/format'
import type { TipoFichada } from '../types'
import type { Empleado } from '../../personal/types'
import type { AsignacionServicioExpand } from '../../asignaciones/types'

type Tab = 'asistencia' | 'mis-datos'

function todayStr() {
  return new Date().toLocaleDateString('es-AR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
}

function horaStr(fecha: string) {
  return new Date(fecha).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
}

function fechaHoy() {
  return new Date().toISOString().slice(0, 10)
}

/** Devuelve true si el servicio está activo y hoy cae dentro de su rango de fechas */
function esServicioVigente(s: AsignacionServicioExpand): boolean {
  const hoy        = new Date().toISOString().slice(0, 10)          // "YYYY-MM-DD"
  const fechaInicio = s.fecha_inicio?.slice(0, 10) ?? ''             // normalizar PB timestamp
  const fechaFin   = s.fecha_fin?.slice(0, 10) ?? ''
  if (s.estado !== 'activo') return false
  if (fechaInicio && hoy < fechaInicio) return false
  if (!s.presente_fin_anio && fechaFin && hoy > fechaFin) return false
  return true
}

export default function FichadaPage() {
  const { user } = useAuth()
  const [tab, setTab]               = useState<Tab>('asistencia')
  const [gpsError, setGpsError]     = useState<string | null>(null)
  const [fichando, setFichando]     = useState(false)
  const [fichadoOk, setFichadoOk]   = useState<{ tipo: TipoFichada; distancia?: number } | null>(null)
  const [servicioId, setServicioId] = useState<string>('')

  const { data: empleado, isLoading: loadingEmpleado } = useEmpleadoByUsuario(user?.id ?? '')
  const { data: ultima,   isLoading: loadingUltima }   = useUltimaFichada(empleado?.id ?? '')
  const { data: fichadasHoy }                          = useFichadasPropias(empleado?.id ?? '', fechaHoy())
  const { data: asignaciones = [], isLoading: loadingAsig } = useAsignacionesFichaje(empleado?.id ?? '')
  const crear = useCreateFichada()

  // Solo servicios vigentes hoy (activo + dentro de fecha_inicio / fecha_fin)
  const asignacionesVigentes = asignaciones.filter(a =>
    a.expand?.servicio ? esServicioVigente(a.expand.servicio) : true,
  )

  // Auto-seleccionar si hay una sola asignación vigente
  const servicioSeleccionado =
    servicioId
      ? asignacionesVigentes.find(a => a.servicio === servicioId)
      : asignacionesVigentes.length === 1 ? asignacionesVigentes[0] : undefined

  const proximoTipo: TipoFichada =
    ultima?.tipo === 'entrada' ? 'salida' : 'entrada'

  async function handleFichar() {
    if (!empleado) return
    setGpsError(null)
    setFichando(true)
    setFichadoOk(null)

    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10_000,
        }),
      )

      const lat = pos.coords.latitude
      const lng = pos.coords.longitude

      // Calcular distancia al servicio seleccionado (si tiene localizacion con lat/lng)
      let distancia: number | undefined
      const loc = servicioSeleccionado?.expand?.servicio?.expand?.localizacion
      if (loc?.lat && loc?.lng) {
        const sLat = parseFloat(loc.lat)
        const sLng = parseFloat(loc.lng)
        if (!isNaN(sLat) && !isNaN(sLng)) {
          distancia = distanciaMetros(lat, lng, sLat, sLng)
        }
      }

      await crear.mutateAsync({
        empleado:         empleado.id,
        tipo:             proximoTipo,
        latitud:          lat,
        longitud:         lng,
        servicio:         servicioSeleccionado?.servicio,
        distancia_metros: distancia,
      })
      setFichadoOk({ tipo: proximoTipo, distancia })
    } catch (err: unknown) {
      if (err instanceof GeolocationPositionError) {
        setGpsError(
          err.code === 1
            ? 'Permiso de ubicación denegado. Habilitalo en la configuración del navegador.'
            : err.code === 2
            ? 'No se pudo obtener la ubicación. Verificá tu señal GPS.'
            : 'Tiempo de espera agotado para obtener ubicación.',
        )
      } else {
        setGpsError('No se pudo registrar la fichada. Intentá de nuevo.')
      }
    } finally {
      setFichando(false)
    }
  }

  if (loadingEmpleado) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={24} className="animate-spin text-teal-500" />
      </div>
    )
  }

  if (!empleado) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 px-6 text-center">
        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center">
          <AlertCircle size={28} className="text-amber-400" strokeWidth={1.5} />
        </div>
        <div>
          <p className="font-semibold text-slate-800">Tu cuenta no está vinculada a un empleado</p>
          <p className="text-sm text-slate-400 mt-1">
            Pedile a un administrador que vincule tu cuenta con tu legajo.
          </p>
        </div>
      </div>
    )
  }

  const isEntrada   = proximoTipo === 'entrada'
  // Puede fichar si: no tiene ninguna asignación (fichada libre sin servicio)
  // O si ya seleccionó (o se auto-seleccionó) un servicio vigente.
  // Si tiene asignaciones pero ninguna vigente hoy → bloqueado.
  const puedefichar =
    !loadingAsig && (
      asignaciones.length === 0       // sin asignaciones: fichada libre
      || !!servicioSeleccionado       // tiene vigentes y eligió uno
    )

  return (
    <div>
      {/* Tabs */}
      <div className="flex bg-white border-b border-stone-200">
        {([
          ['asistencia', 'Asistencia', LogIn],
          ['mis-datos',  'Mis datos',  User],
        ] as [Tab, string, React.FC<{ size?: number; strokeWidth?: number }>][]).map(([t, label, Icon]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors ${
              tab === t ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-500'
            }`}>
            <Icon size={14} strokeWidth={1.75} />
            {label}
          </button>
        ))}
      </div>

      {tab === 'mis-datos' ? (
        <MisDatos empleado={empleado} />
      ) : (
        <div className="px-4 py-6 max-w-md mx-auto space-y-5">

          {/* Saludo + fecha */}
          <div>
            <p className="text-xs text-slate-400 capitalize">{todayStr()}</p>
            <h1 className="text-xl font-bold text-slate-800 mt-0.5">
              Hola, {empleado.nombre} 👋
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">{empleado.puesto || 'Operario'}</p>
          </div>

          {/* Estado actual */}
          <div className={`rounded-2xl px-4 py-4 flex items-center gap-3 ${
            ultima?.tipo === 'entrada'
              ? 'bg-emerald-50 border border-emerald-200'
              : 'bg-slate-50 border border-slate-200'
          }`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              ultima?.tipo === 'entrada' ? 'bg-emerald-100' : 'bg-slate-200'
            }`}>
              {ultima?.tipo === 'entrada'
                ? <LogIn size={20} className="text-emerald-600" />
                : <LogOut size={20} className="text-slate-500" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">
                {loadingUltima ? 'Verificando estado…' :
                  ultima?.tipo === 'entrada' ? 'En servicio' : 'Fuera de servicio'}
              </p>
              {ultima && (
                <p className="text-xs text-slate-500 mt-0.5">
                  Última fichada: {ultima.tipo === 'entrada' ? 'Entrada' : 'Salida'} a las {horaStr(ultima.fecha_hora)}
                  {ultima.expand?.servicio && (
                    <span className="text-slate-400"> · {ultima.expand.servicio.nombre}</span>
                  )}
                </p>
              )}
            </div>
          </div>

          {/* Selector de servicio (si tiene más de uno vigente) */}
          {!loadingAsig && asignacionesVigentes.length > 1 && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                ¿En cuál servicio estás?
              </p>
              <div className="relative">
                <select
                  value={servicioId}
                  onChange={e => setServicioId(e.target.value)}
                  className="w-full border border-stone-300 rounded-xl px-3 py-3 text-sm bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800"
                >
                  <option value="">Seleccionar servicio…</option>
                  {asignacionesVigentes.map(a => (
                    <option key={a.id} value={a.servicio}>
                      {a.expand?.servicio?.nombre ?? a.servicio}
                      {a.expand?.servicio?.nombre_localizacion ? ` — ${a.expand.servicio.nombre_localizacion}` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          )}

          {/* Info del servicio seleccionado */}
          {servicioSeleccionado?.expand?.servicio && (
            <div className="bg-slate-50 rounded-xl px-4 py-3 border border-slate-200">
              <p className="text-xs font-semibold text-slate-600">
                {servicioSeleccionado.expand.servicio.nombre}
              </p>
              {servicioSeleccionado.expand.servicio.nombre_cliente && (
                <p className="text-xs text-slate-400 mt-0.5">
                  {servicioSeleccionado.expand.servicio.nombre_cliente}
                </p>
              )}
              {servicioSeleccionado.expand.servicio.nombre_localizacion && (
                <p className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                  <MapPin size={11} />
                  {servicioSeleccionado.expand.servicio.nombre_localizacion}
                </p>
              )}
            </div>
          )}

          {/* Sin asignaciones en absoluto */}
          {!loadingAsig && asignaciones.length === 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex gap-3">
              <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700">
                No tenés servicios asignados actualmente. Contactá a tu supervisor.
              </p>
            </div>
          )}

          {/* Tiene asignaciones pero ninguna vigente hoy */}
          {!loadingAsig && asignaciones.length > 0 && asignacionesVigentes.length === 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex gap-3">
              <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700">
                Ninguno de tus servicios está activo para hoy. Si creés que es un error, contactá a tu supervisor.
              </p>
            </div>
          )}

          {/* Botón principal */}
          {fichadoOk ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center">
                <CheckCircle2 size={36} className="text-teal-500" strokeWidth={1.5} />
              </div>
              <div className="text-center">
                <p className="font-semibold text-slate-800">
                  {fichadoOk.tipo === 'entrada' ? 'Entrada registrada' : 'Salida registrada'}
                </p>
                <p className="text-sm text-slate-400 mt-0.5">
                  {new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                </p>
                {fichadoOk.distancia !== undefined && (
                  <p className="flex items-center justify-center gap-1 text-xs text-slate-400 mt-1">
                    <MapPin size={11} />
                    {formatDistancia(fichadoOk.distancia)} del punto de servicio
                  </p>
                )}
              </div>
              <button onClick={() => setFichadoOk(null)} className="text-sm text-teal-600 font-medium mt-1">
                Fichar de nuevo
              </button>
            </div>
          ) : (
            <button
              onClick={handleFichar}
              disabled={fichando || loadingUltima || !puedefichar}
              className={`w-full flex items-center justify-center gap-3 rounded-2xl py-5 font-bold text-base transition-colors disabled:opacity-60 ${
                isEntrada
                  ? 'bg-teal-600 text-white active:bg-teal-700'
                  : 'bg-slate-800 text-white active:bg-slate-900'
              }`}
            >
              {fichando ? (
                <><Loader2 size={22} className="animate-spin" /> Obteniendo ubicación…</>
              ) : (
                <>
                  {isEntrada ? <LogIn size={22} /> : <LogOut size={22} />}
                  {isEntrada ? 'Fichar Entrada' : 'Fichar Salida'}
                  <MapPin size={16} className="ml-1 opacity-70" />
                </>
              )}
            </button>
          )}

          {/* Error GPS */}
          {gpsError && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex gap-3">
              <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
              <p className="text-sm text-red-600">{gpsError}</p>
            </div>
          )}

          {/* Historial del día */}
          {fichadasHoy && fichadasHoy.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                Fichadas de hoy
              </p>
              <div className="bg-white rounded-xl border border-stone-100 divide-y divide-stone-100 overflow-hidden">
                {fichadasHoy.map(f => (
                  <div key={f.id} className="flex items-center gap-3 px-4 py-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      f.tipo === 'entrada' ? 'bg-emerald-50' : 'bg-slate-100'
                    }`}>
                      {f.tipo === 'entrada'
                        ? <LogIn size={15} className="text-emerald-600" />
                        : <LogOut size={15} className="text-slate-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${f.tipo === 'entrada' ? 'text-emerald-700' : 'text-slate-700'}`}>
                        {f.tipo === 'entrada' ? 'Entrada' : 'Salida'}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {f.latitud && f.longitud && (
                          <a href={`https://maps.google.com/?q=${f.latitud},${f.longitud}`}
                            target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-slate-400 hover:text-teal-600">
                            <MapPin size={11} /> Ver en mapa
                          </a>
                        )}
                        {f.distancia_metros > 0 && (
                          <span className="text-xs text-slate-400">
                            {formatDistancia(f.distancia_metros)} del servicio
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
                      <Clock size={12} />
                      {horaStr(f.fecha_hora)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Tab "Mis datos" ──────────────────────────────────────────────────────────
function MisDatos({ empleado }: { empleado: Empleado }) {
  const jornadaLabel: Record<string, string> = {
    completa: 'Completa', media_jornada: 'Media jornada', part_time: 'Part-time',
  }

  return (
    <div className="px-4 py-4 space-y-4">
      {[
        { title: 'Identificación', rows: [
          ['Legajo N°', empleado.legajo_num],
          ['DNI',       empleado.dni],
          ['CUIL',      empleado.cuil],
        ]},
        { title: 'Contacto', rows: [
          ['Teléfono', empleado.telefono],
          ['Email',    empleado.email],
        ]},
        { title: 'Situación laboral', rows: [
          ['Puesto',      empleado.puesto],
          ['Categoría',   empleado.categoria],
          ['Jornada',     jornadaLabel[empleado.jornada] ?? empleado.jornada],
          ['Obra social', empleado.obra_social],
          ['Ingreso',     formatDate(empleado.fecha_ingreso)],
        ]},
      ].map(({ title, rows }) => (
        <div key={title}>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">{title}</p>
          <dl className="bg-white rounded-xl border border-stone-100 divide-y divide-stone-100 overflow-hidden">
            {(rows as [string, string][]).map(([label, value]) => (
              <div key={label} className="px-3 py-2.5">
                <dt className="text-xs text-slate-400 mb-0.5">{label}</dt>
                <dd className="text-sm text-slate-800 font-medium leading-snug">{value || '—'}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      <p className="text-xs text-slate-300 text-center pb-2">
        Para actualizar tus datos, contactá a un administrador.
      </p>
    </div>
  )
}
