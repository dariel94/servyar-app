import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle, ChevronRight, Package, ShoppingCart, Wrench, Hammer,
  ArrowLeftRight,
} from 'lucide-react'
import PageHeader from '../../../components/ui/PageHeader'
import FilterSelect from '../../../components/ui/FilterSelect'
import MetricCard from '../../../components/ui/MetricCard'
import ContentPanel from '../../../components/ui/ContentPanel'
import EmptyState from '../../../components/ui/EmptyState'
import { useServicios } from '../../servicios/hooks/useServicios'
import { useMaterialesByServicio, usePedidos } from '../materiales/hooks/useMateriales'
import { useMaquinasByServicio } from '../maquinas/hooks/useMaquinas'
import { useHerramientasByServicio } from '../herramientas/hooks/useHerramientas'

export default function DepositoPage() {
  const [servicioId, setServicioId] = useState('')
  const { data: servicios = [], isLoading } = useServicios()

  const serviciosActivos = useMemo(
    () => servicios
      .filter(servicio => servicio.estado !== 'finalizado')
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es-AR')),
    [servicios],
  )

  useEffect(() => {
    if (servicioId && serviciosActivos.some(servicio => servicio.id === servicioId)) return
    setServicioId(serviciosActivos[0]?.id ?? '')
  }, [servicioId, serviciosActivos])

  const { data: materiales = [] } = useMaterialesByServicio(servicioId)
  const { data: herramientas = [] } = useHerramientasByServicio(servicioId)
  const { data: maquinas = [] } = useMaquinasByServicio(servicioId)
  const { data: pedidos = [] } = usePedidos()

  const pedidosServicio = pedidos.filter(pedido => pedido.servicio === servicioId)
  const stockBajo = materiales.filter(
    material => material.stock_minimo > 0 && material.stock_actual <= material.stock_minimo,
  ).length
  const pendientes = pedidosServicio.filter(pedido => pedido.estado === 'pendiente').length
  const query = `?servicio=${servicioId}`

  const sections = [
    {
      to: `/deposito/materiales${query}`,
      label: 'Materiales',
      description: 'Consumibles y control de stock',
      Icon: Package,
      value: `${materiales.length} registrados`,
      alert: stockBajo ? `${stockBajo} con stock bajo` : null,
    },
    {
      to: `/deposito/herramientas${query}`,
      label: 'Herramientas',
      description: 'Bienes de uso fijos del servicio',
      Icon: Hammer,
      value: `${herramientas.length} asignadas`,
      alert: herramientas.some(h => h.estado === 'en_reparacion') ? 'Hay herramientas en reparación' : null,
    },
    {
      to: `/deposito/maquinas${query}`,
      label: 'Máquinas',
      description: 'Equipos asignados y transferibles',
      Icon: Wrench,
      value: `${maquinas.length} en el servicio`,
      alert: maquinas.some(m => m.estado === 'en_reparacion') ? 'Hay máquinas en reparación' : null,
    },
    {
      to: `/deposito/pedidos${query}`,
      label: 'Pedidos',
      description: 'Solicitudes de abastecimiento',
      Icon: ShoppingCart,
      value: `${pedidosServicio.length} registrados`,
      alert: pendientes ? `${pendientes} esperando aprobación` : null,
    },
    {
      to: `/deposito/movimientos${query}`,
      label: 'Movimientos',
      description: 'Entradas y consumos de materiales',
      Icon: ArrowLeftRight,
      value: 'Trazabilidad de stock',
      alert: null,
    },
  ]

  return (
    <div className="flex h-full flex-col bg-canvas">
      <PageHeader
        Icon={Package}
        title="Depósito"
        subtitle="Inventario y abastecimiento por servicio"
      />

      <div className="flex-1 space-y-5 overflow-y-auto px-4 pb-6 lg:px-6">
        <ContentPanel className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[13px] font-semibold text-fg">Depósito del servicio</p>
            <p className="mt-0.5 text-[11px] text-fg-muted">
              Todo el inventario mostrado pertenece al servicio seleccionado.
            </p>
          </div>
          <FilterSelect
            label="Servicio"
            value={servicioId}
            defaultValue=""
            defaultLabel={isLoading ? 'Cargando…' : 'Seleccionar'}
            options={serviciosActivos.map(servicio => ({
              value: servicio.id,
              label: servicio.nombre,
            }))}
            onChange={setServicioId}
          />
        </ContentPanel>

        {!isLoading && !servicioId && (
          <EmptyState
            Icon={Package}
            title="No hay servicios disponibles"
            description="Creá o activá un servicio para administrar su depósito."
          />
        )}

        {servicioId && (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <MetricCard Icon={Package} label="Materiales" value={materiales.length} />
              <MetricCard
                Icon={AlertTriangle}
                label="Stock bajo"
                value={stockBajo}
                tone={stockBajo ? 'warn' : 'ok'}
              />
              <MetricCard Icon={Hammer} label="Herramientas" value={herramientas.length} />
              <MetricCard Icon={Wrench} label="Máquinas" value={maquinas.length} />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {sections.map(({ to, label, description, Icon, value, alert }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center gap-4 rounded-2xl border border-ui-border bg-surface p-4 shadow-xs transition-shadow hover:shadow-md"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-bg text-brand">
                    <Icon size={21} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold text-fg">{label}</span>
                    <span className="mt-0.5 block text-[11px] text-fg-muted">{description}</span>
                    <span className="mt-1 block text-[12px] font-medium text-fg-body">{value}</span>
                    {alert && <span className="mt-0.5 block text-[11px] font-medium text-warn-fg">{alert}</span>}
                  </span>
                  <ChevronRight size={16} className="text-fg-subtle" />
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
