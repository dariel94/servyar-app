import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Star, CalendarDays, Users, DollarSign, Briefcase, PartyPopper, Hammer, Zap, RefreshCw, type LucideProps } from 'lucide-react'
import { useOperativos } from '../hooks/useOperativos'
import { useAuth } from '../../../hooks/useAuth'
import type { EstadoOperativo, TipoOperativo, Operativo } from '../types'
import { formatDateShort } from '../../../utils/format'
import PageHeader from '../../../components/ui/PageHeader'
import Toolbar from '../../../components/ui/Toolbar'
import DataTable, { type ColDef } from '../../../components/ui/DataTable'
import StatusPill, { type StatusVariant } from '../../../components/ui/StatusPill'
import ContentPanel from '../../../components/ui/ContentPanel'

// ── Config ────────────────────────────────────────────────────────────────────

const ESTADO_VARIANT: Record<EstadoOperativo, StatusVariant> = {
  planificado: 'info',
  en_curso:    'ok',
  finalizado:  'off',
  cancelado:   'crit',
}
const ESTADO_LABEL: Record<EstadoOperativo, string> = {
  planificado: 'Planificado', en_curso: 'En curso', finalizado: 'Finalizado', cancelado: 'Cancelado',
}

type TipoIcon = React.FC<LucideProps>
const TIPO_CONFIG: Record<TipoOperativo, { label: string; Icon: TipoIcon }> = {
  evento:    { label: 'Evento',        Icon: PartyPopper },
  obra:      { label: 'Obra',          Icon: Hammer      },
  extra:     { label: 'Trabajo extra', Icon: Zap         },
  reemplazo: { label: 'Reemplazo',     Icon: RefreshCw   },
}

function formatPeso(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

function clienteNombre(op: Operativo) {
  return op.expand?.cliente?.nombre_fantasia || op.expand?.cliente?.razon_social || ''
}

// ── Columnas desktop ──────────────────────────────────────────────────────────

const COLS: ColDef<Operativo>[] = [
  {
    key: 'nombre',
    header: 'Operativo',
    sortable: true,
    render: op => {
      const tipo = TIPO_CONFIG[op.tipo] ?? { label: op.tipo, Icon: Briefcase }
      return (
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-md bg-surface-2 border border-ui-border flex items-center justify-center shrink-0">
            <tipo.Icon size={13} className="text-fg-muted" />
          </span>
          <span className="font-medium text-fg truncate max-w-56">{op.nombre}</span>
        </div>
      )
    },
  },
  {
    key: 'cliente',
    header: 'Cliente',
    width: 180,
    render: op => {
      const nombre = clienteNombre(op)
      return nombre
        ? <span className="text-brand font-medium truncate block max-w-44">{nombre}</span>
        : <span className="text-fg-subtle">—</span>
    },
  },
  {
    key: 'tipo',
    header: 'Tipo',
    width: 120,
    sortable: true,
    render: op => (
      <span className="text-fg-muted">{TIPO_CONFIG[op.tipo]?.label ?? op.tipo}</span>
    ),
  },
  {
    key: 'fecha_inicio',
    header: 'Fecha',
    width: 160,
    sortable: true,
    render: op => op.fecha_inicio ? (
      <span className="font-tabular text-fg-muted text-[12px]">
        {formatDateShort(op.fecha_inicio)}
        {op.fecha_fin && <span className="text-fg-subtle"> → {formatDateShort(op.fecha_fin)}</span>}
      </span>
    ) : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'cantidad_personal',
    header: 'Personal',
    width: 90,
    align: 'right',
    render: op => op.cantidad_personal > 0
      ? (
        <span className="inline-flex items-center gap-1 font-tabular text-fg-muted">
          <Users size={12} className="text-fg-subtle" />
          {op.cantidad_personal}
        </span>
      )
      : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'monto_cliente',
    header: 'Monto',
    width: 140,
    align: 'right',
    sortable: true,
    render: op => op.monto_cliente > 0
      ? <span className="font-tabular text-fg font-medium">{formatPeso(op.monto_cliente)}</span>
      : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'estado',
    header: 'Estado',
    width: 110,
    render: op => (
      <StatusPill variant={ESTADO_VARIANT[op.estado] ?? 'off'}>
        {ESTADO_LABEL[op.estado] ?? op.estado}
      </StatusPill>
    ),
  },
]

// ── Página ────────────────────────────────────────────────────────────────────

type Filtro = EstadoOperativo | 'todos'

export default function OperativosPage() {
  const navigate = useNavigate()
  const { can } = useAuth()
  const canManage = can('operativos', 'crear')
  const { data: operativos = [], isLoading } = useOperativos()

  const [busqueda, setBusqueda]           = useState('')
  const [filtroEstado, setFiltroEstado]   = useState<Filtro>('todos')
  const [sortKey, setSortKey]             = useState('fecha_inicio')
  const [sortDir, setSortDir]             = useState<'asc' | 'desc'>('desc')

  function countFor(key: Filtro) {
    return key === 'todos' ? operativos.length : operativos.filter(op => op.estado === key).length
  }

  const filtrados = operativos
    .filter(op => {
      if (filtroEstado !== 'todos' && op.estado !== filtroEstado) return false
      if (busqueda) {
        const q = busqueda.toLowerCase()
        if (!op.nombre.toLowerCase().includes(q) && !clienteNombre(op).toLowerCase().includes(q)) return false
      }
      return true
    })
    .sort((a, b) => {
      if (sortKey === 'monto_cliente') {
        const diff = (a.monto_cliente ?? 0) - (b.monto_cliente ?? 0)
        return sortDir === 'asc' ? diff : -diff
      }
      if (sortKey === 'cantidad_personal') {
        const diff = (a.cantidad_personal ?? 0) - (b.cantidad_personal ?? 0)
        return sortDir === 'asc' ? diff : -diff
      }
      const av = (a[sortKey as keyof Operativo] as string) ?? ''
      const bv = (b[sortKey as keyof Operativo] as string) ?? ''
      return sortDir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av))
    })

  function handleSort(key: string) {
    if (key === sortKey) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const segments = (
    [
      { value: 'todos',       label: 'Todos' },
      { value: 'planificado', label: 'Planificados' },
      { value: 'en_curso',    label: 'En curso' },
      { value: 'finalizado',  label: 'Finalizados' },
      { value: 'cancelado',   label: 'Cancelados' },
    ] as { value: Filtro; label: string }[]
  ).map(f => ({ value: f.value, label: `${f.label} (${countFor(f.value)})` }))

  const emptyMsg = operativos.length === 0
    ? 'Sin operativos registrados'
    : 'Sin resultados para los filtros aplicados'

  return (
    <div className="flex flex-col h-full bg-canvas">
      <PageHeader
        Icon={Star}
        title="Operativos"
        count={operativos.length}
        subtitle="Eventos, obras y trabajos extraordinarios"
        actions={canManage ? (
          <Link
            to="/operativos/nuevo"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-brand text-white text-[13px] font-medium hover:opacity-90 active:opacity-80 transition-opacity"
          >
            <Plus size={14} />
            Nuevo
          </Link>
        ) : undefined}
      />

      <div className="flex flex-1 flex-col overflow-y-auto px-4 pb-5 lg:min-h-0 lg:overflow-hidden lg:px-6">
      <ContentPanel className="flex min-h-0 flex-1 flex-col">
      <Toolbar
        search={busqueda}
        onSearch={setBusqueda}
        searchPlaceholder="Buscar por nombre o cliente…"
        segments={segments}
        activeSegment={filtroEstado}
        onSegment={setFiltroEstado}
      />

      {/* ── Vista mobile: cards ─────────────────────────────────── */}
      <div className="lg:hidden flex-1 overflow-y-auto bg-canvas px-4 py-4 space-y-3">
        {isLoading && (
          <p className="text-center text-fg-muted py-16 text-[13px]">Cargando…</p>
        )}
        {!isLoading && filtrados.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-fg-subtle">
            <Star size={40} strokeWidth={1} />
            <p className="text-[13px] text-fg-muted text-center">{emptyMsg}</p>
            {canManage && operativos.length === 0 && (
              <Link to="/operativos/nuevo" className="text-[13px] text-brand font-medium">
                Registrar el primero
              </Link>
            )}
          </div>
        )}
        {!isLoading && filtrados.map(op => {
          const tipo    = TIPO_CONFIG[op.tipo] ?? { label: op.tipo, Icon: Briefcase }
          const nombre  = clienteNombre(op)
          return (
            <Link
              key={op.id}
              to={`/operativos/${op.id}`}
              className="block bg-surface rounded-lg border border-ui-border overflow-hidden active:bg-surface-hover transition-colors"
            >
              <div className="px-4 py-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-surface-2 border border-ui-border flex items-center justify-center shrink-0">
                  <tipo.Icon size={16} className="text-fg-muted" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    <p className="flex-1 text-[13px] font-semibold text-fg truncate">{op.nombre}</p>
                    <StatusPill variant={ESTADO_VARIANT[op.estado] ?? 'off'} className="shrink-0">
                      {ESTADO_LABEL[op.estado] ?? op.estado}
                    </StatusPill>
                  </div>
                  {nombre && (
                    <p className="text-[12px] text-brand mt-0.5 font-medium truncate">{nombre}</p>
                  )}
                  <p className="text-[11px] text-fg-muted mt-0.5">{tipo.label}</p>
                  <div className="flex items-center gap-4 mt-1.5">
                    {op.fecha_inicio && (
                      <span className="flex items-center gap-1 text-[11px] text-fg-muted">
                        <CalendarDays size={11} />
                        {formatDateShort(op.fecha_inicio)}
                        {op.fecha_fin && ` → ${formatDateShort(op.fecha_fin)}`}
                      </span>
                    )}
                    {op.cantidad_personal > 0 && (
                      <span className="flex items-center gap-1 text-[11px] text-fg-muted">
                        <Users size={11} /> {op.cantidad_personal} pers.
                      </span>
                    )}
                    {op.monto_cliente > 0 && (
                      <span className="flex items-center gap-1 text-[11px] text-fg-muted">
                        <DollarSign size={11} /> {formatPeso(op.monto_cliente)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {/* ── Vista desktop: tabla ────────────────────────────────── */}
      <div className="hidden lg:flex flex-col flex-1 min-h-0 bg-surface">
        <DataTable
          cols={COLS}
          rows={filtrados}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={handleSort}
          onRowClick={op => navigate(`/operativos/${op.id}`)}
          loading={isLoading}
          emptyMessage={emptyMsg}
          className="flex-1"
        />
      </div>
      </ContentPanel>
      </div>
    </div>
  )
}
