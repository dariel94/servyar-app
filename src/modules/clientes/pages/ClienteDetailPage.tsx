import { useState, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Briefcase, Building2, Mail, MapPin, Pencil, Phone, Plus } from 'lucide-react'
import { useCliente } from '../hooks/useClientes'
import LocalizacionesList from '../components/LocalizacionesList'
import MiniMap from '../../../components/MiniMap'
import EmptyState from '../../../components/ui/EmptyState'
import ServicioCard from '../../servicios/components/ServicioCard'
import { useServiciosByCliente } from '../../servicios/hooks/useServicios'
import { useAllTurnosActivos } from '../../turnos/hooks/useTurnos'
import { useEmpleados } from '../../personal/hooks/useEmpleados'
import type { Contacto } from '../types'

type Tab = 'info' | 'localizaciones' | 'servicios'

export default function ClienteDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [tab, setTab] = useState<Tab>('info')

  const { data: cliente, isLoading }      = useCliente(id!)
  const { data: servicios = [] }          = useServiciosByCliente(id!)
  const { data: turnosActivos = [] }      = useAllTurnosActivos()
  const { data: empleados = [] }          = useEmpleados()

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

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  if (!cliente)  return <p className="text-center text-red-500 py-16 text-sm">Cliente no encontrado</p>

  return (
    <div className="min-h-full bg-canvas pb-6">
      {/* Barra superior */}
      <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-ui-border bg-surface px-4 py-3 lg:px-8">
        <Link to="/clientes" className="-ml-1 rounded-lg p-1 text-brand hover:bg-surface-hover">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 truncate font-semibold text-fg">
          {cliente.nombre_fantasia || cliente.razon_social}
        </span>
        <Link to={`/clientes/${id}/editar`} className="-mr-1 rounded-lg p-1 text-brand hover:bg-surface-hover">
          <Pencil size={18} />
        </Link>
      </div>

      {/* Header */}
      <div className="mx-4 mt-4 flex items-center gap-4 rounded-2xl border border-ui-border bg-surface p-5 shadow-sm lg:mx-8">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent-bg text-brand">
          <Building2 size={24} strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-base font-bold leading-tight text-fg">{cliente.razon_social}</h1>
          {cliente.nombre_fantasia && cliente.nombre_fantasia !== cliente.razon_social && (
            <p className="mt-0.5 text-sm text-fg-body">{cliente.nombre_fantasia}</p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mx-4 mt-4 flex rounded-xl border border-ui-border bg-surface p-1 lg:mx-8">
        {([
          ['info',          'Información'],
          ['localizaciones','Localizaciones'],
          ['servicios',     'Servicios'],
        ] as [Tab, string][]).map(([t, label]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-lg py-2.5 text-xs font-medium transition-colors ${
              tab === t ? 'bg-accent-bg text-brand' : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Contenido */}
      <div className="space-y-5 px-4 py-5 lg:px-8 lg:py-6">
        {/* ── Información ── */}
        {tab === 'info' && (
          <div className="space-y-4">
            <TabIntro
              eyebrow="Cliente"
              title="Información general"
              description="Datos fiscales, comerciales, domicilio y contactos del cliente."
            />

            {/* Identificación */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <InfoCard label="Razón social"       value={cliente.razon_social} />
              <InfoCard label="Nombre de fantasía" value={cliente.nombre_fantasia} />
              <InfoCard label="CUIT"               value={cliente.cuit} />
              <InfoCard label="Tipo de IVA"        value={cliente.tipo_iva} />
              <InfoCard label="Tipo de empresa"    value={cliente.tipo_empresa} />
              <InfoCard label="Cond. de pago"      value={cliente.condicion_pago} />
            </div>

            {/* Domicilio + mapa */}
            {(cliente.domicilio || cliente.localidad || cliente.lat) && (
              <section className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-sm">
                <div className="border-b border-ui-divider bg-surface-2 px-4 py-2.5">
                  <p className="flex items-center gap-2 text-xs font-semibold text-fg-muted">
                    <MapPin size={14} className="text-brand" />
                    Domicilio
                  </p>
                </div>
                <div className="px-4 py-3.5">
                  {cliente.domicilio && <p className="text-sm font-medium text-fg">{cliente.domicilio}</p>}
                  {cliente.localidad && (
                    <p className="mt-0.5 text-sm text-fg-muted">
                      {cliente.localidad}{cliente.codigo_postal ? ` (${cliente.codigo_postal})` : ''}
                    </p>
                  )}
                </div>
                {cliente.lat && cliente.lng && (
                  <div className="px-4 pb-4">
                    <MiniMap lat={cliente.lat} lng={cliente.lng} />
                  </div>
                )}
              </section>
            )}

            {/* Contrato */}
            {(cliente.fecha_inicio || cliente.ultima_venta) && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InfoCard label="Inicio contrato" value={cliente.fecha_inicio ? new Date(cliente.fecha_inicio).toLocaleDateString('es-AR', { day:'2-digit', month:'2-digit', year:'numeric' }) : '—'} />
                <InfoCard label="Última venta"    value={cliente.ultima_venta  ? new Date(cliente.ultima_venta).toLocaleDateString('es-AR',  { day:'2-digit', month:'2-digit', year:'numeric' }) : '—'} />
              </div>
            )}

            {/* Observaciones */}
            {cliente.observaciones && (
              <div className="rounded-2xl border border-ui-border bg-surface px-4 py-3.5 shadow-sm">
                <p className="mb-1 text-xs font-semibold text-fg-muted">Observaciones</p>
                <p className="whitespace-pre-wrap text-sm text-fg-body">{cliente.observaciones}</p>
              </div>
            )}

            {/* Contactos */}
            {cliente.contactos?.length > 0 && (
              <section className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-sm">
                <div className="flex items-center justify-between border-b border-ui-divider bg-surface-2 px-4 py-2.5">
                  <p className="text-xs font-semibold text-fg-muted">Contactos</p>
                  <span className="rounded-full bg-accent-bg px-2 py-0.5 text-[11px] font-semibold text-brand">
                    {cliente.contactos.length}
                  </span>
                </div>
                <div className="grid gap-3 p-4 sm:grid-cols-2">
                  {cliente.contactos.map((c: Contacto, i: number) => (
                    <ContactoCard key={i} contacto={c} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ── Localizaciones ── */}
        {tab === 'localizaciones' && (
          <div className="space-y-4">
            <TabIntro
              eyebrow="Cobertura"
              title="Localizaciones"
              description="Sucursales, domicilios operativos y puntos de trabajo vinculados al cliente."
            />
            <LocalizacionesList clienteId={id!} />
          </div>
        )}

        {/* ── Servicios ── */}
        {tab === 'servicios' && (
          <div className="space-y-4">
            <TabIntro
              eyebrow="Operación"
              title="Servicios"
              description="Servicios contratados, estado y dotación asignada para este cliente."
            />
            {servicios.length === 0 ? (
              <EmptyState
                Icon={Briefcase}
                title="Sin servicios registrados"
                description="Agregá el primer servicio para comenzar a operar con este cliente."
              />
            ) : (
              <div className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-sm">
                {servicios.map(s => (
                  <ServicioCard
                    key={s.id}
                    servicio={s}
                    operarios={operariosPorServicio[s.id]}
                  />
                ))}
              </div>
            )}
            <Link
              to={`/servicios/nuevo?cliente=${id}`}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-ui-border-strong bg-surface py-4 text-sm font-semibold text-fg-muted transition-colors hover:border-accent-bd hover:bg-accent-bg hover:text-brand"
            >
              <Plus size={17} />
              Agregar servicio
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-ui-border bg-surface px-4 py-3 shadow-sm">
      <p className="mb-0.5 text-xs font-medium text-fg-muted">{label}</p>
      <p className="break-words text-sm font-semibold text-fg">{value || '—'}</p>
    </div>
  )
}

function ContactoCard({ contacto: c }: { contacto: Contacto }) {
  return (
    <div className="rounded-xl border border-ui-border bg-surface px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-semibold text-fg">{c.nombre || 'Contacto sin nombre'}</p>
        <span className="rounded-full bg-accent-bg px-2 py-0.5 text-[10px] font-semibold text-brand">
          {c.area || 'Sin área'}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-fg-muted">
        {c.telefono && (
          <a href={`tel:${c.telefono}`} className="flex items-center gap-1.5 hover:text-brand">
            <Phone size={12} />
            {c.telefono}
          </a>
        )}
        {c.email && (
          <a href={`mailto:${c.email}`} className="flex min-w-0 items-center gap-1.5 hover:text-brand">
            <Mail size={12} className="shrink-0" />
            <span className="break-all">{c.email}</span>
          </a>
        )}
      </div>
    </div>
  )
}

function TabIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-ui-border bg-surface p-4 shadow-sm sm:p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">{eyebrow}</p>
      <h2 className="mt-1 text-lg font-semibold text-fg">{title}</h2>
      <p className="mt-1 text-xs text-fg-muted">{description}</p>
    </div>
  )
}
