import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Archive, Briefcase, CheckCircle2, CirclePause, Plus, MapPin, RefreshCw, Clock, Users } from 'lucide-react'
import { useServicios } from '../hooks/useServicios'
import ServicioCard from '../components/ServicioCard'
import type { EstadoServicio, Servicio } from '../types'
import { useAllTurnosActivos, useTurnosByEmpleado } from '../../turnos/hooks/useTurnos'
import { useEmpleados, useEmpleadoByUsuario } from '../../personal/hooks/useEmpleados'
import { useAuth } from '../../../hooks/useAuth'
import { formatDateShort } from '../../../utils/format'
import PageHeader from '../../../components/ui/PageHeader'
import Toolbar from '../../../components/ui/Toolbar'
import DataTable, { type ColDef } from '../../../components/ui/DataTable'
import StatusPill, { type StatusVariant } from '../../../components/ui/StatusPill'
import ContentPanel from '../../../components/ui/ContentPanel'
import FilterSelect from '../../../components/ui/FilterSelect'
import MetricCard from '../../../components/ui/MetricCard'

type Filtro = 'todos' | EstadoServicio

const ESTADO_VARIANT: Record<string, StatusVariant> = {
  activo:     'ok',
  suspendido: 'warn',
  finalizado: 'off',
}
const ESTADO_LABEL: Record<string, string> = {
  activo: 'Activo', suspendido: 'Suspendido', finalizado: 'Finalizado',
}

// ── Vista para operario ────────────────────────────────────────────────────────
function ServiciosOperario() {
  const { user } = useAuth()
  const userId = (user as Record<string, unknown>)?.['id'] as string ?? ''

  const { data: empleado }                     = useEmpleadoByUsuario(userId)
  const { data: turnos = [], isLoading }       = useTurnosByEmpleado(empleado?.id ?? '')
  const { data: servicios = [] }               = useServicios()

  const serviciosIds = new Set(turnos.map(a => a.servicio))
  const misServicios = servicios.filter(s => serviciosIds.has(s.id))

  if (isLoading) return <p className="text-center text-fg-muted py-16 text-[13px]">Cargando…</p>

  if (!empleado) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center px-6">
        <Briefcase size={44} strokeWidth={1} className="text-fg-subtle" />
        <p className="text-[13px] text-fg-muted">Tu cuenta no está vinculada a un empleado.</p>
        <p className="text-[12px] text-fg-subtle">Pedile a un admin que te vincule.</p>
      </div>
    )
  }

  if (misServicios.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center px-6">
        <Briefcase size={44} strokeWidth={1} className="text-fg-subtle" />
        <p className="text-[13px] text-fg-muted">No tenés servicios asignados actualmente.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="px-4 py-2.5 bg-surface-2 border-b border-ui-border">
        <p className="text-[12px] text-fg-muted">
          {misServicios.length} servicio{misServicios.length !== 1 ? 's' : ''} asignado{misServicios.length !== 1 ? 's' : ''}
        </p>
      </div>
      {misServicios.map(s => (
        <ServicioCard key={s.id} servicio={s} operarios={[]} />
      ))}
    </div>
  )
}

// ── Vista para admin/supervisor/gerencia ──────────────────────────────────────
export default function ServiciosPage() {
  const { rol } = useAuth()
  // Encargado tiene acceso limitado (solo fichadas de su equipo): reusa la
  // vista acotada de operario en vez del listado completo de servicios.
  if (rol === 'operario' || rol === 'encargado') return <ServiciosOperario />
  return <ServiciosAdminPage />
}

function ServiciosAdminPage() {
  const navigate = useNavigate()
  const [search, setSearch]   = useState('')
  const [filtro, setFiltro]   = useState<Filtro>('todos')
  const [cliente, setCliente] = useState('todos')
  const [sortKey, setSortKey] = useState('nombre')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const { data: servicios, isLoading }      = useServicios(search)
  const { data: turnosActivos = [] }        = useAllTurnosActivos()
  const { data: empleados = [] }            = useEmpleados()

  const asignadosPorServicio = useMemo(() => {
    const map: Record<string, number> = {}
    for (const asig of turnosActivos) {
      map[asig.servicio] = (map[asig.servicio] ?? 0) + 1
    }
    return map
  }, [turnosActivos])

  const operariosPorServicio = useMemo(() => {
    const map: Record<string, string[]> = {}
    for (const asig of turnosActivos) {
      const emp = empleados.find(e => e.id === asig.empleado)
      if (!emp) continue
      const nombre = `${emp.apellido} ${emp.nombre[0]}.`
      if (!map[asig.servicio]) map[asig.servicio] = []
      map[asig.servicio].push(nombre)
    }
    return map
  }, [turnosActivos, empleados])

  function countFor(key: Filtro) {
    if (!servicios) return 0
    const base = servicios.filter(s => cliente === 'todos' || s.nombre_cliente === cliente)
    return key === 'todos' ? base.length : base.filter(s => s.estado === key).length
  }

  const clientes = [...new Set((servicios ?? []).map(s => s.nombre_cliente).filter(Boolean))].sort()
  const filtered = (servicios ?? [])
    .filter(s => filtro === 'todos' || s.estado === filtro)
    .filter(s => cliente === 'todos' || s.nombre_cliente === cliente)
    .sort((a, b) => {
      const av = (a[sortKey as keyof Servicio] as string) ?? ''
      const bv = (b[sortKey as keyof Servicio] as string) ?? ''
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
    })

  function handleSort(key: string) {
    if (key === sortKey) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const segments: { value: Filtro; label: string }[] = [
    { value: 'todos',      label: `Todos (${countFor('todos')})` },
    { value: 'activo',     label: `Activos (${countFor('activo')})` },
    { value: 'suspendido', label: `Suspendidos (${countFor('suspendido')})` },
    { value: 'finalizado', label: `Finalizados (${countFor('finalizado')})` },
  ]
  const totalActivos = (servicios ?? []).filter(s => s.estado === 'activo').length
  const totalSuspendidos = (servicios ?? []).filter(s => s.estado === 'suspendido').length
  const totalFinalizados = (servicios ?? []).filter(s => s.estado === 'finalizado').length

  const cols: ColDef<Servicio>[] = [
    {
      key: 'nombre',
      header: 'Servicio',
      sortable: true,
      render: s => (
        <div>
          <p className="font-medium text-fg truncate max-w-56">{s.nombre}</p>
          {s.nombre_localizacion && (
            <p className="flex items-center gap-1 text-[11px] text-fg-muted mt-0.5 truncate">
              <MapPin size={10} />
              {s.nombre_localizacion}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'nombre_cliente',
      header: 'Cliente',
      width: 180,
      sortable: true,
      render: s => s.nombre_cliente
        ? <span className="text-fg-body truncate block max-w-44">{s.nombre_cliente}</span>
        : <span className="text-fg-subtle">—</span>,
    },
    {
      key: 'tipo',
      header: 'Tipo',
      width: 120,
      render: s => (
        <span className="inline-flex items-center gap-1.5 text-fg-muted">
          {s.tipo === 'recurrente' ? <RefreshCw size={12} /> : <Clock size={12} />}
          {s.tipo === 'recurrente' ? 'Recurrente' : 'Una vez'}
        </span>
      ),
    },
    {
      key: 'fecha_inicio',
      header: 'Período',
      width: 150,
      sortable: true,
      render: s => {
        const desde = formatDateShort(s.fecha_inicio)
        const hasta = formatDateShort(s.fecha_fin)
        return desde || hasta
          ? <span className="font-tabular text-fg-muted text-[12px]">{desde ?? ''}{hasta ? ` → ${hasta}` : ''}</span>
          : <span className="text-fg-subtle">—</span>
      },
    },
    {
      key: 'cantidad_personal',
      header: 'Personal',
      width: 100,
      align: 'center',
      render: s => {
        const asig = asignadosPorServicio[s.id] ?? 0
        const plan = s.cantidad_personal ?? 0
        const full = plan > 0 && asig >= plan
        return (
          <span className={`inline-flex items-center gap-1 font-tabular ${full ? 'text-ok-fg' : 'text-fg-muted'}`}>
            <Users size={12} className={full ? 'text-ok-dot' : 'text-fg-subtle'} />
            {asig}{plan > 0 && <span className="text-fg-subtle">/{plan}</span>}
          </span>
        )
      },
    },
    {
      key: 'estado',
      header: 'Estado',
      width: 110,
      render: s => (
        <StatusPill variant={ESTADO_VARIANT[s.estado] ?? 'off'}>
          {ESTADO_LABEL[s.estado] ?? s.estado}
        </StatusPill>
      ),
    },
  ]

  return (
    <div className="flex flex-col h-full bg-canvas">
      <PageHeader
        Icon={Briefcase}
        title="Servicios"
        count={servicios?.length}
        subtitle="Operación, dotación y seguimiento por cliente"
        actions={
          <Link
            to="/servicios/nuevo"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-brand text-white text-[13px] font-medium hover:opacity-90 active:opacity-80 transition-opacity"
          >
            <Plus size={14} />
            Nuevo
          </Link>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-5 lg:min-h-0 lg:overflow-hidden lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard Icon={Briefcase} label="Total" value={servicios?.length ?? 0} />
        <MetricCard Icon={CheckCircle2} label="Activos" value={totalActivos} tone="ok" />
        <MetricCard Icon={CirclePause} label="Suspendidos" value={totalSuspendidos} tone="warn" />
        <MetricCard Icon={Archive} label="Finalizados" value={totalFinalizados} tone="off" />
      </div>
      <ContentPanel className="flex min-h-0 flex-1 flex-col">
      <Toolbar
        search={search}
        onSearch={setSearch}
        searchPlaceholder="Buscar por servicio o cliente…"
        segments={segments}
        activeSegment={filtro}
        onSegment={setFiltro}
        actions={
          <FilterSelect
            label="Cliente"
            value={cliente}
            defaultValue="todos"
            defaultLabel="Todos"
            options={clientes.map(item => ({ value: item, label: item }))}
            onChange={setCliente}
          />
        }
      />

      {/* ── Vista mobile: cards ─────────────────────────────────── */}
      <div className="lg:hidden flex-1 overflow-y-auto bg-surface">
        {isLoading && (
          <p className="text-center text-fg-muted py-16 text-[13px]">Cargando…</p>
        )}
        {!isLoading && filtered.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-20 text-fg-subtle">
            <Briefcase size={44} strokeWidth={1} />
            <p className="text-[13px] text-fg-muted">
              {search || filtro !== 'todos' || cliente !== 'todos'
                ? 'Sin resultados para los filtros seleccionados'
                : 'No hay servicios registrados'}
            </p>
          </div>
        )}
        {!isLoading && filtered.map(s => (
          <ServicioCard
            key={s.id}
            servicio={s}
            asignados={asignadosPorServicio[s.id]}
            operarios={operariosPorServicio[s.id]}
          />
        ))}
      </div>

      {/* ── Vista desktop: tabla ────────────────────────────────── */}
      <div className="hidden lg:flex flex-col flex-1 min-h-0 bg-surface">
        <DataTable
          cols={cols}
          rows={filtered}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={handleSort}
          onRowClick={s => navigate(`/servicios/${s.id}`)}
          loading={isLoading}
          emptyMessage={
            search || filtro !== 'todos' || cliente !== 'todos'
              ? 'Sin resultados para los filtros seleccionados'
              : 'No hay servicios registrados'
          }
          className="flex-1"
        />
      </div>
      </ContentPanel>
      </div>
    </div>
  )
}
