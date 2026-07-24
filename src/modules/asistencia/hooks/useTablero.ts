import { useMemo } from 'react'
import { useTurnos, useTurnosHistoricosByEmpleados } from '../../turnos/hooks/useTurnos'
import { useFichadasByServicioRango } from './useAsistencia'
import { useFeriados } from '../../feriados/hooks/useFeriados'
import { useEmpleados } from '../../personal/hooks/useEmpleados'
import { diasDelPeriodo, rangoPeriodo } from '../utils/periodo'
import { analizarDia, type DiaInfo } from '../utils/estadoDia'
import type { Turno } from '../../turnos/types'
import type { Empleado } from '../../personal/types'

export interface TrasladoInfo {
  fecha:          string
  servicioNombre: string
}

export interface FilaTablero {
  empleado:   Empleado
  dias:       DiaInfo[]
  horasTotal: number
  vieneDe:    TrasladoInfo | null
  pasoA:      TrasladoInfo | null
}

/**
 * Detecta traslados de un empleado hacia/desde otros servicios dentro del
 * período, comparando su turno para ESTE servicio contra el turno
 * cronológicamente anterior/siguiente en su historial completo (que puede
 * ser de otro servicio). Heurística simple: solo mira adyacencia en el
 * historial ordenado por fecha_desde, no fechas exactamente consecutivas.
 */
function detectarTraslados(
  historialEmpleado: Turno[],
  servicioId: string,
  desde: string,
  hasta: string,
): { vieneDe: TrasladoInfo | null; pasoA: TrasladoInfo | null } {
  const ordenados = [...historialEmpleado].sort((a, b) => (a.fecha_desde ?? '').localeCompare(b.fecha_desde ?? ''))

  let vieneDe: TrasladoInfo | null = null
  let pasoA: TrasladoInfo | null = null

  for (let i = 0; i < ordenados.length; i++) {
    const actual = ordenados[i]
    if (actual.servicio !== servicioId) continue

    const anterior = ordenados[i - 1]
    const fDesde = actual.fecha_desde?.slice(0, 10) ?? ''
    if (anterior && anterior.servicio !== servicioId && fDesde >= desde && fDesde <= hasta) {
      vieneDe = { fecha: fDesde, servicioNombre: anterior.expand?.servicio?.nombre ?? 'otro servicio' }
    }

    const siguiente = ordenados[i + 1]
    const fHasta = actual.fecha_hasta?.slice(0, 10) ?? ''
    if (siguiente && siguiente.servicio !== servicioId && fHasta && fHasta >= desde && fHasta <= hasta) {
      pasoA = { fecha: fHasta, servicioNombre: siguiente.expand?.servicio?.nombre ?? 'otro servicio' }
    }
  }

  return { vieneDe, pasoA }
}

export function useTableroServicio(servicioId: string, mesEtiqueta: string) {
  const { desde, hasta } = rangoPeriodo(mesEtiqueta)
  const hoy = new Date().toISOString().slice(0, 10)

  const { data: turnos = [], isLoading: l1 }    = useTurnos(servicioId)
  const { data: fichadas = [], isLoading: l2 }  = useFichadasByServicioRango(servicioId, desde, hasta)
  const { data: feriados = [], isLoading: l3 }  = useFeriados(servicioId)
  const { data: empleados = [], isLoading: l4 } = useEmpleados()

  // Roster: empleados con algún turno de este servicio vigente en algún
  // punto del período (no solo los activos hoy).
  const empleadoIds = useMemo(() => {
    const ids = new Set<string>()
    for (const t of turnos) {
      const tDesde = t.fecha_desde?.slice(0, 10) ?? ''
      const tHasta = t.fecha_hasta?.slice(0, 10) ?? ''
      if (!tDesde || tDesde > hasta) continue
      if (tHasta && tHasta < desde) continue
      ids.add(t.empleado)
    }
    return [...ids]
  }, [turnos, desde, hasta])

  const { data: historial = [], isLoading: l5 } = useTurnosHistoricosByEmpleados(empleadoIds)

  const isLoading = l1 || l2 || l3 || l4 || l5

  const filas = useMemo((): FilaTablero[] => {
    if (isLoading) return []
    const dias = diasDelPeriodo(mesEtiqueta)
    const feriadosSet = new Set(feriados.map(f => f.fecha?.slice(0, 10)).filter(f => f && f >= desde && f <= hasta))
    const empleadosPorId = new Map(empleados.map(e => [e.id, e]))

    return empleadoIds
      .map((empId): FilaTablero | null => {
        const empleado = empleadosPorId.get(empId)
        if (!empleado) return null

        const turnosDelEmpleado    = turnos.filter(t => t.empleado === empId)
        const fichadasDelEmpleado  = fichadas.filter(f => f.empleado === empId)
        const historialDelEmpleado = historial.filter(t => t.empleado === empId)

        const diasInfo = dias.map(d => analizarDia(d, fichadasDelEmpleado, turnosDelEmpleado, hoy, feriadosSet))
        const horasTotal = Math.round(diasInfo.reduce((acc, d) => acc + d.horasTrabajadas, 0) * 10) / 10
        const { vieneDe, pasoA } = detectarTraslados(historialDelEmpleado, servicioId, desde, hasta)

        return { empleado, dias: diasInfo, horasTotal, vieneDe, pasoA }
      })
      .filter((f): f is FilaTablero => f !== null)
      .sort((a, b) => `${a.empleado.apellido} ${a.empleado.nombre}`.localeCompare(`${b.empleado.apellido} ${b.empleado.nombre}`))
  }, [isLoading, mesEtiqueta, feriados, desde, hasta, empleados, empleadoIds, turnos, fichadas, historial, hoy, servicioId])

  return {
    filas,
    dias: diasDelPeriodo(mesEtiqueta),
    isLoading,
    rangoPeriodo: { desde, hasta },
  }
}
