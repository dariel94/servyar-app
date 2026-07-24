import { Link } from 'react-router-dom'
import {
  Users, Briefcase,
  CalendarCheck, ShoppingBag, MapPin,
  LogIn, LogOut, AlertCircle,
  ClipboardCheck, Bell,
  CheckCircle2, XCircle, PackageCheck, Truck,
  FileText, ArrowRight, Plus, Activity,
} from 'lucide-react'
import { useAuth, type RolUsuario } from '../hooks/useAuth'
import { useEmpleados } from '../modules/personal/hooks/useEmpleados'
import { useEmpleadoByUsuario } from '../modules/personal/hooks/useEmpleados'
import { useClientes } from '../modules/clientes/hooks/useClientes'
import { useServicios } from '../modules/servicios/hooks/useServicios'
import { useTurnosFichaje } from '../modules/turnos/hooks/useTurnos'
import { useUltimaFichada, useAsistencias } from '../modules/asistencia/hooks/useAsistencia'
import { usePedidosPropios } from '../modules/deposito/materiales/hooks/useMateriales'
import { usePresupuestos } from '../modules/presupuestos/hooks/usePresupuestos'
import { useAlertas } from '../modules/alertas/hooks/useAlertas'
import { ROL_LABELS as rolLabel } from '../modules/usuarios/types'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 18) return 'Buenas tardes'
  return 'Buenas noches'
}

function firstName(user: Record<string, unknown> | null) {
  if (!user) return 'Usuario'
  const name  = user['name']  as string | undefined
  const email = user['email'] as string | undefined
  return name?.split(' ')[0] ?? email?.split('@')[0] ?? 'Usuario'
}

// ── Vista para operario ──────────────────────────────────────────────────────
function HomeOperario({ user, rol }: { user: Record<string, unknown> | null; rol: RolUsuario }) {
  const userId = (user as Record<string, unknown>)?.['id'] as string ?? ''
  const { data: empleado }                                             = useEmpleadoByUsuario(userId)
  const { data: turnos = [], isLoading: loadingAsig }                  = useTurnosFichaje(empleado?.id ?? '')
  const { data: ultimaFichada }                                        = useUltimaFichada(empleado?.id ?? '')
  const { data: misPedidos   = [] }                                    = usePedidosPropios(userId)
  const { data: servicios    = [] }                                    = useServicios()
  const { data: clientes     = [] }                                    = useClientes()

  const pedidosNotif = misPedidos.filter(p =>
    p.estado === 'aprobado' || p.estado === 'rechazado' ||
    p.estado === 'despachado' || p.estado === 'entregado'
  )

  const hoy = new Date().toISOString().slice(0, 10)

  const serviciosHoy = turnos.filter(a => {
    const s = a.expand?.servicio
    if (!s) return true
    if (s.estado !== 'activo') return false
    if (s.fecha_inicio && hoy < s.fecha_inicio.slice(0, 10)) return false
    if (!s.presente_fin_anio && s.fecha_fin && hoy > s.fecha_fin.slice(0, 10)) return false
    return true
  })

  const enServicio     = ultimaFichada?.tipo === 'entrada'
  const servicioActual = enServicio ? (ultimaFichada?.servicio ?? '') : null

  const accesos = [
    { to: '/asistencia', label: 'Asistencia',    desc: 'Fichar entrada / salida', Icon: CalendarCheck, iconBg: 'bg-teal-600'  },
    { to: '/servicios',  label: 'Mis servicios', desc: 'Ver tus turnos',          Icon: Briefcase,     iconBg: 'bg-violet-500' },
    { to: '/pedidos',    label: 'Pedidos',        desc: 'Solicitar materiales',    Icon: ShoppingBag,   iconBg: 'bg-slate-700'  },
  ]

  return (
    <div className="px-4 py-5 space-y-6 max-w-lg">

      <div className="pt-1">
        <p className="text-sm text-slate-400">{greeting()},</p>
        <h1 className="text-2xl font-bold text-slate-800 mt-0.5">{firstName(user)}</h1>
        <span className="inline-block mt-2 text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-100">
          {rolLabel[rol]}
        </span>
      </div>

      {!loadingAsig && turnos.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
            {serviciosHoy.length > 0
              ? serviciosHoy.length === 1 ? 'Tu servicio de hoy' : 'Tus servicios de hoy'
              : 'Estado'}
          </p>

          {serviciosHoy.length === 0 ? (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3.5">
              <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700">
                Ninguno de tus servicios está activo hoy. Contactá a tu supervisor si creés que es un error.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {serviciosHoy.map(a => {
                const svc  = a.expand?.servicio
                const esEste = enServicio && (
                  !servicioActual
                  || servicioActual === a.servicio
                )
                return (
                  <Link
                    key={a.id}
                    to="/asistencia"
                    className={`flex items-center gap-3 bg-white rounded-2xl px-4 py-3.5 active:bg-stone-50 transition-colors border ${
                      esEste ? 'border-emerald-200 bg-emerald-50/40' : 'border-stone-100'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      esEste ? 'bg-emerald-100' : 'bg-stone-100'
                    }`}>
                      {esEste
                        ? <LogIn  size={17} className="text-emerald-600" />
                        : <LogOut size={17} className="text-slate-400"   />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {svc?.nombre ?? 'Servicio'}
                      </p>
                      {svc?.nombre_localizacion && (
                        <p className="flex items-center gap-1 text-xs text-slate-400 mt-0.5 truncate">
                          <MapPin size={11} />
                          {svc.nombre_localizacion}
                        </p>
                      )}
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border shrink-0 ${
                      esEste
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-stone-50 text-slate-500 border-stone-200'
                    }`}>
                      {esEste ? 'En servicio' : 'Sin fichar'}
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}

      {pedidosNotif.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Novedades de pedidos</p>
          {pedidosNotif.map(p => {
            const isAprobado   = p.estado === 'aprobado'
            const isRechazado  = p.estado === 'rechazado'
            const isDespachado = p.estado === 'despachado'
            const isEntregado  = p.estado === 'entregado'
            const svc          = servicios.find(s => s.id === p.servicio)
            const cli          = clientes.find(c => c.id === svc?.cliente)
            const nombreCli    = cli?.nombre_fantasia || cli?.razon_social || ''
            const ubicacion    = svc?.nombre_localizacion || ''

            const cardStyle =
              isAprobado   ? 'bg-emerald-50 border-emerald-200' :
              isRechazado  ? 'bg-red-50 border-red-200'         :
              isDespachado ? 'bg-blue-50 border-blue-200'       :
                             'bg-teal-50 border-teal-200'

            const iconStyle =
              isAprobado   ? 'bg-emerald-100' :
              isRechazado  ? 'bg-red-100'     :
              isDespachado ? 'bg-blue-100'    :
                             'bg-teal-100'

            const textStyle =
              isAprobado   ? 'text-emerald-800' :
              isRechazado  ? 'text-red-700'     :
              isDespachado ? 'text-blue-800'    :
                             'text-teal-800'

            const subStyle =
              isAprobado   ? 'text-emerald-600' :
              isRechazado  ? 'text-red-500'     :
              isDespachado ? 'text-blue-600'    :
                             'text-teal-600'

            const titulo =
              isAprobado   ? 'Pedido aprobado'    :
              isRechazado  ? 'Pedido rechazado'   :
              isDespachado ? 'Material en camino' :
                             'Pedido entregado'

            return (
              <Link
                key={p.id}
                to="/pedidos"
                className={`flex items-start gap-3 rounded-2xl px-4 py-3.5 border active:opacity-80 transition-opacity ${cardStyle}`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${iconStyle}`}>
                  {isAprobado   && <CheckCircle2 size={17} className="text-emerald-600" />}
                  {isRechazado  && <XCircle      size={17} className="text-red-500"     />}
                  {isDespachado && <Truck        size={17} className="text-blue-600"    />}
                  {isEntregado  && <PackageCheck size={17} className="text-teal-600"    />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold ${textStyle}`}>
                    {titulo}
                    <span className="font-normal ml-1 opacity-70">
                      #{p.id.slice(-6).toUpperCase()}
                    </span>
                  </p>
                  {nombreCli && (
                    <p className={`text-xs mt-0.5 font-medium truncate ${subStyle}`}>{nombreCli}</p>
                  )}
                  {(p.servicio_nombre || ubicacion) && (
                    <p className={`text-xs mt-0.5 truncate ${subStyle}`}>
                      {p.servicio_nombre}
                      {p.servicio_nombre && ubicacion ? ' · ' : ''}
                      {ubicacion}
                    </p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}

      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Accesos rápidos</p>
        <div className="grid grid-cols-3 gap-2.5">
          {accesos.map(({ to, label, desc, Icon, iconBg }) => (
            <Link
              key={to}
              to={to}
              className="bg-white border border-stone-100 rounded-xl p-3 flex flex-col items-center gap-2.5 text-center active:bg-stone-50 transition-colors"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
                <Icon size={19} strokeWidth={1.75} className="text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700 leading-tight">{label}</p>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Vista para admin/gerencia/supervisor ─────────────────────────────────────
function HomeAdmin({ user }: { user: Record<string, unknown> | null; rol: RolUsuario }) {
  const { data: empleados    = [], isLoading: l1 } = useEmpleados()
  const { data: servicios    = [], isLoading: l3 } = useServicios()
  const { data: asistencias  = [], isLoading: l5 } = useAsistencias()
  const { data: presupuestos = [], isLoading: l8 } = usePresupuestos()
  const { alertas, isLoading: loadingAlertas, criticas, advertencias } = useAlertas()

  const isLoading = l1 || l3 || l5 || l8

  const fichadasEntrada  = asistencias.filter(f => f.tipo === 'entrada')
  const empleadosActivos = empleados.filter(e => e.estado === 'activo').length
  const serviciosActivos = servicios.filter(s => s.estado === 'activo')
  const fichadosHoy      = new Set(fichadasEntrada.map(f => f.empleado)).size
  const presupuestosOpen = presupuestos.filter(p => p.estado === 'borrador' || p.estado === 'enviado').length

  const dotacion = serviciosActivos.slice(0, 6).map(s => ({
    id:       s.id,
    nombre:   s.nombre,
    fichados: fichadasEntrada.filter(f => f.servicio === s.id).length,
    target:   (s.cantidad_personal as number | undefined) ?? 0,
  }))

  const kpis = [
    { label: 'Servicios activos',  value: serviciosActivos.length, Icon: Briefcase,     accent: 'text-teal-600',    bg: 'bg-teal-500/10'    },
    { label: 'Personal activo',    value: empleadosActivos,        Icon: Users,         accent: 'text-violet-600',  bg: 'bg-violet-500/10'  },
    { label: 'Fichados hoy',       value: fichadosHoy,             Icon: CalendarCheck, accent: 'text-emerald-600', bg: 'bg-emerald-500/10' },
    { label: 'Presupuestos abiert',value: presupuestosOpen,        Icon: FileText,      accent: 'text-amber-600',   bg: 'bg-amber-500/10'   },
  ]

  const accRapidas = [
    { to: '/personal/nuevo',         label: 'Empleado',    Icon: Users        },
    { to: '/servicios/nuevo',        label: 'Servicio',    Icon: Briefcase    },
    { to: '/presupuestos/nuevo',     label: 'Presupuesto', Icon: FileText     },
    { to: '/deposito/pedidos/nuevo', label: 'Pedido',      Icon: ShoppingBag  },
  ]

  const totalAlertas = criticas + advertencias

  return (
    <div className="px-4 lg:px-6 py-5 max-w-[1400px] mx-auto space-y-4">

      {/* Saludo compacto */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-fg-muted">{greeting()}, <span className="font-semibold text-fg">{firstName(user)}</span></p>
        </div>
        <Link to="/supervision" className="flex items-center gap-1.5 text-xs font-medium text-brand hover:text-brand-2 transition-colors">
          <ClipboardCheck size={13} />
          Control
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map(({ label, value, Icon, accent, bg }) => (
          <div
            key={label}
            className="bg-surface border border-ui-border rounded-[var(--radius-md)] px-4 py-3.5 flex items-center gap-3"
          >
            <div className={`w-9 h-9 rounded-[var(--radius-sm)] flex items-center justify-center shrink-0 ${bg}`}>
              <Icon size={16} strokeWidth={1.75} className={accent} />
            </div>
            <div className="min-w-0">
              {isLoading
                ? <div className="h-6 w-10 rounded bg-fg-subtle/20 animate-pulse mb-1.5" />
                : <p className="text-xl font-bold text-fg leading-none">{value}</p>
              }
              <p className="text-[11px] text-fg-muted mt-1 leading-tight truncate">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Cola + Panel derecho */}
      <div className="lg:grid lg:grid-cols-[1fr_288px] lg:gap-4 space-y-4 lg:space-y-0">

        {/* Cola de acciones */}
        <div className="bg-surface border border-ui-border rounded-[var(--radius-lg)] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-ui-border">
            <div className="flex items-center gap-2">
              <Bell size={13} className="text-fg-muted" />
              <span className="text-[13px] font-semibold text-fg">Cola de acciones</span>
              {totalAlertas > 0 && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white leading-none ${
                  criticas > 0 ? 'bg-red-500' : 'bg-amber-500'
                }`}>
                  {totalAlertas}
                </span>
              )}
            </div>
            <Link to="/alertas" className="text-xs text-brand font-medium hover:text-brand-2 transition-colors">
              Ver todas
            </Link>
          </div>

          {loadingAlertas ? (
            <div className="divide-y divide-ui-border">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="px-4 py-3.5 flex items-center gap-3 animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-fg-subtle/30 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-44 rounded bg-fg-subtle/20" />
                    <div className="h-2.5 w-60 rounded bg-fg-subtle/10" />
                  </div>
                  <div className="h-6 w-10 rounded bg-fg-subtle/10 shrink-0" />
                </div>
              ))}
            </div>
          ) : alertas.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-12 text-fg-subtle">
              <CheckCircle2 size={15} />
              <span className="text-sm">Sin alertas pendientes</span>
            </div>
          ) : (
            <div className="divide-y divide-ui-border">
              {alertas.slice(0, 10).map(a => {
                const isCrit = a.severidad === 'critica'
                const isWarn = a.severidad === 'advertencia'
                return (
                  <div key={a.id} className="flex items-center gap-3 px-4 py-3 hover:bg-surface-2 transition-colors group">
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      isCrit ? 'bg-red-500' : isWarn ? 'bg-amber-400' : 'bg-fg-subtle'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-[13px] font-medium truncate ${
                        isCrit ? 'text-red-600 dark:text-red-400' : 'text-fg'
                      }`}>
                        {a.titulo}
                      </p>
                      {a.descripcion && (
                        <p className="text-[11px] text-fg-muted truncate mt-0.5">{a.descripcion}</p>
                      )}
                    </div>
                    <Link
                      to={a.enlace}
                      className="shrink-0 flex items-center gap-1 text-[11px] font-semibold text-brand hover:text-brand-2 transition-colors px-2 py-1 rounded-[var(--radius-sm)] hover:bg-teal-500/10"
                    >
                      Ir <ArrowRight size={10} />
                    </Link>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Panel derecho */}
        <div className="space-y-4">

          {/* Acciones rápidas */}
          <div className="bg-surface border border-ui-border rounded-[var(--radius-lg)] overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-ui-border">
              <Plus size={13} className="text-fg-muted" />
              <span className="text-[13px] font-semibold text-fg">Crear nuevo</span>
            </div>
            <div className="p-1.5">
              {accRapidas.map(({ to, label, Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-[var(--radius-sm)] hover:bg-surface-2 transition-colors text-fg-muted hover:text-fg"
                >
                  <Icon size={13} strokeWidth={1.75} className="shrink-0" />
                  <span className="text-[13px] font-medium">{label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Dotación de hoy */}
          {!isLoading && dotacion.length > 0 && (
            <div className="bg-surface border border-ui-border rounded-[var(--radius-lg)] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-ui-border">
                <div className="flex items-center gap-2">
                  <Activity size={13} className="text-fg-muted" />
                  <span className="text-[13px] font-semibold text-fg">Dotación hoy</span>
                </div>
                <Link to="/supervision" className="text-xs text-brand font-medium hover:text-brand-2 transition-colors">
                  Ver más
                </Link>
              </div>
              <div className="px-4 py-3 space-y-3">
                {dotacion.map(({ id, nombre, fichados, target }) => {
                  const pct = target > 0 ? Math.min((fichados / target) * 100, 100) : 0
                  const ok  = target > 0 && fichados >= target
                  const low = target > 0 && pct < 50
                  return (
                    <div key={id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[12px] text-fg truncate flex-1 mr-2 leading-tight">{nombre}</span>
                        <span className={`text-[11px] font-semibold font-tabular shrink-0 ${
                          ok ? 'text-emerald-600' : low ? 'text-red-500' : 'text-amber-600'
                        }`}>
                          {fichados}/{target || '—'}
                        </span>
                      </div>
                      <div className="h-1 rounded-full bg-surface-2">
                        <div
                          className={`h-full rounded-full transition-all ${
                            ok ? 'bg-emerald-500' : low ? 'bg-red-400' : 'bg-amber-400'
                          }`}
                          style={{ width: `${target > 0 ? pct : 0}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Vista para encargado ──────────────────────────────────────────────────────
// Acceso limitado: solo gestiona/visualiza fichadas de su equipo (Fase 1,
// docs/plan-requerimientos-16-7.md). La selección de "empleados a cargo" y el
// flujo de fichar por ellos se construye en una fase posterior (Fichadas).
function HomeEncargado({ user, rol }: { user: Record<string, unknown> | null; rol: RolUsuario }) {
  return (
    <div className="px-4 py-5 space-y-6 max-w-lg">
      <div className="pt-1">
        <p className="text-sm text-slate-400">{greeting()},</p>
        <h1 className="text-2xl font-bold text-slate-800 mt-0.5">{firstName(user)}</h1>
        <span className="inline-block mt-2 text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-100">
          {rolLabel[rol]}
        </span>
      </div>

      <Link
        to="/asistencia"
        className="flex items-center gap-3.5 bg-white border border-stone-100 rounded-2xl px-4 py-4 active:bg-stone-50 transition-colors"
      >
        <div className="w-11 h-11 rounded-xl bg-teal-600 flex items-center justify-center shrink-0">
          <CalendarCheck size={20} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-800 text-sm">Asistencia</p>
          <p className="text-xs text-slate-400 mt-0.5">Gestionar fichadas de tu equipo</p>
        </div>
        <ArrowRight size={16} className="text-slate-300 shrink-0" />
      </Link>
    </div>
  )
}

// ── Raíz ──────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const { user, rol } = useAuth()
  if (rol === 'operario')  return <HomeOperario user={user} rol={rol} />
  if (rol === 'encargado') return <HomeEncargado user={user} rol={rol} />
  return <HomeAdmin user={user} rol={rol} />
}
