import { Link } from 'react-router-dom'
import {
  Users, Building2, Briefcase, Warehouse,
  CalendarCheck, ShoppingBag, MapPin,
  LogIn, LogOut, AlertCircle,
  ClipboardCheck, ShieldCheck,
} from 'lucide-react'
import { useAuth, type RolUsuario } from '../hooks/useAuth'
import { useEmpleados } from '../modules/personal/hooks/useEmpleados'
import { useEmpleadoByUsuario } from '../modules/personal/hooks/useEmpleados'
import { useClientes } from '../modules/clientes/hooks/useClientes'
import { useServicios } from '../modules/servicios/hooks/useServicios'
import { useMaquinas } from '../modules/deposito/maquinas/hooks/useMaquinas'
import { useAsignacionesFichaje } from '../modules/asignaciones/hooks/useAsignaciones'
import { useUltimaFichada, useAsistencias } from '../modules/asistencia/hooks/useAsistencia'
import { useUsuarios } from '../modules/usuarios/hooks/useUsuarios'

const rolLabel: Record<RolUsuario, string> = {
  admin:      'Administrador',
  supervisor: 'Supervisor',
  gerencia:   'Gerencia',
  operario:   'Operario',
}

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
  const { data: empleado }                                             = useEmpleadoByUsuario((user?.id as string | undefined) ?? '')
  const { data: asignaciones = [], isLoading: loadingAsig }           = useAsignacionesFichaje(empleado?.id ?? '')
  const { data: ultimaFichada }                                        = useUltimaFichada(empleado?.id ?? '')

  const hoy = new Date().toISOString().slice(0, 10)

  // Servicios vigentes hoy (misma lógica que FichadaPage)
  const serviciosHoy = asignaciones.filter(a => {
    const s = a.expand?.servicio
    if (!s) return true
    if (s.estado !== 'activo') return false
    if (s.fecha_inicio && hoy < s.fecha_inicio.slice(0, 10)) return false
    if (!s.presente_fin_anio && s.fecha_fin && hoy > s.fecha_fin.slice(0, 10)) return false
    return true
  })

  const enServicio     = ultimaFichada?.tipo === 'entrada'
  // ID del servicio de la última entrada (puede ser "" si la fichada no tenía servicio)
  const servicioActual = enServicio ? (ultimaFichada?.servicio ?? '') : null

  const accesos = [
    { to: '/asistencia', label: 'Asistencia',    desc: 'Fichar entrada / salida', Icon: CalendarCheck, iconBg: 'bg-teal-600'  },
    { to: '/servicios',  label: 'Mis servicios', desc: 'Ver tus asignaciones',    Icon: Briefcase,     iconBg: 'bg-violet-500' },
    { to: '/pedidos',    label: 'Pedidos',        desc: 'Solicitar materiales',    Icon: ShoppingBag,   iconBg: 'bg-slate-700'  },
  ]

  return (
    <div className="px-4 py-5 space-y-6">

      {/* Saludo */}
      <div className="pt-1">
        <p className="text-sm text-slate-400">{greeting()},</p>
        <h1 className="text-2xl font-bold text-slate-800 mt-0.5">{firstName(user)}</h1>
        <span className="inline-block mt-2 text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-100">
          {rolLabel[rol]}
        </span>
      </div>

      {/* Servicios asignados hoy */}
      {!loadingAsig && asignaciones.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
            {serviciosHoy.length > 0
              ? serviciosHoy.length === 1 ? 'Tu servicio de hoy' : 'Tus servicios de hoy'
              : 'Estado'}
          </p>

          {serviciosHoy.length === 0 ? (
            /* tiene asignaciones pero ninguna vigente hoy */
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3.5">
              <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700">
                Ninguno de tus servicios está activo hoy. Contactá a tu supervisor si creés que es un error.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {serviciosHoy.map(a => {
                const svc          = a.expand?.servicio
                // "En servicio" si:
                //  - la última fichada es entrada para este servicio específico, O
                //  - la última fichada es entrada sin servicio asociado (campo vacío → fallback global)
                const esEste = enServicio && (
                  !servicioActual          // fichada sin servicio → aplica a todos
                  || servicioActual === a.servicio   // fichada con servicio → solo el que coincide
                )
                return (
                  <Link
                    key={a.id}
                    to="/asistencia"
                    className={`flex items-center gap-3 bg-white rounded-2xl px-4 py-3.5 active:bg-stone-50 transition-colors border ${
                      esEste ? 'border-emerald-200 bg-emerald-50/40' : 'border-stone-100'
                    }`}
                  >
                    {/* indicador de estado */}
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      esEste ? 'bg-emerald-100' : 'bg-stone-100'
                    }`}>
                      {esEste
                        ? <LogIn  size={17} className="text-emerald-600" />
                        : <LogOut size={17} className="text-slate-400"   />}
                    </div>

                    {/* nombre + localizacion */}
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

                    {/* badge estado */}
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

      {/* Accesos rápidos */}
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
function HomeAdmin({ user, rol }: { user: Record<string, unknown> | null; rol: RolUsuario }) {
  const { data: empleados   = [] } = useEmpleados()
  const { data: clientes    = [] } = useClientes()
  const { data: servicios   = [] } = useServicios()
  const { data: maquinas    = [] } = useMaquinas()
  const { data: asistencias = [] } = useAsistencias()
  const { data: usuarios    = [] } = useUsuarios()

  const empleadosActivos = empleados.filter(e => e.estado === 'activo').length
  const serviciosActivos = servicios.filter(s => s.estado === 'activo').length
  const maquinasOp       = maquinas.filter(m => m.estado === 'operativa').length
  // Empleados únicos que ficharon entrada hoy
  const fichadosHoy      = new Set(
    asistencias.filter(f => f.tipo === 'entrada').map(f => f.empleado),
  ).size

  // Módulos en orden alfabético
  const modulesBase = [
    { to: '/asistencia',  label: 'Asistencia', Icon: CalendarCheck,  iconBg: 'bg-teal-600',   count: fichadosHoy,      subtitle: 'ficharon hoy'      },
    { to: '/clientes',    label: 'Clientes',   Icon: Building2,      iconBg: 'bg-slate-700',  count: clientes.length,  subtitle: 'registrados'       },
    { to: '/supervision', label: 'Control',    Icon: ClipboardCheck, iconBg: 'bg-amber-600',  count: serviciosActivos, subtitle: 'servicios activos' },
    { to: '/deposito',    label: 'Depósito',   Icon: Warehouse,      iconBg: 'bg-slate-600',  count: maquinasOp,       subtitle: 'máq. operativas'   },
    { to: '/personal',    label: 'Personal',   Icon: Users,          iconBg: 'bg-teal-500',   count: empleadosActivos, subtitle: 'activos'           },
    { to: '/servicios',   label: 'Servicios',  Icon: Briefcase,      iconBg: 'bg-violet-500', count: serviciosActivos, subtitle: 'activos'           },
  ]

  // Usuarios solo visible para admin
  const modules = rol === 'admin'
    ? [...modulesBase, { to: '/usuarios', label: 'Usuarios', Icon: ShieldCheck, iconBg: 'bg-rose-700', count: usuarios.length, subtitle: 'registrados' }]
    : modulesBase

  return (
    <div className="px-4 py-5 space-y-7">
      <div className="pt-1">
        <p className="text-sm text-slate-400">{greeting()},</p>
        <h1 className="text-2xl font-bold text-slate-800 mt-0.5">{firstName(user)}</h1>
        <span className="inline-block mt-2 text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-100">
          {rolLabel[rol]}
        </span>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Módulos</p>
        <div className="grid grid-cols-3 gap-2.5">
          {modules.map(({ to, label, Icon, iconBg, count, subtitle }) => (
            <Link key={to} to={to}
              className="bg-white border border-stone-100 rounded-xl p-3 flex flex-col gap-3 active:bg-stone-50 transition-colors">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconBg}`}>
                <Icon size={17} strokeWidth={1.75} className="text-white" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-800 leading-none">{count}</p>
                <p className="text-[10px] text-slate-400 mt-1 leading-tight">{subtitle}</p>
                <p className="text-xs font-semibold text-slate-600 mt-1.5">{label}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Raíz ──────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const { user, rol } = useAuth()
  if (rol === 'operario') return <HomeOperario user={user} rol={rol} />
  return <HomeAdmin user={user} rol={rol} />
}
