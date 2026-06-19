/* Servyar app UI kit — shared helpers, lucide icon bridge, mock data.
   Exposes globals consumed by screens.jsx. */

// ── Lucide icon → React bridge ───────────────────────────────────────────────
function Lc({ name, size = 18, strokeWidth = 1.75, color = 'currentColor', style }) {
  const node = window.lucide && window.lucide.icons[name]
  if (!node) return null
  const el = window.lucide.createElement(node)
  el.setAttribute('width', size)
  el.setAttribute('height', size)
  el.setAttribute('stroke-width', strokeWidth)
  return <span style={{ display: 'inline-flex', color, ...style }} dangerouslySetInnerHTML={{ __html: el.outerHTML }} />
}

// ── Mock data ────────────────────────────────────────────────────────────────
const EMPLEADOS = [
  { id: '1042', nombre: 'Gabriel', apellido: 'Pérez',     puesto: 'Operario de limpieza', cat: 'B', legajo: '1042', ingreso: '12/03/24', estado: 'activo' },
  { id: '0871', nombre: 'Lucía',   apellido: 'Molina',    puesto: 'Supervisora',          cat: 'A', legajo: '0871', ingreso: '04/09/22', estado: 'activo' },
  { id: '1130', nombre: 'Diego',   apellido: 'Suárez',    puesto: 'Operario de seguridad',cat: 'B', legajo: '1130', ingreso: '21/01/25', estado: 'activo' },
  { id: '0654', nombre: 'Marina',  apellido: 'Acosta',    puesto: 'Operaria de limpieza', cat: 'C', legajo: '0654', ingreso: '17/06/21', estado: 'suspendido' },
  { id: '0420', nombre: 'Hernán',  apellido: 'Vega',      puesto: 'Operario de jardín',   cat: 'B', legajo: '0420', ingreso: '03/11/20', estado: 'inactivo' },
  { id: '1201', nombre: 'Sofía',   apellido: 'Ramírez',   puesto: 'Operaria de limpieza', cat: 'C', legajo: '1201', ingreso: '28/02/25', estado: 'activo' },
]

const SERVICIOS = [
  { id: 's1', nombre: 'Limpieza Clínica San Jorge', cliente: 'Clínica San Jorge S.A.', loc: 'Av. Pellegrini 1420', tipo: 'recurrente', estado: 'activo', operarios: 6, turnos: 'M/T/N' },
  { id: 's2', nombre: 'Seguridad Torre Catalinas',  cliente: 'Inmobiliaria Catalinas',  loc: 'Bouchard 680',        tipo: 'recurrente', estado: 'activo', operarios: 4, turnos: 'M/T' },
  { id: 's3', nombre: 'Mantenimiento Parque Norte', cliente: 'Municipalidad de Rosario',loc: 'Parque Norte s/n',    tipo: 'recurrente', estado: 'suspendido', operarios: 0, turnos: 'M' },
  { id: 's4', nombre: 'Evento Expo Construir 2026', cliente: 'Expo Eventos S.R.L.',     loc: 'La Rural, CABA',      tipo: 'una_vez',    estado: 'finalizado', operarios: 0, turnos: 'M/T' },
]

const MODULES = [
  { to: 'asistencia',   label: 'Asistencia',   icon: 'CalendarCheck',  bg: 'var(--teal-600)',     count: 38, sub: 'ficharon hoy' },
  { to: 'clientes',     label: 'Clientes',     icon: 'Building2',      bg: 'var(--slate-700)',    count: 23, sub: 'registrados' },
  { to: 'supervision',  label: 'Control',      icon: 'ClipboardCheck', bg: 'var(--amber-600)',    count: 12, sub: 'serv. activos' },
  { to: 'deposito',     label: 'Depósito',     icon: 'Warehouse',      bg: 'var(--slate-600)',    count: 9,  sub: 'máq. operativas' },
  { to: 'operativos',   label: 'Operativos',   icon: 'Star',           bg: 'var(--accent-orange)',count: 3,  sub: 'en curso' },
  { to: 'personal',     label: 'Personal',     icon: 'Users',          bg: 'var(--teal-500)',     count: 48, sub: 'activos' },
  { to: 'presupuestos', label: 'Presupuestos', icon: 'FileText',       bg: 'var(--accent-indigo)',count: 4,  sub: 'abiertos' },
  { to: 'servicios',    label: 'Servicios',    icon: 'Briefcase',      bg: 'var(--accent-violet)',count: 12, sub: 'activos' },
]

const ALERTAS = [
  { sev: 'critica',      titulo: 'Preocupacional vencido', desc: 'Acosta, Marina — venció hace 3 días' },
  { sev: 'advertencia',  titulo: 'Período de prueba', desc: 'Ramírez, Sofía — vence en 6 días' },
  { sev: 'advertencia',  titulo: 'Faltante de dotación', desc: 'Parque Norte — 2 operarios sin cubrir' },
]

const ESTADO_TONE = { activo: 'ok', operativa: 'ok', suspendido: 'warn', inactivo: 'off', finalizado: 'off' }
const ESTADO_LABEL = { activo: 'Activo', suspendido: 'Suspendido', inactivo: 'Inactivo', finalizado: 'Finalizado' }

Object.assign(window, { Lc, EMPLEADOS, SERVICIOS, MODULES, ALERTAS, ESTADO_TONE, ESTADO_LABEL })
