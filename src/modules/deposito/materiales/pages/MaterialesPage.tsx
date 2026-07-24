import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Boxes, Package, PackageCheck, Plus, SearchX } from 'lucide-react'
import PageHeader from '../../../../components/ui/PageHeader'
import MetricCard from '../../../../components/ui/MetricCard'
import ContentPanel from '../../../../components/ui/ContentPanel'
import Toolbar from '../../../../components/ui/Toolbar'
import DataTable, { type ColDef } from '../../../../components/ui/DataTable'
import EmptyState from '../../../../components/ui/EmptyState'
import StatusPill from '../../../../components/ui/StatusPill'
import { useMaterialesByServicio } from '../hooks/useMateriales'
import { getFotoUrl } from '../api'
import type { Material } from '../types'

type FiltroStock = 'todos' | 'disponible' | 'bajo' | 'sin_stock'

function estadoStock(material: Material): FiltroStock {
  if (material.stock_actual <= 0) return 'sin_stock'
  if (material.stock_minimo > 0 && material.stock_actual <= material.stock_minimo) return 'bajo'
  return 'disponible'
}

const COLS: ColDef<Material>[] = [
  {
    key: 'nombre',
    header: 'Material',
    sortable: true,
    render: material => {
      const foto = getFotoUrl(material)
      return (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-accent-bg text-brand ring-1 ring-accent-bd">
            {foto ? <img src={foto} alt="" className="h-full w-full object-cover" /> : <Package size={14} />}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-fg">{material.nombre}</p>
            <p className="truncate text-[11px] text-fg-muted">{material.descripcion || 'Sin descripción'}</p>
          </div>
        </div>
      )
    },
  },
  { key: 'unidad', header: 'Unidad', width: 110, render: material => material.unidad || '—' },
  {
    key: 'stock_actual',
    header: 'Stock actual',
    width: 140,
    sortable: true,
    render: material => (
      <span className="whitespace-nowrap font-tabular font-medium text-fg">
        {material.stock_actual} {material.unidad}
      </span>
    ),
  },
  {
    key: 'stock_minimo',
    header: 'Stock mínimo',
    width: 140,
    sortable: true,
    render: material => material.stock_minimo > 0
      ? <span className="whitespace-nowrap font-tabular text-fg-muted">{material.stock_minimo} {material.unidad}</span>
      : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'estado',
    header: 'Estado',
    width: 130,
    render: material => {
      const estado = estadoStock(material)
      return (
        <StatusPill variant={estado === 'disponible' ? 'ok' : estado === 'bajo' ? 'warn' : 'crit'}>
          {estado === 'disponible' ? 'Disponible' : estado === 'bajo' ? 'Stock bajo' : 'Sin stock'}
        </StatusPill>
      )
    },
  },
]

export default function MaterialesPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const servicioId = params.get('servicio') ?? ''
  const query = servicioId ? `?servicio=${servicioId}` : ''
  const { data: materiales = [], isLoading } = useMaterialesByServicio(servicioId)
  const [search, setSearch] = useState('')
  const [filtro, setFiltro] = useState<FiltroStock>('todos')
  const [sortKey, setSortKey] = useState('nombre')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const counts = useMemo(() => ({
    disponible: materiales.filter(material => estadoStock(material) === 'disponible').length,
    bajo: materiales.filter(material => estadoStock(material) === 'bajo').length,
    sin_stock: materiales.filter(material => estadoStock(material) === 'sin_stock').length,
  }), [materiales])

  const filtered = materiales
    .filter(material => filtro === 'todos' || estadoStock(material) === filtro)
    .filter(material => !search || `${material.nombre} ${material.descripcion} ${material.unidad}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const av = String(a[sortKey as keyof Material] ?? '')
      const bv = String(b[sortKey as keyof Material] ?? '')
      return sortDir === 'asc' ? av.localeCompare(bv, 'es-AR', { numeric: true }) : bv.localeCompare(av, 'es-AR', { numeric: true })
    })

  function handleSort(key: string) {
    if (key === sortKey) setSortDir(value => value === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  return (
    <div className="flex h-full flex-col bg-canvas">
      <PageHeader
        Icon={Package}
        title="Materiales"
        count={materiales.length}
        subtitle="Consumibles y existencias del servicio"
        actions={
          <div className="flex items-center gap-2">
            <Link to="/deposito" className="rounded-lg p-2 text-fg-muted hover:bg-surface-hover" aria-label="Volver">
              <ArrowLeft size={16} />
            </Link>
            {servicioId && (
              <Link to={`/deposito/materiales/nuevo${query}`} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-brand px-3 text-[13px] font-medium text-white">
                <Plus size={14} /> Nuevo
              </Link>
            )}
          </div>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 lg:min-h-0 lg:overflow-hidden lg:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard Icon={Boxes} label="Total" value={materiales.length} />
          <MetricCard Icon={PackageCheck} label="Disponibles" value={counts.disponible} tone="ok" />
          <MetricCard Icon={AlertTriangle} label="Stock bajo" value={counts.bajo} tone="warn" />
          <MetricCard Icon={SearchX} label="Sin stock" value={counts.sin_stock} tone="off" />
        </div>

        {!servicioId ? (
          <EmptyState Icon={Package} title="Seleccioná un servicio desde Depósito" />
        ) : (
          <ContentPanel className="flex min-h-0 flex-1 flex-col">
            <Toolbar
              search={search}
              onSearch={setSearch}
              searchPlaceholder="Buscar material, descripción o unidad…"
              segments={[
                { value: 'todos', label: `Todos (${materiales.length})` },
                { value: 'disponible', label: `Disponibles (${counts.disponible})` },
                { value: 'bajo', label: `Stock bajo (${counts.bajo})` },
                { value: 'sin_stock', label: `Sin stock (${counts.sin_stock})` },
              ]}
              activeSegment={filtro}
              onSegment={value => setFiltro(value as FiltroStock)}
            />
            <div className="space-y-3 p-3 lg:hidden">
              {!isLoading && filtered.length === 0 && <EmptyState Icon={Package} title="No hay materiales para los filtros seleccionados" />}
              {filtered.map(material => (
                <Link key={material.id} to={`/deposito/materiales/${material.id}/editar${query}`} className="flex items-center gap-3 rounded-xl border border-ui-border bg-surface p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-bg text-brand"><Package size={17} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-fg">{material.nombre}</span>
                    <span className="block text-[11px] text-fg-muted">Stock: {material.stock_actual} {material.unidad}</span>
                  </span>
                  <StatusPill variant={estadoStock(material) === 'disponible' ? 'ok' : estadoStock(material) === 'bajo' ? 'warn' : 'crit'}>
                    {estadoStock(material) === 'disponible' ? 'Disponible' : estadoStock(material) === 'bajo' ? 'Bajo' : 'Sin stock'}
                  </StatusPill>
                </Link>
              ))}
            </div>
            <div className="hidden min-h-0 flex-1 flex-col lg:flex">
              <DataTable cols={COLS} rows={filtered} loading={isLoading} sortKey={sortKey} sortDir={sortDir} onSort={handleSort}
                onRowClick={material => navigate(`/deposito/materiales/${material.id}/editar${query}`)}
                emptyMessage="No hay materiales para los filtros seleccionados" className="flex-1" />
            </div>
          </ContentPanel>
        )}
      </div>
    </div>
  )
}
