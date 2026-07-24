import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, FileText, CalendarDays, DollarSign } from 'lucide-react'
import { usePresupuestos } from '../hooks/usePresupuestos'
import { useAuth } from '../../../hooks/useAuth'
import type { EstadoPresupuesto, Presupuesto } from '../types'
import { formatDateShort } from '../../../utils/format'
import PageHeader from '../../../components/ui/PageHeader'
import Toolbar from '../../../components/ui/Toolbar'
import DataTable, { type ColDef } from '../../../components/ui/DataTable'
import StatusPill, { type StatusVariant } from '../../../components/ui/StatusPill'
import ContentPanel from '../../../components/ui/ContentPanel'

type Filtro = EstadoPresupuesto | 'todos'

const ESTADO_VARIANT: Record<EstadoPresupuesto, StatusVariant> = {
  borrador:  'off',
  enviado:   'info',
  aprobado:  'ok',
  rechazado: 'crit',
  vencido:   'warn',
}
const ESTADO_LABEL: Record<EstadoPresupuesto, string> = {
  borrador: 'Borrador', enviado: 'Enviado', aprobado: 'Aprobado',
  rechazado: 'Rechazado', vencido: 'Vencido',
}

function formatPeso(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

function clienteNombre(p: Presupuesto) {
  return p.expand?.cliente?.nombre_fantasia || p.expand?.cliente?.razon_social || ''
}

const COLS: ColDef<Presupuesto>[] = [
  {
    key: 'nombre',
    header: 'Presupuesto',
    sortable: true,
    render: p => (
      <div className="flex items-center gap-2.5">
        <FileText size={14} className="text-fg-subtle shrink-0" />
        <span className="font-medium text-fg truncate max-w-64">{p.nombre}</span>
      </div>
    ),
  },
  {
    key: 'cliente',
    header: 'Cliente',
    width: 200,
    render: p => {
      const nombre = clienteNombre(p)
      return nombre
        ? <span className="text-brand font-medium truncate block max-w-48">{nombre}</span>
        : <span className="text-fg-subtle">—</span>
    },
  },
  {
    key: 'fecha',
    header: 'Fecha',
    width: 110,
    sortable: true,
    render: p => p.fecha
      ? <span className="font-tabular text-fg-muted text-[12px]">{formatDateShort(p.fecha)}</span>
      : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'items',
    header: 'Ítems',
    width: 70,
    align: 'right',
    render: p => {
      const cnt = (p.items as unknown[])?.length ?? 0
      return cnt > 0
        ? <span className="font-tabular text-fg-muted">{cnt}</span>
        : <span className="text-fg-subtle">—</span>
    },
  },
  {
    key: 'monto_total',
    header: 'Monto',
    width: 140,
    align: 'right',
    sortable: true,
    render: p => p.monto_total > 0
      ? <span className="font-tabular text-fg font-medium">{formatPeso(p.monto_total)}</span>
      : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'estado',
    header: 'Estado',
    width: 110,
    render: p => (
      <StatusPill variant={ESTADO_VARIANT[p.estado] ?? 'off'}>
        {ESTADO_LABEL[p.estado] ?? p.estado}
      </StatusPill>
    ),
  },
]

const FILTROS: { value: Filtro; label: string }[] = [
  { value: 'todos',     label: 'Todos'     },
  { value: 'borrador',  label: 'Borrador'  },
  { value: 'enviado',   label: 'Enviado'   },
  { value: 'aprobado',  label: 'Aprobado'  },
  { value: 'rechazado', label: 'Rechazado' },
  { value: 'vencido',   label: 'Vencido'   },
]

export default function PresupuestosPage() {
  const navigate = useNavigate()
  const { can } = useAuth()
  const canManage = can('presupuestos', 'crear')
  const { data: presupuestos = [], isLoading } = usePresupuestos()

  const [busqueda, setBusqueda]       = useState('')
  const [filtroEstado, setFiltroEstado] = useState<Filtro>('todos')
  const [sortKey, setSortKey]         = useState('fecha')
  const [sortDir, setSortDir]         = useState<'asc' | 'desc'>('desc')

  function countFor(key: Filtro) {
    return key === 'todos' ? presupuestos.length : presupuestos.filter(p => p.estado === key).length
  }

  const filtrados = presupuestos
    .filter(p => {
      if (filtroEstado !== 'todos' && p.estado !== filtroEstado) return false
      if (busqueda) {
        const q = busqueda.toLowerCase()
        if (!p.nombre.toLowerCase().includes(q) && !clienteNombre(p).toLowerCase().includes(q)) return false
      }
      return true
    })
    .sort((a, b) => {
      let av: string | number = ''
      let bv: string | number = ''
      if (sortKey === 'monto_total') {
        av = a.monto_total ?? 0
        bv = b.monto_total ?? 0
        return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number)
      }
      av = (a[sortKey as keyof Presupuesto] as string) ?? ''
      bv = (b[sortKey as keyof Presupuesto] as string) ?? ''
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av))
    })

  function handleSort(key: string) {
    if (key === sortKey) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const segments = FILTROS.map(f => ({
    value: f.value,
    label: `${f.label} (${countFor(f.value)})`,
  }))

  return (
    <div className="flex flex-col h-full bg-canvas">
      <PageHeader
        Icon={FileText}
        title="Presupuestos"
        count={presupuestos.length}
        subtitle="Propuestas comerciales, estados y montos"
        actions={canManage ? (
          <Link
            to="/presupuestos/nuevo"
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
            <FileText size={40} strokeWidth={1} />
            <p className="text-[13px] text-fg-muted text-center">
              {presupuestos.length === 0 ? 'Sin presupuestos registrados' : 'Sin resultados para los filtros aplicados'}
            </p>
            {canManage && presupuestos.length === 0 && (
              <Link to="/presupuestos/nuevo" className="text-[13px] text-brand font-medium">Crear el primero</Link>
            )}
          </div>
        )}
        {!isLoading && filtrados.map(p => {
          const nombre = clienteNombre(p)
          const itemCount = (p.items as unknown[])?.length ?? 0
          return (
            <Link
              key={p.id}
              to={`/presupuestos/${p.id}`}
              className="block bg-surface rounded-lg border border-ui-border overflow-hidden active:bg-surface-hover transition-colors"
            >
              <div className="px-4 py-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-surface-2 border border-ui-border flex items-center justify-center shrink-0">
                  <FileText size={15} className="text-fg-muted" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    <p className="flex-1 text-[13px] font-semibold text-fg truncate">{p.nombre}</p>
                    <StatusPill variant={ESTADO_VARIANT[p.estado] ?? 'off'} className="shrink-0">
                      {ESTADO_LABEL[p.estado] ?? p.estado}
                    </StatusPill>
                  </div>
                  {nombre && (
                    <p className="text-[12px] text-brand mt-0.5 font-medium truncate">{nombre}</p>
                  )}
                  <div className="flex items-center gap-4 mt-1.5">
                    <span className="flex items-center gap-1 text-[11px] text-fg-muted">
                      <CalendarDays size={11} /> {formatDateShort(p.fecha)}
                    </span>
                    {p.monto_total > 0 && (
                      <span className="flex items-center gap-1 text-[11px] font-medium text-fg">
                        <DollarSign size={11} /> {formatPeso(p.monto_total)}
                      </span>
                    )}
                    {itemCount > 0 && (
                      <span className="text-[11px] text-fg-muted">
                        {itemCount} ítem{itemCount !== 1 ? 's' : ''}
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
          onRowClick={p => navigate(`/presupuestos/${p.id}`)}
          loading={isLoading}
          emptyMessage={presupuestos.length === 0 ? 'Sin presupuestos registrados' : 'Sin resultados para los filtros aplicados'}
          className="flex-1"
        />
      </div>
      </ContentPanel>
      </div>
    </div>
  )
}
