import { Building2, Loader2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import FilterSelect from '../../../components/ui/FilterSelect'
import { useServicios } from '../../servicios/hooks/useServicios'
import TableroServicioTab from '../components/TableroServicioTab'

export default function AsistenciaServiciosPage() {
  const [servicioId, setServicioId] = useState('')
  const { data: servicios = [], isLoading } = useServicios()

  const serviciosOrdenados = useMemo(
    () => [...servicios].sort((a, b) => {
      const prioridad = { activo: 0, suspendido: 1, finalizado: 2 }
      const porEstado = prioridad[a.estado] - prioridad[b.estado]
      return porEstado || a.nombre.localeCompare(b.nombre, 'es-AR')
    }),
    [servicios],
  )

  useEffect(() => {
    if (servicioId && serviciosOrdenados.some(servicio => servicio.id === servicioId)) return
    setServicioId(
      serviciosOrdenados.find(servicio => servicio.estado === 'activo')?.id
        ?? serviciosOrdenados[0]?.id
        ?? '',
    )
  }, [servicioId, serviciosOrdenados])

  const servicioSeleccionado = serviciosOrdenados.find(servicio => servicio.id === servicioId)

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 size={24} className="animate-spin text-brand" />
      </div>
    )
  }

  if (serviciosOrdenados.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-ui-border bg-surface py-20 text-fg-subtle">
        <Building2 size={38} strokeWidth={1.25} />
        <p className="text-[13px] text-fg-muted">No hay servicios registrados.</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-ui-border bg-surface px-4 py-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-fg-muted">Servicio</p>
          <p className="mt-0.5 truncate text-[13px] text-fg-body">
            {servicioSeleccionado?.nombre_cliente || 'Seleccioná el servicio a consultar'}
          </p>
        </div>

        <FilterSelect
          label="Servicio"
          value={servicioId}
          defaultValue=""
          defaultLabel="Seleccionar"
          options={serviciosOrdenados.map(servicio => ({
            value: servicio.id,
            label: `${servicio.nombre}${servicio.estado !== 'activo' ? ` · ${servicio.estado}` : ''}`,
          }))}
          onChange={setServicioId}
        />
      </div>

      {servicioId && <TableroServicioTab key={servicioId} servicioId={servicioId} />}
    </div>
  )
}
