import { useState, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Pencil, Building2, Plus } from 'lucide-react'
import { useCliente } from '../hooks/useClientes'
import LocalizacionesList from '../components/LocalizacionesList'
import MiniMap from '../../../components/MiniMap'
import ServicioCard from '../../servicios/components/ServicioCard'
import { useServiciosByCliente } from '../../servicios/hooks/useServicios'
import { useAllAsignacionesActivas } from '../../asignaciones/hooks/useAsignaciones'
import { useEmpleados } from '../../personal/hooks/useEmpleados'
import type { Contacto } from '../types'

type Tab = 'info' | 'localizaciones' | 'servicios'

export default function ClienteDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [tab, setTab] = useState<Tab>('info')

  const { data: cliente, isLoading }      = useCliente(id!)
  const { data: servicios = [] }          = useServiciosByCliente(id!)
  const { data: asignacionesActivas = [] } = useAllAsignacionesActivas()
  const { data: empleados = [] }          = useEmpleados()

  const operariosPorServicio = useMemo(() => {
    const map: Record<string, string[]> = {}
    for (const asig of asignacionesActivas) {
      const emp = empleados.find(e => e.id === asig.empleado)
      if (!emp) continue
      const nombre = `${emp.apellido} ${emp.nombre[0]}.`
      if (!map[asig.servicio]) map[asig.servicio] = []
      map[asig.servicio].push(nombre)
    }
    return map
  }, [asignacionesActivas, empleados])

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  if (!cliente)  return <p className="text-center text-red-500 py-16 text-sm">Cliente no encontrado</p>

  return (
    <div>
      {/* Barra superior */}
      <div className="flex items-center gap-3 px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to="/clientes" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800 truncate">
          {cliente.nombre_fantasia || cliente.razon_social}
        </span>
        <Link to={`/clientes/${id}/editar`} className="text-teal-600 p-1 -mr-1">
          <Pencil size={18} />
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white px-4 lg:px-8 py-5 flex items-center gap-4 border-b border-stone-100">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
          <Building2 size={24} strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800 leading-tight">{cliente.razon_social}</h1>
          {cliente.nombre_fantasia && cliente.nombre_fantasia !== cliente.razon_social && (
            <p className="text-sm text-slate-500 mt-0.5">{cliente.nombre_fantasia}</p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b border-stone-200">
        {([
          ['info',          'Información'],
          ['localizaciones','Localizaciones'],
          ['servicios',     'Servicios'],
        ] as [Tab, string][]).map(([t, label]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-xs font-medium transition-colors ${
              tab === t ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Contenido */}
      <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 max-w-4xl">

        {/* ── Información ── */}
        {tab === 'info' && (
          <div className="space-y-4">
            {/* Identificación */}
            <div className="grid grid-cols-2 gap-3">
              <InfoCard label="Razón social"       value={cliente.razon_social} />
              <InfoCard label="Nombre de fantasía" value={cliente.nombre_fantasia} />
              <InfoCard label="CUIT"               value={cliente.cuit} />
              <InfoCard label="Tipo de IVA"        value={cliente.tipo_iva} />
              <InfoCard label="Tipo de empresa"    value={cliente.tipo_empresa} />
              <InfoCard label="Cond. de pago"      value={cliente.condicion_pago} />
            </div>

            {/* Domicilio + mapa */}
            {(cliente.domicilio || cliente.localidad || cliente.lat) && (
              <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
                <div className="px-4 py-3">
                  <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Domicilio</p>
                  {cliente.domicilio && <p className="text-sm text-slate-800">{cliente.domicilio}</p>}
                  {cliente.localidad && (
                    <p className="text-sm text-slate-600 mt-0.5">
                      {cliente.localidad}{cliente.codigo_postal ? ` (${cliente.codigo_postal})` : ''}
                    </p>
                  )}
                </div>
                {cliente.lat && cliente.lng && (
                  <div className="px-4 pb-3">
                    <MiniMap lat={cliente.lat} lng={cliente.lng} />
                  </div>
                )}
              </div>
            )}

            {/* Contrato */}
            {(cliente.fecha_inicio || cliente.ultima_venta) && (
              <div className="grid grid-cols-2 gap-3">
                <InfoCard label="Inicio contrato" value={cliente.fecha_inicio ? new Date(cliente.fecha_inicio).toLocaleDateString('es-AR', { day:'2-digit', month:'2-digit', year:'numeric' }) : '—'} />
                <InfoCard label="Última venta"    value={cliente.ultima_venta  ? new Date(cliente.ultima_venta).toLocaleDateString('es-AR',  { day:'2-digit', month:'2-digit', year:'numeric' }) : '—'} />
              </div>
            )}

            {/* Observaciones */}
            {cliente.observaciones && (
              <div className="bg-white rounded-xl border border-stone-100 px-4 py-3">
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Observaciones</p>
                <p className="text-sm text-slate-800 whitespace-pre-wrap">{cliente.observaciones}</p>
              </div>
            )}

            {/* Contactos */}
            {cliente.contactos?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 px-0.5">
                  Contactos
                </p>
                <div className="space-y-2">
                  {cliente.contactos.map((c: Contacto, i: number) => (
                    <ContactoCard key={i} contacto={c} />
                  ))}
                </div>
              </div>
            )}

            {!cliente.observaciones && (!cliente.contactos || cliente.contactos.length === 0)
              && !cliente.domicilio && !cliente.cuit && (
              <p className="text-center text-slate-400 py-8 text-sm">
                Sin información adicional.{' '}
                <Link to={`/clientes/${id}/editar`} className="text-teal-600 font-medium">
                  Editar cliente
                </Link>
              </p>
            )}
          </div>
        )}

        {/* ── Localizaciones ── */}
        {tab === 'localizaciones' && (
          <LocalizacionesList clienteId={id!} />
        )}

        {/* ── Servicios ── */}
        {tab === 'servicios' && (
          <div className="space-y-2 -mx-4">
            {servicios.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-12 text-slate-300 mx-4">
                <p className="text-sm text-slate-400 text-center">Sin servicios registrados</p>
              </div>
            ) : (
              servicios.map(s => (
                <ServicioCard
                  key={s.id}
                  servicio={s}
                  operarios={operariosPorServicio[s.id]}
                />
              ))
            )}
            <div className="mx-4 pt-2">
              <Link
                to={`/servicios/nuevo?cliente=${id}`}
                className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-stone-200 rounded-xl py-4 text-sm font-medium text-slate-500 hover:border-teal-300 hover:text-teal-600 transition-colors"
              >
                <Plus size={17} />
                Agregar servicio
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl border border-stone-100 px-3 py-2.5">
      <p className="text-xs text-slate-400 mb-0.5">{label}</p>
      <p className="text-sm text-slate-800 font-semibold break-words">{value || '—'}</p>
    </div>
  )
}

function ContactoCard({ contacto: c }: { contacto: Contacto }) {
  return (
    <div className="bg-white rounded-xl border border-stone-100 px-4 py-3">
      <div className="flex items-center justify-between mb-1.5">
        <p className="text-xs font-semibold text-teal-700 uppercase tracking-wide">{c.area || 'Sin área'}</p>
        <p className="text-sm font-medium text-slate-800">{c.nombre}</p>
      </div>
      <div className="flex gap-4 text-xs text-slate-500">
        {c.telefono && <span>📞 {c.telefono}</span>}
        {c.email    && <span>✉ {c.email}</span>}
      </div>
    </div>
  )
}
