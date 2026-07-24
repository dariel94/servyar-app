import { useState } from 'react'
import { AlertTriangle, ArrowLeft, Ban, CheckCircle2, Hammer, Plus, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import PageHeader from '../../../../components/ui/PageHeader'
import ContentPanel from '../../../../components/ui/ContentPanel'
import DataTable, { type ColDef } from '../../../../components/ui/DataTable'
import EmptyState from '../../../../components/ui/EmptyState'
import MetricCard from '../../../../components/ui/MetricCard'
import Toolbar from '../../../../components/ui/Toolbar'
import StatusPill, { type StatusVariant } from '../../../../components/ui/StatusPill'
import { useAuth } from '../../../../hooks/useAuth'
import { useCreateHerramienta, useHerramientasByServicio } from '../hooks/useHerramientas'
import type { EstadoHerramienta, Herramienta } from '../types'

const ESTADO_LABEL: Record<EstadoHerramienta, string> = {
  disponible: 'Disponible',
  en_uso: 'En uso',
  en_reparacion: 'En reparación',
  baja: 'Baja',
}

const ESTADO_VARIANT: Record<EstadoHerramienta, StatusVariant> = {
  disponible: 'ok',
  en_uso: 'info',
  en_reparacion: 'warn',
  baja: 'off',
}

const COLS: ColDef<Herramienta>[] = [
  {
    key: 'nombre',
    header: 'Herramienta',
    render: herramienta => (
      <div>
        <p className="font-medium text-fg">{herramienta.nombre}</p>
        <p className="text-[11px] text-fg-muted">{herramienta.codigo}</p>
      </div>
    ),
  },
  {
    key: 'tipo',
    header: 'Tipo',
    width: 180,
    render: herramienta => herramienta.tipo || '—',
  },
  {
    key: 'marca_modelo',
    header: 'Marca / modelo',
    width: 200,
    render: herramienta => herramienta.marca_modelo || '—',
  },
  {
    key: 'estado',
    header: 'Estado',
    width: 140,
    render: herramienta => (
      <StatusPill variant={ESTADO_VARIANT[herramienta.estado] ?? 'off'}>
        {ESTADO_LABEL[herramienta.estado] ?? herramienta.estado}
      </StatusPill>
    ),
  },
]

export default function HerramientasPage() {
  const [params] = useSearchParams()
  const servicioId = params.get('servicio') ?? ''
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [filtro, setFiltro] = useState<'todos' | EstadoHerramienta>('todos')
  const { can } = useAuth()
  const puedeCrear = can('deposito_maquinas', 'crear')
  const { data: herramientas = [], isLoading } = useHerramientasByServicio(servicioId)
  const create = useCreateHerramienta()
  const count = (estado: EstadoHerramienta) => herramientas.filter(herramienta => herramienta.estado === estado).length
  const filtered = herramientas.filter(herramienta =>
    (filtro === 'todos' || herramienta.estado === filtro)
    && (!search || `${herramienta.nombre} ${herramienta.codigo} ${herramienta.tipo} ${herramienta.marca_modelo}`.toLowerCase().includes(search.toLowerCase())),
  )

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fd = new FormData(event.currentTarget)
    create.mutate({
      servicio: servicioId,
      codigo: String(fd.get('codigo') ?? ''),
      nombre: String(fd.get('nombre') ?? ''),
      tipo: String(fd.get('tipo') ?? ''),
      marca_modelo: String(fd.get('marca_modelo') ?? ''),
      numero_serie: String(fd.get('numero_serie') ?? ''),
      estado: String(fd.get('estado') ?? 'disponible') as EstadoHerramienta,
      fecha_alta: String(fd.get('fecha_alta') ?? ''),
      observaciones: String(fd.get('observaciones') ?? ''),
    }, {
      onSuccess: () => {
        setShowForm(false)
        event.currentTarget.reset()
      },
    })
  }

  return (
    <div className="flex h-full flex-col bg-canvas">
      <PageHeader
        Icon={Hammer}
        title="Herramientas"
        count={herramientas.length}
        subtitle="Bienes de uso fijos del servicio"
        actions={
          <div className="flex items-center gap-2">
            <Link to="/deposito" className="rounded-lg p-2 text-fg-muted hover:bg-surface-hover" aria-label="Volver">
              <ArrowLeft size={16} />
            </Link>
            {puedeCrear && servicioId && (
              <button
                type="button"
                onClick={() => setShowForm(current => !current)}
                className="flex h-8 items-center gap-1.5 rounded-md bg-brand px-3 text-[13px] font-medium text-white"
              >
                {showForm ? <X size={14} /> : <Plus size={14} />}
                {showForm ? 'Cancelar' : 'Nueva'}
              </button>
            )}
          </div>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 lg:min-h-0 lg:overflow-hidden lg:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard Icon={Hammer} label="Total" value={herramientas.length} />
          <MetricCard Icon={CheckCircle2} label="Disponibles" value={count('disponible')} tone="ok" />
          <MetricCard Icon={AlertTriangle} label="En reparación" value={count('en_reparacion')} tone="warn" />
          <MetricCard Icon={Ban} label="Baja" value={count('baja')} tone="off" />
        </div>

        {showForm && (
          <ContentPanel>
            <form onSubmit={handleSubmit} className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field name="codigo" label="Código *" required />
              <Field name="nombre" label="Nombre *" required />
              <Field name="tipo" label="Tipo" />
              <Field name="marca_modelo" label="Marca / modelo" />
              <Field name="numero_serie" label="Número de serie" />
              <Field name="fecha_alta" label="Fecha de alta" type="date" />
              <label className="text-xs text-fg-muted">
                Estado
                <select name="estado" className={INPUT_CLASS} defaultValue="disponible">
                  {Object.entries(ESTADO_LABEL).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={create.isPending}
                  className="h-10 w-full rounded-xl bg-brand text-sm font-semibold text-white disabled:opacity-60"
                >
                  {create.isPending ? 'Guardando…' : 'Guardar herramienta'}
                </button>
              </div>
            </form>
          </ContentPanel>
        )}

        {!servicioId ? (
          <EmptyState Icon={Hammer} title="Seleccioná un servicio desde Depósito" />
        ) : (
          <ContentPanel className="flex min-h-0 flex-1 flex-col">
            <Toolbar
              search={search}
              onSearch={setSearch}
              searchPlaceholder="Buscar herramienta, código, tipo o marca…"
              segments={[
                { value: 'todos', label: `Todas (${herramientas.length})` },
                { value: 'disponible', label: `Disponibles (${count('disponible')})` },
                { value: 'en_uso', label: `En uso (${count('en_uso')})` },
                { value: 'en_reparacion', label: `En reparación (${count('en_reparacion')})` },
                { value: 'baja', label: `Baja (${count('baja')})` },
              ]}
              activeSegment={filtro}
              onSegment={value => setFiltro(value as 'todos' | EstadoHerramienta)}
            />
            <div className="space-y-3 p-3 lg:hidden">
              {!isLoading && filtered.length === 0 && <EmptyState Icon={Hammer} title="No hay herramientas para los filtros seleccionados" />}
              {filtered.map(herramienta => (
                <div key={herramienta.id} className="flex items-center gap-3 rounded-xl border border-ui-border bg-surface p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-bg text-brand"><Hammer size={17} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-fg">{herramienta.nombre}</span>
                    <span className="block truncate text-[11px] text-fg-muted">{herramienta.codigo}{herramienta.tipo ? ` · ${herramienta.tipo}` : ''}</span>
                  </span>
                  <StatusPill variant={ESTADO_VARIANT[herramienta.estado] ?? 'off'}>{ESTADO_LABEL[herramienta.estado] ?? herramienta.estado}</StatusPill>
                </div>
              ))}
            </div>
            <div className="hidden min-h-0 flex-1 flex-col lg:flex">
              <DataTable
                cols={COLS}
                rows={filtered}
                loading={isLoading}
                emptyMessage="No hay herramientas para los filtros seleccionados"
                className="flex-1"
              />
            </div>
          </ContentPanel>
        )}
      </div>
    </div>
  )
}

const INPUT_CLASS = 'mt-1.5 h-10 w-full rounded-xl border border-ui-border bg-surface px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-brand'

function Field({
  name,
  label,
  type = 'text',
  required = false,
}: {
  name: string
  label: string
  type?: string
  required?: boolean
}) {
  return (
    <label className="text-xs text-fg-muted">
      {label}
      <input name={name} type={type} required={required} className={INPUT_CLASS} />
    </label>
  )
}
