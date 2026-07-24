import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Ban, CheckCircle2, Plus, Wrench } from 'lucide-react'
import PageHeader from '../../../../components/ui/PageHeader'
import MetricCard from '../../../../components/ui/MetricCard'
import ContentPanel from '../../../../components/ui/ContentPanel'
import Toolbar from '../../../../components/ui/Toolbar'
import DataTable, { type ColDef } from '../../../../components/ui/DataTable'
import EmptyState from '../../../../components/ui/EmptyState'
import StatusPill, { type StatusVariant } from '../../../../components/ui/StatusPill'
import { useMaquinas, useUltimosTraslados } from '../hooks/useMaquinas'
import type { EstadoMaquina, Maquina } from '../types'
import { formatDateShort } from '../../../../utils/format'

const ESTADO_LABEL: Record<EstadoMaquina, string> = {
  operativa: 'Operativa', en_reparacion: 'En reparación', baja: 'Baja',
}
const ESTADO_VARIANT: Record<EstadoMaquina, StatusVariant> = {
  operativa: 'ok', en_reparacion: 'warn', baja: 'off',
}
type Filtro = 'todas' | EstadoMaquina

export default function MaquinasPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const servicioId = params.get('servicio') ?? ''
  const query = servicioId ? `?servicio=${servicioId}` : ''
  const [search, setSearch] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const { data: maquinas = [], isLoading } = useMaquinas()
  const { data: traslados = [] } = useUltimosTraslados()

  const servicioPorMaquina = useMemo(() => {
    const mapa = new Map<string, { id: string; nombre: string }>()
    for (const traslado of traslados) {
      if (!mapa.has(traslado.maquina) && traslado.servicio) {
        mapa.set(traslado.maquina, { id: traslado.servicio, nombre: traslado.expand?.servicio?.nombre ?? '' })
      }
    }
    return mapa
  }, [traslados])

  const delServicio = maquinas.filter(maquina =>
    !servicioId || maquina.servicio_actual === servicioId || servicioPorMaquina.get(maquina.id)?.id === servicioId,
  )
  const count = (estado: EstadoMaquina) => delServicio.filter(maquina => maquina.estado === estado).length
  const filtered = delServicio.filter(maquina =>
    (filtro === 'todas' || maquina.estado === filtro)
    && (!search || `${maquina.nombre} ${maquina.tipo} ${maquina.numero_serie}`.toLowerCase().includes(search.toLowerCase())),
  )

  const cols: ColDef<Maquina>[] = [
    {
      key: 'nombre', header: 'Máquina', sortable: true,
      render: maquina => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-bg text-brand ring-1 ring-accent-bd"><Wrench size={14} /></span>
          <span className="font-medium text-fg">{maquina.nombre}</span>
        </div>
      ),
    },
    { key: 'tipo', header: 'Tipo', width: 170, sortable: true, render: maquina => maquina.tipo || '—' },
    { key: 'numero_serie', header: 'N.º de serie', width: 160, render: maquina => <span className="whitespace-nowrap font-tabular text-fg-muted">{maquina.numero_serie || '—'}</span> },
    {
      key: 'fecha_ultimo_mantenimiento', header: 'Último mantenimiento', width: 170,
      render: maquina => maquina.fecha_ultimo_mantenimiento ? formatDateShort(maquina.fecha_ultimo_mantenimiento) : '—',
    },
    {
      key: 'estado', header: 'Estado', width: 140,
      render: maquina => <StatusPill variant={ESTADO_VARIANT[maquina.estado] ?? 'off'}>{ESTADO_LABEL[maquina.estado] ?? maquina.estado}</StatusPill>,
    },
  ]

  return (
    <div className="flex h-full flex-col bg-canvas">
      <PageHeader Icon={Wrench} title="Máquinas" count={delServicio.length} subtitle="Equipos asignados y transferibles entre servicios"
        actions={
          <div className="flex items-center gap-2">
            <Link to="/deposito" className="rounded-lg p-2 text-fg-muted hover:bg-surface-hover" aria-label="Volver"><ArrowLeft size={16} /></Link>
            {servicioId && <Link to={`/deposito/maquinas/nueva${query}`} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-brand px-3 text-[13px] font-medium text-white"><Plus size={14} /> Nueva</Link>}
          </div>
        }
      />
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 lg:min-h-0 lg:overflow-hidden lg:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard Icon={Wrench} label="Total" value={delServicio.length} />
          <MetricCard Icon={CheckCircle2} label="Operativas" value={count('operativa')} tone="ok" />
          <MetricCard Icon={AlertTriangle} label="En reparación" value={count('en_reparacion')} tone="warn" />
          <MetricCard Icon={Ban} label="Baja" value={count('baja')} tone="off" />
        </div>
        {!servicioId ? <EmptyState Icon={Wrench} title="Seleccioná un servicio desde Depósito" /> : (
          <ContentPanel className="flex min-h-0 flex-1 flex-col">
            <Toolbar search={search} onSearch={setSearch} searchPlaceholder="Buscar nombre, tipo o número de serie…"
              segments={[
                { value: 'todas', label: `Todas (${delServicio.length})` },
                { value: 'operativa', label: `Operativas (${count('operativa')})` },
                { value: 'en_reparacion', label: `En reparación (${count('en_reparacion')})` },
                { value: 'baja', label: `Baja (${count('baja')})` },
              ]}
              activeSegment={filtro} onSegment={value => setFiltro(value as Filtro)}
            />
            <div className="space-y-3 p-3 lg:hidden">
              {!isLoading && filtered.length === 0 && <EmptyState Icon={Wrench} title="No hay máquinas para los filtros seleccionados" />}
              {filtered.map(maquina => (
                <Link key={maquina.id} to={`/deposito/maquinas/${maquina.id}${query}`} className="flex items-center gap-3 rounded-xl border border-ui-border bg-surface p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-bg text-brand"><Wrench size={17} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-fg">{maquina.nombre}</span>
                    <span className="block truncate text-[11px] text-fg-muted">{maquina.tipo || 'Sin tipo'}{maquina.numero_serie ? ` · ${maquina.numero_serie}` : ''}</span>
                  </span>
                  <StatusPill variant={ESTADO_VARIANT[maquina.estado] ?? 'off'}>{ESTADO_LABEL[maquina.estado] ?? maquina.estado}</StatusPill>
                </Link>
              ))}
            </div>
            <div className="hidden min-h-0 flex-1 flex-col lg:flex">
              <DataTable cols={cols} rows={filtered} loading={isLoading} onRowClick={maquina => navigate(`/deposito/maquinas/${maquina.id}${query}`)}
                emptyMessage="No hay máquinas para los filtros seleccionados" className="flex-1" />
            </div>
          </ContentPanel>
        )}
      </div>
    </div>
  )
}
