import { Link } from 'react-router-dom'
import {
  Bell, ShieldX, ShieldAlert, Clock,
  ShoppingBag, CalendarX, Package, CheckCircle2, UserX, Mail, X,
  MapPin, AlarmClockOff, Shirt, Snowflake,
  type LucideIcon,
} from 'lucide-react'
import { useAlertas }           from '../hooks/useAlertas'
import type { Alerta, SeveridadAlerta, TipoAlerta } from '../types'

// ── Config ────────────────────────────────────────────────────────────────────

const tipoIcon: Record<TipoAlerta, LucideIcon> = {
  preocupacional_vencida:  ShieldX,
  preocupacional_proxima:  ShieldAlert,
  periodo_prueba:          Clock,
  pedido_pendiente:        ShoppingBag,
  licencia_pendiente:      CalendarX,
  hhee_pendiente:          Clock,
  stock_bajo:              Package,
  ausentismo:              UserX,
  geo_incorrecta:          MapPin,
  horario_incumplido:      AlarmClockOff,
  uniforme_renovacion:     Shirt,
  uniforme_estacional:     Snowflake,
}

const sevStyle: Record<SeveridadAlerta, {
  sectionBg: string; sectionText: string;
  cardBg: string; cardBorder: string;
  iconBg: string; iconColor: string;
  titleColor: string; descColor: string;
  label: string
}> = {
  critica: {
    sectionBg:   'bg-red-50',   sectionText: 'text-red-700',
    cardBg:      'bg-white',    cardBorder:  'border-red-100',
    iconBg:      'bg-red-100',  iconColor:   'text-red-500',
    titleColor:  'text-red-800', descColor:  'text-red-500',
    label: 'Críticas',
  },
  advertencia: {
    sectionBg:   'bg-amber-50',   sectionText: 'text-amber-700',
    cardBg:      'bg-white',      cardBorder:  'border-amber-100',
    iconBg:      'bg-amber-100',  iconColor:   'text-amber-500',
    titleColor:  'text-amber-800', descColor:  'text-amber-600',
    label: 'Advertencias',
  },
  info: {
    sectionBg:   'bg-slate-50',   sectionText: 'text-slate-600',
    cardBg:      'bg-white',      cardBorder:  'border-stone-100',
    iconBg:      'bg-slate-100',  iconColor:   'text-slate-500',
    titleColor:  'text-slate-800', descColor:  'text-slate-400',
    label: 'Informativas',
  },
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildAusentismoMailto(empleados: { apellido: string; nombre: string }[]): string {
  const fecha = new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })
  const lista = empleados.map((e, i) => `${i + 1}. ${e.apellido}, ${e.nombre}`).join('\n')
  const subject = encodeURIComponent(`Alerta de ausentismo — ${fecha}`)
  const body = encodeURIComponent(
    `Alerta de ausentismo — ${fecha}\n\n` +
    `Los siguientes empleados no registraron fichada de entrada ayer:\n\n${lista}\n\n` +
    `— Sistema Servyar`
  )
  return `mailto:?subject=${subject}&body=${body}`
}

// ── Componente de alerta ──────────────────────────────────────────────────────

interface AlertaCardProps { alerta: Alerta; onDismiss: (id: string) => void }

function DismissButton({ onDismiss, id }: { onDismiss: (id: string) => void; id: string }) {
  return (
    <button
      onClick={e => { e.preventDefault(); e.stopPropagation(); onDismiss(id) }}
      className="p-2 rounded-lg text-slate-300 hover:text-slate-500 hover:bg-stone-100 transition-colors shrink-0"
      title="Descartar por hoy"
    >
      <X size={14} />
    </button>
  )
}

function AlertaCard({ alerta, onDismiss }: AlertaCardProps) {
  if (alerta.tipo === 'ausentismo') {
    return <AusentismoAlertaCard alerta={alerta} onDismiss={onDismiss} />
  }
  const s   = sevStyle[alerta.severidad]
  const Icon = tipoIcon[alerta.tipo]
  return (
    <Link
      to={alerta.enlace}
      className={`flex items-center gap-3 px-4 py-3.5 border-b last:border-b-0 border-stone-100 ${s.cardBg} active:bg-stone-50 transition-colors`}
    >
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${s.iconBg}`}>
        <Icon size={17} className={s.iconColor} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate ${s.titleColor}`}>{alerta.titulo}</p>
        {alerta.descripcion && (
          <p className={`text-xs mt-0.5 truncate ${s.descColor}`}>{alerta.descripcion}</p>
        )}
      </div>
      <DismissButton id={alerta.id} onDismiss={onDismiss} />
    </Link>
  )
}

function AusentismoAlertaCard({ alerta, onDismiss }: AlertaCardProps) {
  const s    = sevStyle[alerta.severidad]
  const Icon = tipoIcon[alerta.tipo]
  const empleados = alerta.metadata?.empleados ?? []

  return (
    <div className={`border-b last:border-b-0 border-stone-100 ${s.cardBg}`}>
      <Link
        to={alerta.enlace}
        className="flex items-center gap-3 px-4 py-3.5 active:bg-stone-50 transition-colors"
      >
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${s.iconBg}`}>
          <Icon size={17} className={s.iconColor} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold truncate ${s.titleColor}`}>{alerta.titulo}</p>
          {alerta.descripcion && (
            <p className={`text-xs mt-0.5 truncate ${s.descColor}`}>{alerta.descripcion}</p>
          )}
        </div>
        <DismissButton id={alerta.id} onDismiss={onDismiss} />
      </Link>
      {empleados.length > 0 && (
        <div className="px-4 pb-3 ml-12">
          <a
            href={buildAusentismoMailto(empleados)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 active:bg-amber-100 transition-colors"
          >
            <Mail size={12} />
            Notificar por mail
          </a>
        </div>
      )}
    </div>
  )
}

// ── Sección por severidad ─────────────────────────────────────────────────────

function SeccionAlertas({ severidad, alertas, onDismiss }: { severidad: SeveridadAlerta; alertas: Alerta[]; onDismiss: (id: string) => void }) {
  if (alertas.length === 0) return null
  const s = sevStyle[severidad]
  return (
    <div>
      <div className={`flex items-center justify-between px-4 py-2 ${s.sectionBg}`}>
        <p className={`text-xs font-semibold uppercase tracking-wide ${s.sectionText}`}>
          {s.label}
        </p>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${s.iconBg} ${s.iconColor}`}>
          {alertas.length}
        </span>
      </div>
      <div className="bg-white rounded-none overflow-hidden divide-y divide-stone-100">
        {alertas.map(a => <AlertaCard key={a.id} alerta={a} onDismiss={onDismiss} />)}
      </div>
    </div>
  )
}

// ── Página ────────────────────────────────────────────────────────────────────

export default function AlertasPage() {
  const { alertas, dismiss, isLoading, total, criticas } = useAlertas()

  const porSeveridad = {
    critica:    alertas.filter(a => a.severidad === 'critica'),
    advertencia: alertas.filter(a => a.severidad === 'advertencia'),
    info:       alertas.filter(a => a.severidad === 'info'),
  }

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-stone-100">
        <div className="flex items-center justify-between px-4 lg:px-8 py-3">
          <h1 className="text-base font-bold text-slate-800">Alertas</h1>
          {!isLoading && total > 0 && (
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              criticas > 0
                ? 'bg-red-100 text-red-600'
                : 'bg-amber-100 text-amber-600'
            }`}>
              {total} activa{total !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl">
        {isLoading ? (
          <div className="px-4 lg:px-8 py-4 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-stone-100 px-4 py-3.5 flex items-center gap-3 animate-pulse">
                <div className="w-9 h-9 rounded-xl bg-stone-200 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-40 rounded bg-stone-200" />
                  <div className="h-2.5 w-56 rounded bg-stone-100" />
                </div>
              </div>
            ))}
          </div>
        ) : total === 0 ? (
          <div className="flex flex-col items-center gap-3 py-20 text-slate-300">
            <CheckCircle2 size={44} strokeWidth={1} className="text-emerald-300" />
            <p className="text-sm text-slate-400 text-center font-medium">
              Sin alertas activas
            </p>
            <p className="text-xs text-slate-300 text-center">
              Todos los indicadores están en orden
            </p>
          </div>
        ) : (
          <div className="pb-6">
            <SeccionAlertas severidad="critica"     alertas={porSeveridad.critica}     onDismiss={dismiss} />
            <SeccionAlertas severidad="advertencia" alertas={porSeveridad.advertencia} onDismiss={dismiss} />
            <SeccionAlertas severidad="info"        alertas={porSeveridad.info}        onDismiss={dismiss} />
          </div>
        )}

        {/* Footer info */}
        {!isLoading && total > 0 && (
          <div className="px-4 lg:px-8 pb-8">
            <p className="text-xs text-slate-400 text-center">
              <Bell size={11} className="inline mr-1" />
              Las alertas se actualizan automáticamente
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
