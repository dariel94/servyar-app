import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Building2, MapPin, Phone, Plus, Users } from 'lucide-react'
import { useClientes } from '../hooks/useClientes'
import ClienteCard from '../components/ClienteCard'
import type { Cliente } from '../types'
import PageHeader from '../../../components/ui/PageHeader'
import Toolbar from '../../../components/ui/Toolbar'
import DataTable, { type ColDef } from '../../../components/ui/DataTable'
import ContentPanel from '../../../components/ui/ContentPanel'
import FilterSelect from '../../../components/ui/FilterSelect'
import MetricCard from '../../../components/ui/MetricCard'

type FiltroContacto = 'todos' | 'con_contactos' | 'sin_contactos'

const COLS: ColDef<Cliente>[] = [
  {
    key: 'razon_social',
    header: 'Razón social',
    sortable: true,
    render: c => (
      <div className="flex items-center gap-2.5">
        <span className="w-7 h-7 rounded-md bg-surface-2 border border-ui-border flex items-center justify-center shrink-0">
          <Building2 size={14} className="text-fg-muted" strokeWidth={1.5} />
        </span>
        <span className="font-medium text-fg">{c.razon_social}</span>
      </div>
    ),
  },
  {
    key: 'nombre_fantasia',
    header: 'Nombre de fantasía',
    width: 220,
    sortable: true,
    render: c => c.nombre_fantasia && c.nombre_fantasia !== c.razon_social
      ? <span className="text-fg-body truncate block max-w-52">{c.nombre_fantasia}</span>
      : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'localidad',
    header: 'Localidad',
    width: 160,
    sortable: true,
    render: c => c.localidad
      ? <span className="text-fg-muted">{c.localidad}</span>
      : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'contactos',
    header: 'Contactos',
    width: 110,
    align: 'right',
    render: c => c.contactos?.length > 0
      ? (
        <span className="inline-flex items-center gap-1 text-fg-muted">
          <Users size={12} className="text-fg-subtle" />
          {c.contactos.length}
        </span>
      )
      : <span className="text-fg-subtle">—</span>,
  },
]

export default function ClientesPage() {
  const navigate = useNavigate()
  const [search, setSearch]   = useState('')
  const [contactos, setContactos] = useState<FiltroContacto>('todos')
  const [localidad, setLocalidad] = useState('todas')
  const [sortKey, setSortKey] = useState('razon_social')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const { data: clientes, isLoading } = useClientes(search)

  const localidades = [...new Set((clientes ?? []).map(c => c.localidad).filter(Boolean))].sort()
  const filtered = (clientes ?? [])
    .filter(c => contactos === 'todos'
      || (contactos === 'con_contactos' ? c.contactos?.length > 0 : !c.contactos?.length))
    .filter(c => localidad === 'todas' || c.localidad === localidad)
  const sorted = [...filtered].sort((a, b) => {
    const av = (a[sortKey as keyof Cliente] as string) ?? ''
    const bv = (b[sortKey as keyof Cliente] as string) ?? ''
    return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
  })

  function handleSort(key: string) {
    if (key === sortKey) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  function countFor(key: FiltroContacto) {
    const base = (clientes ?? []).filter(c => localidad === 'todas' || c.localidad === localidad)
    if (key === 'todos') return base.length
    return base.filter(c => key === 'con_contactos' ? c.contactos?.length > 0 : !c.contactos?.length).length
  }

  const segments = [
    { value: 'todos' as const, label: `Todos (${countFor('todos')})` },
    { value: 'con_contactos' as const, label: `Con contactos (${countFor('con_contactos')})` },
    { value: 'sin_contactos' as const, label: `Sin contactos (${countFor('sin_contactos')})` },
  ]
  const clientesConContactos = (clientes ?? []).filter(c => c.contactos?.length > 0).length
  const totalContactos = (clientes ?? []).reduce((total, c) => total + (c.contactos?.length ?? 0), 0)

  return (
    <div className="flex flex-col h-full bg-canvas">
      <PageHeader
        Icon={Building2}
        title="Clientes"
        count={clientes?.length}
        subtitle="Empresas, contactos y localizaciones"
        actions={
          <Link
            to="/clientes/nuevo"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-brand text-white text-[13px] font-medium hover:opacity-90 active:opacity-80 transition-opacity"
          >
            <Plus size={14} />
            Nuevo
          </Link>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-5 lg:min-h-0 lg:overflow-hidden lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard Icon={Building2} label="Total" value={clientes?.length ?? 0} />
        <MetricCard Icon={Users} label="Con contactos" value={clientesConContactos} tone="ok" />
        <MetricCard Icon={MapPin} label="Localidades" value={localidades.length} />
        <MetricCard Icon={Phone} label="Contactos cargados" value={totalContactos} />
      </div>
      <ContentPanel className="flex min-h-0 flex-1 flex-col">
      <Toolbar
        search={search}
        onSearch={setSearch}
        searchPlaceholder="Buscar por razón social…"
        segments={segments}
        activeSegment={contactos}
        onSegment={setContactos}
        actions={
          <FilterSelect
            label="Localidad"
            value={localidad}
            defaultValue="todas"
            defaultLabel="Todas"
            options={localidades.map(item => ({ value: item, label: item }))}
            onChange={setLocalidad}
          />
        }
      />

      {/* ── Vista mobile: cards ─────────────────────────────────── */}
      <div className="lg:hidden flex-1 overflow-y-auto bg-surface">
        {isLoading && (
          <p className="text-center text-fg-muted py-16 text-[13px]">Cargando…</p>
        )}
        {!isLoading && sorted.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-20 text-fg-subtle">
            <Building2 size={44} strokeWidth={1} />
            <p className="text-[13px] text-fg-muted">
              {search || contactos !== 'todos' || localidad !== 'todas'
                ? 'Sin resultados para los filtros seleccionados'
                : 'No hay clientes registrados'}
            </p>
          </div>
        )}
        {!isLoading && sorted.map(c => <ClienteCard key={c.id} cliente={c} />)}
      </div>

      {/* ── Vista desktop: tabla ────────────────────────────────── */}
      <div className="hidden lg:flex flex-col flex-1 min-h-0 bg-surface">
        <DataTable
          cols={COLS}
          rows={sorted}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={handleSort}
          onRowClick={c => navigate(`/clientes/${c.id}`)}
          loading={isLoading}
          emptyMessage={
            search || contactos !== 'todos' || localidad !== 'todas'
              ? 'Sin resultados para los filtros seleccionados'
              : 'No hay clientes registrados'
          }
          className="flex-1"
        />
      </div>
      </ContentPanel>
      </div>
    </div>
  )
}
