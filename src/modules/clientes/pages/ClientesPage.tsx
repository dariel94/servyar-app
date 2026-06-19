import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Building2, Plus, Users } from 'lucide-react'
import { useClientes } from '../hooks/useClientes'
import ClienteCard from '../components/ClienteCard'
import type { Cliente } from '../types'
import PageHeader from '../../../components/ui/PageHeader'
import Toolbar from '../../../components/ui/Toolbar'
import DataTable, { type ColDef } from '../../../components/ui/DataTable'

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
  const [sortKey, setSortKey] = useState('razon_social')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const { data: clientes, isLoading } = useClientes(search)

  const sorted = (clientes ?? []).sort((a, b) => {
    const av = (a[sortKey as keyof Cliente] as string) ?? ''
    const bv = (b[sortKey as keyof Cliente] as string) ?? ''
    return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
  })

  function handleSort(key: string) {
    if (key === sortKey) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  return (
    <div className="flex flex-col h-full bg-canvas">
      <PageHeader
        Icon={Building2}
        title="Clientes"
        count={clientes?.length}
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

      <Toolbar
        search={search}
        onSearch={setSearch}
        searchPlaceholder="Buscar por razón social…"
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
              {search ? 'Sin resultados para esa búsqueda' : 'No hay clientes registrados'}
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
          emptyMessage={search ? 'Sin resultados para esa búsqueda' : 'No hay clientes registrados'}
          className="flex-1"
        />
      </div>
    </div>
  )
}
