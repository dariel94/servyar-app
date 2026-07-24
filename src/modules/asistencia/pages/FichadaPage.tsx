import { useState, useMemo } from 'react'
import {
  LogIn, LogOut, MapPin, Loader2, AlertCircle, CheckCircle2,
  Clock, ChevronDown, ChevronUp, List, Pencil, Trash2, X, Check, CloudOff, Plus,
} from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import { useEmpleadoByUsuario, useEmpleadosACargo } from '../../personal/hooks/useEmpleados'
import {
  useUltimaFichada, useCreateFichada, useFichadasPropias,
  useFichadasHistorial, useUpdateFichada, useDeleteFichada,
} from '../hooks/useAsistencia'
import { useTurnosFichaje } from '../../turnos/hooks/useTurnos'
import { useCreateHHEE } from '../../hhee/hooks/useHHEE'
import type { TipoHHEE, HHEE } from '../../hhee/types'
import { distanciaMetros, formatDistancia } from '../../../utils/geo'
import { encolarFichada } from '../../../lib/offlineQueue'
import type { TipoFichada, Asistencia } from '../types'
import type { CreateFichadaData } from '../api'
import type { Servicio } from '../../servicios/types'
import type { Empleado } from '../../personal/types'
import MiniMap from '../../../components/MiniMap'
import BuscadorPersona from '../../../components/ui/BuscadorPersona'
import FotoOvalo from '../../../components/ui/FotoOvalo'
import type { Turno } from '../../turnos/types'

const TIPO_HHEE_CONFIG: Record<TipoHHEE, string> = {
  parte_a_50:  'Parte A 50% (días hábiles)',
  parte_a_100: 'Parte A 100% (feriados/domingos)',
  parte_b:     'Parte B (no remunerativa)',
}

// ── Utilidades ────────────────────────────────────────────────────────────────

type Tab = 'fichar' | 'mis-fichajes'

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

function primerDiaMes() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

function formatDiaHeader(fechaStr: string) {
  // fechaStr = "YYYY-MM-DD"
  return new Date(fechaStr + 'T12:00:00').toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long',
  })
}

/** Convierte timestamp PocketBase → valor datetime-local */
function toDatetimeLocal(s: string) {
  return s.slice(0, 16).replace(' ', 'T')
}

/** Convierte valor datetime-local → timestamp para PocketBase */
function fromDatetimeLocal(s: string) {
  return s.replace('T', ' ') + ':00'
}

/** true si el fallo es de conectividad (no una respuesta real del servidor) — se encola offline */
function esErrorDeRed(err: unknown): boolean {
  if (!navigator.onLine) return true
  const status = (err as { status?: number })?.status
  return status === 0
}

/** Devuelve true si el servicio está activo y hoy cae dentro de su rango de fechas */
function esServicioVigente(s: Servicio): boolean {
  const hoy         = new Date().toISOString().slice(0, 10)
  const fechaInicio = s.fecha_inicio?.slice(0, 10) ?? ''
  const fechaFin    = s.fecha_fin?.slice(0, 10) ?? ''
  if (s.estado !== 'activo') return false
  if (fechaInicio && hoy < fechaInicio) return false
  if (!s.presente_fin_anio && fechaFin && hoy > fechaFin) return false
  return true
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function FichadaPage() {
  const { user, rol } = useAuth()
  const [tab, setTab] = useState<Tab>('fichar')
  const [empleadoObjetivoId, setEmpleadoObjetivoId] = useState('')

  const esEncargado = rol === 'encargado'

  const { data: empleadoPropio, isLoading: loadingEmpleadoPropio } = useEmpleadoByUsuario(user?.id ?? '')
  const { data: empleadosACargo = [], isLoading: loadingACargo } =
    useEmpleadosACargo(esEncargado ? (empleadoPropio?.id ?? '') : '')

  // Si solo hay una persona a cargo, se preselecciona — igual que el servicio único.
  const empleadoObjetivoIdEfectivo =
    empleadoObjetivoId || (empleadosACargo.length === 1 ? empleadosACargo[0].id : '')

  const empleado: Empleado | undefined = esEncargado
    ? empleadosACargo.find(e => e.id === empleadoObjetivoIdEfectivo)
    : empleadoPropio ?? undefined

  const { data: turnos = [], isLoading: loadingAsig } = useTurnosFichaje(empleado?.id ?? '')

  if (loadingEmpleadoPropio) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={24} className="animate-spin text-teal-500" />
      </div>
    )
  }

  if (!empleadoPropio) {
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

  return (
    <div>
      {/* Selector de empleado — solo Encargado */}
      {esEncargado && (
        <div className="px-4 lg:px-8 py-3 bg-white border-b border-stone-100">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
            Fichar por
          </p>
          {loadingACargo ? (
            <p className="text-sm text-slate-400">Cargando tu equipo…</p>
          ) : empleadosACargo.length === 0 ? (
            <p className="text-sm text-amber-600">
              No tenés empleados a cargo en ningún servicio.
            </p>
          ) : (
            <BuscadorPersona
              personas={empleadosACargo.map(e => ({
                id: e.id,
                nombre: `${e.apellido}, ${e.nombre}`,
                sub: e.puesto || undefined,
              }))}
              value={empleadoObjetivoIdEfectivo}
              onChange={setEmpleadoObjetivoId}
              placeholder="Buscar empleado…"
            />
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex bg-white border-b border-stone-200 sticky top-0 z-10">
        {([
          ['fichar',       'Fichar',       LogIn],
          ['mis-fichajes', 'Mis fichajes', List],
        ] as [Tab, string, React.FC<{ size?: number; className?: string; strokeWidth?: number }>][]).map(([t, label, Icon]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors ${
              tab === t
                ? 'text-teal-600 border-b-2 border-teal-600'
                : 'text-slate-500'
            }`}>
            <Icon size={14} strokeWidth={1.75} />
            {label}
          </button>
        ))}
      </div>

      {!empleado ? (
        <div className="py-20 text-center text-sm text-slate-400">
          Elegí un empleado para continuar
        </div>
      ) : tab === 'fichar' ? (
        <TabFichar
          empleado={empleado}
          turnos={turnos}
          loadingAsig={loadingAsig}
          registradoPorId={esEncargado ? user?.id : undefined}
        />
      ) : (
        <TabMisFichajes
          empleadoId={empleado.id}
          turnos={turnos}
        />
      )}
    </div>
  )
}

// ── Tab 1: Fichar ─────────────────────────────────────────────────────────────

function TabFichar({
  empleado,
  turnos,
  loadingAsig,
  registradoPorId,
}: {
  empleado: Empleado
  turnos: Turno[]
  loadingAsig: boolean
  registradoPorId?: string
}) {
  const [gpsError, setGpsError]     = useState<string | null>(null)
  const [fichando, setFichando]     = useState(false)
  const [fichadoOk, setFichadoOk]   = useState<{ tipo: TipoFichada; distancia?: number; encolado?: boolean } | null>(null)
  const [servicioId, setServicioId] = useState<string>('')
  const [foto, setFoto]             = useState<File | null>(null)
  const [showExtraForm, setShowExtraForm] = useState(false)
  const [extraOk, setExtraOk]             = useState(false)

  const { user } = useAuth()
  const { data: ultima, isLoading: loadingUltima } = useUltimaFichada(empleado.id)
  const { data: fichadasHoy }                      = useFichadasPropias(empleado.id, fechaHoy())
  const crear     = useCreateFichada()
  const crearHHEE = useCreateHHEE(empleado.id)

  const turnosVigentes = turnos.filter(a =>
    a.expand?.servicio ? esServicioVigente(a.expand.servicio) : true,
  )

  const servicioSeleccionado =
    servicioId
      ? turnosVigentes.find(a => a.servicio === servicioId)
      : turnosVigentes.length === 1 ? turnosVigentes[0] : undefined

  const proximoTipo: TipoFichada = ultima?.tipo === 'entrada' ? 'salida' : 'entrada'

  async function handleFichar() {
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

      let distancia: number | undefined
      const loc = servicioSeleccionado?.expand?.servicio?.expand?.localizacion
      if (loc?.lat && loc?.lng) {
        const sLat = parseFloat(loc.lat)
        const sLng = parseFloat(loc.lng)
        if (!isNaN(sLat) && !isNaN(sLng)) distancia = distanciaMetros(lat, lng, sLat, sLng)
      }

      const data: CreateFichadaData = {
        empleado:         empleado.id,
        tipo:             proximoTipo,
        latitud:          lat,
        longitud:         lng,
        servicio:         servicioSeleccionado?.servicio,
        distancia_metros: distancia,
        foto:             foto ?? undefined,
        registrado_por:   registradoPorId,
      }

      if (!navigator.onLine) {
        await encolarFichada(data)
        setFichadoOk({ tipo: proximoTipo, distancia, encolado: true })
      } else {
        try {
          await crear.mutateAsync(data)
          setFichadoOk({ tipo: proximoTipo, distancia })
        } catch (err) {
          if (esErrorDeRed(err)) {
            await encolarFichada(data)
            setFichadoOk({ tipo: proximoTipo, distancia, encolado: true })
          } else {
            throw err
          }
        }
      }
      setFoto(null)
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

  function handleSubmitExtra(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!user?.id) return
    const fd = new FormData(e.currentTarget)
    const data: Partial<HHEE> = {
      empleado:      empleado.id,
      fecha:         fechaHoy(),
      tipo:          fd.get('tipo') as TipoHHEE,
      horas:         Number(fd.get('horas')) || 0,
      servicio:      servicioSeleccionado?.servicio,
      observaciones: fd.get('observaciones') as string,
      estado:        'pendiente',
      creado_por:    user.id,
    }
    crearHHEE.mutate(data, {
      onSuccess: () => {
        setShowExtraForm(false)
        setExtraOk(true)
        ;(e.target as HTMLFormElement).reset()
      },
    })
  }

  const isEntrada   = proximoTipo === 'entrada'
  const puedefichar = !loadingAsig && !!foto && (turnos.length === 0 || !!servicioSeleccionado)

  const historialJSX = fichadasHoy && fichadasHoy.length > 0 ? (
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
                ? <LogIn  size={15} className="text-emerald-600" />
                : <LogOut size={15} className="text-slate-500"  />}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${f.tipo === 'entrada' ? 'text-emerald-700' : 'text-slate-700'}`}>
                {f.tipo === 'entrada' ? 'Entrada' : 'Salida'}
              </p>
              {f.expand?.servicio && (
                <p className="text-xs text-slate-500 mt-0.5 truncate">{f.expand.servicio.nombre}</p>
              )}
              {f.distancia_metros > 0 && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <MapPin size={11} /> {formatDistancia(f.distancia_metros)} del punto
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <Clock size={12} />
                {horaStr(f.fecha_hora)}
              </div>
              {f.latitud && f.longitud && (
                <MiniMap lat={f.latitud} lng={f.longitud} />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  ) : null

  return (
    <div className="px-4 lg:px-8 py-6">
      <div className="lg:grid lg:grid-cols-[1fr_360px] lg:gap-8 max-w-5xl mx-auto">

        {/* ── Columna izquierda: form de fichar ── */}
        <div className="space-y-5">

          {/* Saludo + fecha */}
          <div>
            <p className="text-xs text-slate-400 capitalize">{todayStr()}</p>
            <h1 className="text-xl font-bold text-slate-800 mt-0.5">
              Hola, {empleado.nombre}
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
                ? <LogIn  size={20} className="text-emerald-600" />
                : <LogOut size={20} className="text-slate-500"  />}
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

          {/* Selector de servicio */}
          {!loadingAsig && turnosVigentes.length > 1 && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                ¿En cuál servicio estás?
              </p>
              <div className="relative">
                <select
                  value={servicioId}
                  onChange={e => setServicioId(e.target.value)}
                  className="w-full border border-stone-200 rounded-xl px-3 py-3 text-sm bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800"
                >
                  <option value="">Seleccionar servicio…</option>
                  {turnosVigentes.map(a => (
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

          {/* Sin turnos */}
          {!loadingAsig && turnos.length === 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex gap-3">
              <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700">
                No tenés servicios asignados actualmente. Contactá a tu supervisor.
              </p>
            </div>
          )}

          {/* Tiene turnos pero ninguno vigente hoy */}
          {!loadingAsig && turnos.length > 0 && turnosVigentes.length === 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex gap-3">
              <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700">
                Ninguno de tus servicios está activo para hoy. Si creés que es un error, contactá a tu supervisor.
              </p>
            </div>
          )}

          {/* Foto óvalo */}
          {!fichadoOk && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 text-center">
                Foto obligatoria
              </p>
              <FotoOvalo onChange={setFoto} />
            </div>
          )}

          {/* Botón principal */}
          {fichadoOk ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                fichadoOk.encolado ? 'bg-amber-50' : 'bg-teal-50'
              }`}>
                {fichadoOk.encolado
                  ? <CloudOff size={32} className="text-amber-500" strokeWidth={1.5} />
                  : <CheckCircle2 size={36} className="text-teal-500" strokeWidth={1.5} />}
              </div>
              <div className="text-center">
                <p className="font-semibold text-slate-800">
                  {fichadoOk.tipo === 'entrada' ? 'Entrada registrada' : 'Salida registrada'}
                </p>
                <p className="text-sm text-slate-400 mt-0.5">
                  {new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                </p>
                {fichadoOk.encolado && (
                  <p className="text-xs text-amber-600 mt-1">
                    Sin conexión — se va a sincronizar automáticamente cuando vuelva internet.
                  </p>
                )}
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

          {/* Cargar Extra — solicitud de HHEE en estado pendiente (Fase 8) */}
          {!showExtraForm && !extraOk && (
            <button
              onClick={() => setShowExtraForm(true)}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-dashed border-stone-300 text-sm font-medium text-slate-500 active:bg-stone-50 transition-colors"
            >
              <Plus size={15} /> Cargar Extra
            </button>
          )}

          {extraOk && (
            <div className="flex items-center gap-2 justify-center py-2 text-sm text-emerald-700">
              <CheckCircle2 size={16} />
              Solicitud enviada — queda pendiente de aprobación.
            </div>
          )}

          {showExtraForm && (
            <form onSubmit={handleSubmitExtra} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-stone-50 border-b border-stone-100">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Cargar Extra de hoy</p>
                <button type="button" onClick={() => setShowExtraForm(false)} className="text-slate-400">
                  <ChevronUp size={16} />
                </button>
              </div>
              <div className="px-4 py-3 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">Tipo *</label>
                  <select name="tipo" required defaultValue=""
                    className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white">
                    <option value="" disabled>Seleccionar…</option>
                    {(Object.entries(TIPO_HHEE_CONFIG) as [TipoHHEE, string][]).map(([k, label]) => (
                      <option key={k} value={k}>{label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">Cantidad de horas *</label>
                  <input name="horas" type="number" min="0.5" step="0.5" required placeholder="0"
                    className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">Observaciones</label>
                  <input name="observaciones" type="text" placeholder="Motivo…"
                    className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white" />
                </div>

                {crearHHEE.error && (
                  <p className="text-xs text-red-600 font-medium">No se pudo enviar la solicitud. Intentá de nuevo.</p>
                )}

                <button type="submit" disabled={crearHHEE.isPending}
                  className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 active:bg-teal-700 transition-colors">
                  {crearHHEE.isPending && <Loader2 size={14} className="animate-spin" />}
                  {crearHHEE.isPending ? 'Enviando…' : 'Enviar solicitud'}
                </button>
              </div>
            </form>
          )}

          {/* Historial del día — solo mobile */}
          {historialJSX && <div className="lg:hidden">{historialJSX}</div>}
        </div>

        {/* ── Columna derecha: historial del día (solo desktop) ── */}
        {historialJSX && (
          <div className="hidden lg:block">{historialJSX}</div>
        )}
        {!historialJSX && (
          <div className="hidden lg:flex flex-col items-center justify-center gap-3 text-slate-300 py-16">
            <Clock size={36} strokeWidth={1} />
            <p className="text-sm text-slate-400 text-center">Sin fichadas registradas hoy</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Tab 2: Mis fichajes (ABM) ─────────────────────────────────────────────────

function TabMisFichajes({
  empleadoId,
  turnos,
}: {
  empleadoId: string
  turnos: Turno[]
}) {
  const [fechaDesde, setFechaDesde] = useState(primerDiaMes)
  const [fechaHasta, setFechaHasta] = useState(fechaHoy)

  const [editingId, setEditingId]           = useState<string | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [editTipo, setEditTipo]             = useState<TipoFichada>('entrada')
  const [editFechaHora, setEditFechaHora]   = useState('')
  const [editServicioId, setEditServicioId] = useState('')

  const { data: fichadas = [], isLoading } = useFichadasHistorial(empleadoId, fechaDesde, fechaHasta)
  const updateMut = useUpdateFichada()
  const deleteMut = useDeleteFichada()

  // Agrupar por día (YYYY-MM-DD), descendente
  const grouped = useMemo(() => {
    const byDay: Record<string, Asistencia[]> = {}
    for (const f of fichadas) {
      const day = f.fecha_hora.slice(0, 10)
      if (!byDay[day]) byDay[day] = []
      byDay[day].push(f)
    }
    return Object.entries(byDay).sort(([a], [b]) => b.localeCompare(a))
  }, [fichadas])

  function startEdit(f: Asistencia) {
    setEditingId(f.id)
    setDeleteConfirmId(null)
    setEditTipo(f.tipo)
    setEditFechaHora(toDatetimeLocal(f.fecha_hora))
    setEditServicioId(f.servicio ?? '')
  }

  function cancelEdit() {
    setEditingId(null)
  }

  async function saveEdit() {
    if (!editingId) return
    await updateMut.mutateAsync({
      id: editingId,
      data: {
        tipo:       editTipo,
        fecha_hora: fromDatetimeLocal(editFechaHora),
        servicio:   editServicioId || undefined,
      },
    })
    setEditingId(null)
  }

  async function confirmDelete(id: string) {
    await deleteMut.mutateAsync(id)
    setDeleteConfirmId(null)
  }

  return (
    <div>
      {/* Filtro de fechas */}
      <div className="bg-white border-b border-stone-100 px-4 lg:px-8 py-3 flex items-center gap-3 max-w-4xl">
        <div className="flex-1 flex flex-col gap-0.5">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Desde</label>
          <input
            type="date"
            value={fechaDesde}
            max={fechaHasta}
            onChange={e => setFechaDesde(e.target.value)}
            className="text-sm text-slate-800 bg-transparent outline-none border-b border-stone-200 focus:border-teal-500 py-0.5"
          />
        </div>
        <div className="w-px h-8 bg-stone-200 shrink-0" />
        <div className="flex-1 flex flex-col gap-0.5">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Hasta</label>
          <input
            type="date"
            value={fechaHasta}
            min={fechaDesde}
            max={fechaHoy()}
            onChange={e => setFechaHasta(e.target.value)}
            className="text-sm text-slate-800 bg-transparent outline-none border-b border-stone-200 focus:border-teal-500 py-0.5"
          />
        </div>
      </div>

      {/* Contenido */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={22} className="animate-spin text-teal-500" />
        </div>
      )}

      {!isLoading && fichadas.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-slate-300">
          <List size={44} strokeWidth={1} />
          <p className="text-sm text-slate-400">Sin fichadas en este período</p>
        </div>
      )}

      {!isLoading && grouped.length > 0 && (
        <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-5 max-w-4xl">
          {grouped.map(([dia, items]) => (
            <div key={dia}>
              {/* Cabecera del día */}
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2 capitalize">
                {formatDiaHeader(dia)}
              </p>

              {/* Filas */}
              <div className="bg-white rounded-xl border border-stone-100 overflow-hidden divide-y divide-stone-100">
                {items.map(f => {
                  const isEditing       = editingId === f.id
                  const isDeleteConfirm = deleteConfirmId === f.id
                  const servicioNombre  = f.expand?.servicio?.nombre ?? null

                  return (
                    <div key={f.id}>
                      {/* Fila principal */}
                      <div className="flex items-center gap-3 px-4 py-3">
                        {/* Ícono tipo */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          f.tipo === 'entrada' ? 'bg-emerald-50' : 'bg-slate-100'
                        }`}>
                          {f.tipo === 'entrada'
                            ? <LogIn  size={15} className="text-emerald-600" />
                            : <LogOut size={15} className="text-slate-500"  />}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                              f.tipo === 'entrada'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}>
                              {f.tipo === 'entrada' ? 'Entrada' : 'Salida'}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-slate-500 shrink-0">
                              <Clock size={11} />
                              {horaStr(f.fecha_hora)}
                            </span>
                          </div>
                          {servicioNombre && (
                            <p className="text-xs text-slate-400 mt-0.5 truncate">{servicioNombre}</p>
                          )}
                          {f.distancia_metros > 0 && (
                            <p className="text-xs text-slate-300 mt-0.5">
                              {formatDistancia(f.distancia_metros)} del servicio
                            </p>
                          )}
                        </div>

                        {/* Acciones */}
                        {!isEditing && !isDeleteConfirm && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => startEdit(f)}
                              className="p-2 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-teal-50 active:bg-teal-100 transition-colors"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => { setDeleteConfirmId(f.id); setEditingId(null) }}
                              className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 active:bg-red-100 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}

                        {/* Cancelar edición */}
                        {isEditing && (
                          <button onClick={cancelEdit} className="p-2 text-slate-400 shrink-0">
                            <X size={14} />
                          </button>
                        )}
                      </div>

                      {/* Formulario de edición inline */}
                      {isEditing && (
                        <div className="px-4 pb-4 pt-1 bg-slate-50 border-t border-stone-100 space-y-3">
                          {/* Tipo */}
                          <div>
                            <p className="text-xs text-slate-400 mb-1.5">Tipo</p>
                            <div className="flex gap-2">
                              {(['entrada', 'salida'] as TipoFichada[]).map(t => (
                                <button
                                  key={t}
                                  onClick={() => setEditTipo(t)}
                                  className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                                    editTipo === t
                                      ? t === 'entrada'
                                        ? 'bg-emerald-600 text-white border-emerald-600'
                                        : 'bg-slate-700 text-white border-slate-700'
                                      : 'bg-white text-slate-600 border-stone-200'
                                  }`}
                                >
                                  {t === 'entrada' ? 'Entrada' : 'Salida'}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Fecha y hora */}
                          <div>
                            <p className="text-xs text-slate-400 mb-1.5">Fecha y hora</p>
                            <input
                              type="datetime-local"
                              value={editFechaHora}
                              onChange={e => setEditFechaHora(e.target.value)}
                              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800"
                            />
                          </div>

                          {/* Servicio */}
                          {turnos.length > 0 && (
                            <div>
                              <p className="text-xs text-slate-400 mb-1.5">Servicio</p>
                              <div className="relative">
                                <select
                                  value={editServicioId}
                                  onChange={e => setEditServicioId(e.target.value)}
                                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800"
                                >
                                  <option value="">Sin servicio</option>
                                  {turnos.map(a => (
                                    <option key={a.id} value={a.servicio}>
                                      {a.expand?.servicio?.nombre ?? a.servicio}
                                    </option>
                                  ))}
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                              </div>
                            </div>
                          )}

                          {/* Botones */}
                          <div className="flex gap-2 pt-1">
                            <button
                              onClick={saveEdit}
                              disabled={updateMut.isPending}
                              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold disabled:opacity-60 active:bg-teal-700 transition-colors"
                            >
                              {updateMut.isPending
                                ? <Loader2 size={16} className="animate-spin" />
                                : <Check size={16} />}
                              Guardar
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="flex-1 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-semibold text-slate-600 active:bg-stone-50 transition-colors"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Confirmación de eliminación inline */}
                      {isDeleteConfirm && (
                        <div className="px-4 pb-4 pt-2 bg-red-50 border-t border-red-100">
                          <p className="text-sm text-red-700 font-medium mb-3">
                            ¿Eliminar esta fichada?
                          </p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => confirmDelete(f.id)}
                              disabled={deleteMut.isPending}
                              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold disabled:opacity-60 active:bg-red-700 transition-colors"
                            >
                              {deleteMut.isPending
                                ? <Loader2 size={16} className="animate-spin" />
                                : <Trash2 size={15} />}
                              Eliminar
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="flex-1 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-semibold text-slate-600 active:bg-stone-50 transition-colors"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}

          {/* Total del período */}
          <p className="text-xs text-slate-400 text-center pb-2">
            {fichadas.length} fichada{fichadas.length !== 1 ? 's' : ''} en el período
          </p>
        </div>
      )}
    </div>
  )
}
