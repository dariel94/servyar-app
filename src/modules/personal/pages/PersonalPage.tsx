import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, Plus, UserCheck, Users, UserX } from 'lucide-react'
import { useEmpleados } from '../hooks/useEmpleados'
import EmpleadoCard from '../components/EmpleadoCard'
import { getFotoUrl } from '../api'
import { formatDateShort } from '../../../utils/format'
import type { EstadoEmpleado, Empleado } from '../types'
import PageHeader from '../../../components/ui/PageHeader'
import Toolbar from '../../../components/ui/Toolbar'
import DataTable, { type ColDef } from '../../../components/ui/DataTable'
import StatusPill, { type StatusVariant } from '../../../components/ui/StatusPill'
import FilterSelect from '../../../components/ui/FilterSelect'
import ContentPanel from '../../../components/ui/ContentPanel'
import EmptyState from '../../../components/ui/EmptyState'
import MetricCard from '../../../components/ui/MetricCard'
import { PUESTOS_PERSONAL, type PuestoPersonal } from '../constants'

type Filtro = 'todos' | EstadoEmpleado
type FiltroPuesto = 'todos' | PuestoPersonal

const ESTADO_VARIANT: Record<string, StatusVariant> = {
  activo:     'ok',
  inactivo:   'off',
  suspendido: 'warn',
}

const ESTADO_LABEL: Record<string, string> = {
  activo: 'Activo', inactivo: 'Inactivo', suspendido: 'Suspendido',
}

function getInitials(e: Empleado) {
  return `${e.nombre[0] ?? ''}${e.apellido[0] ?? ''}`.toUpperCase()
}

const COLS: ColDef<Empleado>[] = [
  {
    key: 'nombre',
    header: 'Empleado',
    sortable: true,
    render: e => {
      const fotoUrl = getFotoUrl(e)
      return (
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-accent-bg text-brand font-semibold text-[11px] flex items-center justify-center shrink-0 overflow-hidden ring-1 ring-accent-bd">
            {fotoUrl
              ? <img src={fotoUrl} alt="" className="w-full h-full object-cover" />
              : getInitials(e)
            }
          </div>
          <span className="font-medium text-fg">{e.apellido}, {e.nombre}</span>
        </div>
      )
    },
  },
  {
    key: 'legajo_num',
    header: 'Legajo',
    width: 150,
    sortable: true,
    render: e => e.legajo_num
      ? <span className="font-tabular text-fg-muted whitespace-nowrap">#{e.legajo_num}</span>
      : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'puesto',
    header: 'Puesto',
    width: 180,
    sortable: true,
    render: e => e.puesto
      ? <span className="text-fg-body truncate block max-w-44">{e.puesto}</span>
      : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'categoria',
    header: 'Categoría',
    width: 120,
    render: e => e.categoria
      ? <span className="text-fg-muted">{e.categoria}</span>
      : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'fecha_ingreso',
    header: 'Ingreso',
    width: 100,
    sortable: true,
    render: e => e.fecha_ingreso
      ? <span className="font-tabular text-fg-muted">{formatDateShort(e.fecha_ingreso)}</span>
      : <span className="text-fg-subtle">—</span>,
  },
  {
    key: 'estado',
    header: 'Estado',
    width: 110,
    render: e => (
      <StatusPill variant={ESTADO_VARIANT[e.estado] ?? 'off'}>
        {ESTADO_LABEL[e.estado] ?? e.estado}
      </StatusPill>
    ),
  },
]

export default function PersonalPage() {
  const navigate = useNavigate()
  const [search, setSearch]   = useState('')
  const [filtro, setFiltro]   = useState<Filtro>('todos')
  const [puesto, setPuesto]   = useState<FiltroPuesto>('todos')
  const [sortKey, setSortKey] = useState('nombre')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const { data: empleados, isLoading } = useEmpleados(search)

  function countFor(key: Filtro) {
    if (!empleados) return 0
    return empleados.filter(e =>
      (puesto === 'todos' || e.puesto === puesto)
      && (key === 'todos' || e.estado === key)
    ).length
  }

  const filtered = (empleados ?? [])
    .filter(e => filtro === 'todos' || e.estado === filtro)
    .filter(e => puesto === 'todos' || e.puesto === puesto)
    .sort((a, b) => {
      const av = (a[sortKey as keyof Empleado] as string) ?? ''
      const bv = (b[sortKey as keyof Empleado] as string) ?? ''
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
    })

  function handleSort(key: string) {
    if (key === sortKey) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const segments: { value: Filtro; label: string }[] = [
    { value: 'todos',      label: `Todos (${countFor('todos')})` },
    { value: 'activo',     label: `Activos (${countFor('activo')})` },
    { value: 'inactivo',   label: `Inactivos (${countFor('inactivo')})` },
    { value: 'suspendido', label: `Suspendidos (${countFor('suspendido')})` },
  ]
  const totalActivos = (empleados ?? []).filter(e => e.estado === 'activo').length
  const totalSuspendidos = (empleados ?? []).filter(e => e.estado === 'suspendido').length
  const totalInactivos = (empleados ?? []).filter(e => e.estado === 'inactivo').length

  return (
    <div className="flex h-full flex-col bg-canvas">
      <PageHeader
        Icon={Users}
        title="Personal"
        count={empleados?.length}
        subtitle="Gestión de empleados, legajos y situación laboral"
        actions={
          <Link
            to="/personal/nuevo"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-brand text-white text-[13px] font-medium hover:opacity-90 active:opacity-80 transition-opacity"
          >
            <Plus size={14} />
            Nuevo
          </Link>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-5 lg:min-h-0 lg:overflow-hidden lg:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard Icon={Users} label="Total" value={empleados?.length ?? 0} />
          <MetricCard Icon={UserCheck} label="Activos" value={totalActivos} tone="ok" />
          <MetricCard Icon={AlertTriangle} label="Suspendidos" value={totalSuspendidos} tone="warn" />
          <MetricCard Icon={UserX} label="Inactivos" value={totalInactivos} tone="off" />
        </div>

        <ContentPanel className="flex min-h-0 flex-1 flex-col">
          <Toolbar
            search={search}
            onSearch={setSearch}
            searchPlaceholder="Buscar por nombre o DNI…"
            segments={segments}
            activeSegment={filtro}
            onSegment={setFiltro}
            actions={
              <FilterSelect
                label="Puesto"
                value={puesto}
                defaultValue="todos"
                defaultLabel="Todos"
                options={PUESTOS_PERSONAL.map(item => ({ value: item, label: item }))}
                onChange={setPuesto}
              />
            }
          />

          <div className="space-y-3 p-3 lg:hidden">
            {isLoading && (
              <p className="py-16 text-center text-[13px] text-fg-muted">Cargando…</p>
            )}
            {!isLoading && filtered.length === 0 && (
              <EmptyState
                Icon={Users}
                title={
                  search || puesto !== 'todos'
                    ? 'Sin resultados para los filtros seleccionados'
                    : 'No hay empleados registrados'
                }
              />
            )}
            {!isLoading && filtered.map(e => <EmpleadoCard key={e.id} empleado={e} />)}
          </div>

          <div className="hidden min-h-0 flex-1 flex-col lg:flex">
            <DataTable
              cols={COLS}
              rows={filtered}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
              onRowClick={e => navigate(`/personal/${e.id}`)}
              loading={isLoading}
              emptyMessage={
                search || puesto !== 'todos'
                  ? 'Sin resultados para los filtros seleccionados'
                  : 'No hay empleados registrados'
              }
              className="flex-1"
            />
          </div>
        </ContentPanel>
      </div>
    </div>
  )
}
