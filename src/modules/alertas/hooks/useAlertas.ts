import { useMemo } from 'react'
import { useDismissedAlertas }       from './useDismissedAlertas'
import { useEmpleados }              from '../../personal/hooks/useEmpleados'
import { usePedidos, useMateriales } from '../../deposito/materiales/hooks/useMateriales'
import { useLicenciasPendientes }    from '../../licencias/hooks/useLicencias'
import { useAsistencias }            from '../../asistencia/hooks/useAsistencia'
import { formatDateShort }           from '../../../utils/format'
import type { Alerta, SeveridadAlerta } from '../types'

const TIPO_LICENCIA_LABEL: Record<string, string> = {
  enfermedad:             'Enfermedad',
  medico_laboral:         'Médico laboral',
  art:                    'ART',
  vacaciones:             'Vacaciones',
  matrimonio:             'Matrimonio',
  maternidad:             'Maternidad',
  paternidad:             'Paternidad',
  fallecimiento_familiar: 'Fallecimiento familiar',
  cuidado_familiar:       'Cuidado de familiar',
  tramites_personales:    'Trámites personales',
  estudio:                'Estudio / Examen',
  sin_goce:               'Sin goce de sueldo',
  personal:               'Días personales',
  ausencia_injustificada: 'Ausencia injustificada',
  suspension:             'Suspensión',
  otro:                   'Otro',
}

const SEV_ORDER: Record<SeveridadAlerta, number> = { critica: 0, advertencia: 1, info: 2 }

function ayer(): string {
  const d = new Date(); d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

export function useAlertas() {
  const { data: empleados  = [], isLoading: l1 } = useEmpleados()
  const { data: pedidos    = [], isLoading: l2 } = usePedidos()
  const { data: licencias  = [], isLoading: l3 } = useLicenciasPendientes()
  const { data: materiales = [], isLoading: l4 } = useMateriales()
  const { data: fichadasAyer = [], isLoading: l5 } = useAsistencias({ fecha: ayer() })
  const isLoading = l1 || l2 || l3 || l4 || l5
  const { dismissed, dismiss } = useDismissedAlertas()

  const rawAlertas = useMemo((): Alerta[] => {
    const result: Alerta[] = []
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
    const en30 = new Date(hoy); en30.setDate(en30.getDate() + 30)

    // ── Ausentismo (empleados activos sin fichada de entrada ayer) ──
    const conEntradaAyer = new Set(
      fichadasAyer.filter(f => f.tipo === 'entrada').map(f => f.empleado)
    )
    const ausentesAyer = empleados.filter(
      e => e.estado === 'activo' && !conEntradaAyer.has(e.id)
    )
    if (ausentesAyer.length > 0) {
      result.push({
        id: 'ausentismo-ayer',
        tipo: 'ausentismo',
        severidad: 'advertencia',
        titulo: `${ausentesAyer.length} empleado${ausentesAyer.length !== 1 ? 's' : ''} sin fichada ayer`,
        descripcion: ausentesAyer.slice(0, 3).map(e => `${e.apellido}, ${e.nombre}`).join(' · ')
          + (ausentesAyer.length > 3 ? ` y ${ausentesAyer.length - 3} más` : ''),
        enlace: '/asistencia',
        metadata: { empleados: ausentesAyer.map(e => ({ apellido: e.apellido, nombre: e.nombre })) },
      })
    }

    for (const emp of empleados) {
      if (emp.estado !== 'activo') continue

      if (emp.fecha_vencimiento_preocupacional) {
        const v = new Date(emp.fecha_vencimiento_preocupacional); v.setHours(12, 0, 0, 0)
        if (v < hoy) {
          result.push({
            id: `preoc-venc-${emp.id}`,
            tipo: 'preocupacional_vencida',
            severidad: 'critica',
            titulo: 'Preocupacional vencida',
            descripcion: `${emp.apellido}, ${emp.nombre} — venció ${formatDateShort(emp.fecha_vencimiento_preocupacional)}`,
            enlace: `/personal/${emp.id}`,
          })
        } else if (v <= en30) {
          result.push({
            id: `preoc-prox-${emp.id}`,
            tipo: 'preocupacional_proxima',
            severidad: 'advertencia',
            titulo: 'Preocupacional próxima a vencer',
            descripcion: `${emp.apellido}, ${emp.nombre} — vence ${formatDateShort(emp.fecha_vencimiento_preocupacional)}`,
            enlace: `/personal/${emp.id}`,
          })
        }
      }

      if (emp.fecha_ingreso) {
        const finPrueba = new Date(emp.fecha_ingreso)
        finPrueba.setDate(finPrueba.getDate() + 90)
        if (finPrueba > hoy && finPrueba <= en30) {
          result.push({
            id: `prueba-${emp.id}`,
            tipo: 'periodo_prueba',
            severidad: 'advertencia',
            titulo: 'Fin de período de prueba',
            descripcion: `${emp.apellido}, ${emp.nombre} — ${formatDateShort(finPrueba.toISOString())}`,
            enlace: `/personal/${emp.id}`,
          })
        }
      }
    }

    for (const p of pedidos) {
      if (p.estado !== 'pendiente') continue
      result.push({
        id: `pedido-${p.id}`,
        tipo: 'pedido_pendiente',
        severidad: 'info',
        titulo: 'Pedido pendiente de aprobación',
        descripcion: `${p.solicitante_nombre}${p.servicio_nombre ? ` — ${p.servicio_nombre}` : ''}`,
        enlace: `/deposito/pedidos/${p.id}`,
      })
    }

    for (const lic of licencias) {
      const emp = lic.expand?.empleado
      const nombre = emp ? `${emp.apellido}, ${emp.nombre}` : '—'
      result.push({
        id: `lic-${lic.id}`,
        tipo: 'licencia_pendiente',
        severidad: 'info',
        titulo: 'Licencia pendiente de aprobación',
        descripcion: `${nombre} — ${TIPO_LICENCIA_LABEL[lic.tipo] ?? lic.tipo}`,
        enlace: `/personal/${lic.empleado}`,
      })
    }

    for (const mat of materiales) {
      if (mat.stock_minimo > 0 && mat.stock_actual <= mat.stock_minimo) {
        result.push({
          id: `stock-${mat.id}`,
          tipo: 'stock_bajo',
          severidad: mat.stock_actual === 0 ? 'critica' : 'advertencia',
          titulo: mat.stock_actual === 0 ? 'Sin stock' : 'Stock bajo',
          descripcion: `${mat.nombre} — ${mat.stock_actual} ${mat.unidad} (mín. ${mat.stock_minimo})`,
          enlace: '/deposito/materiales',
        })
      }
    }

    return result.sort((a, b) => SEV_ORDER[a.severidad] - SEV_ORDER[b.severidad])
  }, [empleados, pedidos, licencias, materiales, fichadasAyer])

  const alertas = useMemo(
    () => rawAlertas.filter(a => !dismissed.has(a.id)),
    [rawAlertas, dismissed],
  )

  return {
    alertas,
    dismiss,
    isLoading,
    total:        alertas.length,
    criticas:     alertas.filter(a => a.severidad === 'critica').length,
    advertencias: alertas.filter(a => a.severidad === 'advertencia').length,
  }
}
