import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Clock3, PackageCheck, Plus, ShoppingCart, XCircle } from 'lucide-react'
import PageHeader from '../../../../components/ui/PageHeader'
import MetricCard from '../../../../components/ui/MetricCard'
import ContentPanel from '../../../../components/ui/ContentPanel'
import Toolbar from '../../../../components/ui/Toolbar'
import DataTable, { type ColDef } from '../../../../components/ui/DataTable'
import EmptyState from '../../../../components/ui/EmptyState'
import StatusPill, { type StatusVariant } from '../../../../components/ui/StatusPill'
import { usePedidos } from '../hooks/useMateriales'
import type { EstadoPedido, PedidoMaterial } from '../types'

const ESTADO_LABEL: Record<EstadoPedido, string> = {
  borrador: 'Borrador', pendiente: 'Pendiente', aprobado: 'Aprobado',
  rechazado: 'Rechazado', despachado: 'En camino', entregado: 'Entregado',
}
const ESTADO_VARIANT: Record<EstadoPedido, StatusVariant> = {
  borrador: 'off', pendiente: 'warn', aprobado: 'ok', rechazado: 'crit', despachado: 'info', entregado: 'ok',
}
type Filtro = 'todos' | EstadoPedido

const COLS: ColDef<PedidoMaterial>[] = [
  {
    key: 'id', header: 'Pedido', width: 130,
    render: pedido => <span className="font-tabular font-medium text-fg">#{pedido.id.slice(-6).toUpperCase()}</span>,
  },
  { key: 'solicitante_nombre', header: 'Solicitante', sortable: true, render: pedido => pedido.solicitante_nombre || '—' },
  {
    key: 'items', header: 'Ítems', width: 90,
    render: pedido => <span className="font-tabular text-fg-muted">{pedido.items?.length ?? 0}</span>,
  },
  {
    key: 'observaciones', header: 'Observaciones',
    render: pedido => <span className="block max-w-80 truncate text-fg-muted">{pedido.observaciones || '—'}</span>,
  },
  {
    key: 'estado', header: 'Estado', width: 130,
    render: pedido => <StatusPill variant={ESTADO_VARIANT[pedido.estado] ?? 'off'}>{ESTADO_LABEL[pedido.estado] ?? pedido.estado}</StatusPill>,
  },
]

export default function PedidosPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const servicioId = params.get('servicio') ?? ''
  const query = servicioId ? `?servicio=${servicioId}` : ''
  const { data: todos = [], isLoading } = usePedidos()
  const pedidos = servicioId ? todos.filter(pedido => pedido.servicio === servicioId) : []
  const [search, setSearch] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todos')

  const count = (estado: EstadoPedido) => pedidos.filter(pedido => pedido.estado === estado).length
  const filtered = pedidos.filter(pedido =>
    (filtro === 'todos' || pedido.estado === filtro)
    && (!search || `${pedido.id} ${pedido.solicitante_nombre} ${pedido.observaciones}`.toLowerCase().includes(search.toLowerCase())),
  )

  return (
    <div className="flex h-full flex-col bg-canvas">
      <PageHeader
        Icon={ShoppingCart}
        title="Pedidos de materiales"
        count={pedidos.length}
        subtitle="Solicitudes y seguimiento de abastecimiento"
        actions={
          <div className="flex items-center gap-2">
            <Link to="/deposito" className="rounded-lg p-2 text-fg-muted hover:bg-surface-hover" aria-label="Volver"><ArrowLeft size={16} /></Link>
            {servicioId && (
              <Link to={`/deposito/pedidos/nuevo${query}`} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-brand px-3 text-[13px] font-medium text-white">
                <Plus size={14} /> Nuevo
              </Link>
            )}
          </div>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 lg:min-h-0 lg:overflow-hidden lg:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard Icon={ShoppingCart} label="Total" value={pedidos.length} />
          <MetricCard Icon={Clock3} label="Pendientes" value={count('pendiente')} tone="warn" />
          <MetricCard Icon={CheckCircle2} label="Aprobados" value={count('aprobado')} tone="ok" />
          <MetricCard Icon={PackageCheck} label="Entregados" value={count('entregado')} tone="ok" />
        </div>

        {!servicioId ? (
          <EmptyState Icon={ShoppingCart} title="Seleccioná un servicio desde Depósito" />
        ) : (
          <ContentPanel className="flex min-h-0 flex-1 flex-col">
            <Toolbar
              search={search}
              onSearch={setSearch}
              searchPlaceholder="Buscar pedido o solicitante…"
              segments={[
                { value: 'todos', label: `Todos (${pedidos.length})` },
                { value: 'pendiente', label: `Pendientes (${count('pendiente')})` },
                { value: 'aprobado', label: `Aprobados (${count('aprobado')})` },
                { value: 'despachado', label: `En camino (${count('despachado')})` },
                { value: 'entregado', label: `Entregados (${count('entregado')})` },
                { value: 'rechazado', label: `Rechazados (${count('rechazado')})` },
              ]}
              activeSegment={filtro}
              onSegment={value => setFiltro(value as Filtro)}
            />
            <div className="space-y-3 p-3 lg:hidden">
              {!isLoading && filtered.length === 0 && <EmptyState Icon={XCircle} title="No hay pedidos para los filtros seleccionados" />}
              {filtered.map(pedido => (
                <Link key={pedido.id} to={`/deposito/pedidos/${pedido.id}${query}`} className="flex items-center gap-3 rounded-xl border border-ui-border bg-surface p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-bg text-brand"><ShoppingCart size={17} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-fg">Pedido #{pedido.id.slice(-6).toUpperCase()}</span>
                    <span className="block truncate text-[11px] text-fg-muted">{pedido.solicitante_nombre || 'Sin solicitante'} · {pedido.items?.length ?? 0} ítems</span>
                  </span>
                  <StatusPill variant={ESTADO_VARIANT[pedido.estado] ?? 'off'}>{ESTADO_LABEL[pedido.estado] ?? pedido.estado}</StatusPill>
                </Link>
              ))}
            </div>
            <div className="hidden min-h-0 flex-1 flex-col lg:flex">
              <DataTable cols={COLS} rows={filtered} loading={isLoading}
                onRowClick={pedido => navigate(`/deposito/pedidos/${pedido.id}${query}`)}
                emptyMessage="No hay pedidos para los filtros seleccionados" className="flex-1" />
            </div>
          </ContentPanel>
        )}
      </div>
    </div>
  )
}
