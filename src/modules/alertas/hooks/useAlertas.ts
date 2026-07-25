import { useMemo } from 'react'
import { useDismissedAlertas }       from './useDismissedAlertas'
import { useEmpleados }              from '../../personal/hooks/useEmpleados'
import { usePedidos, useMateriales } from '../../deposito/materiales/hooks/useMateriales'
import { useLicenciasPendientes }    from '../../licencias/hooks/useLicencias'
import { useHHEEPendientes }         from '../../hhee/hooks/useHHEE'
import { useAsistencias }            from '../../asistencia/hooks/useAsistencia'
import { useTurnosActivosConHorario } from '../../turnos/hooks/useTurnos'
import { horarioEsperadoDia, umbralesDia }  from '../../turnos/utils'
import { useAlertasSistemaHoy }      from './useAlertasSistema'
import { useAllUniformes }           from '../../uniformes/hooks/useUniformes'
import { GEO_METROS }                from '../../asistencia/constants'
import { formatDateShort }           from '../../../utils/format'
import type { Alerta, SeveridadAlerta } from '../types'

// Renovación de uniformes/EPP: se avisa a partir de 10 meses desde la entrega,
// con la misma ventana de 30 días de anticipo que preocupacional/período de prueba.
const MESES_RENOVACION_UNIFORME = 10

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

function fechaLocal(d: Date): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function ayer(): string {
  const d = new Date(); d.setDate(d.getDate() - 1)
  return fechaLocal(d)
}

function hoyStr(): string {
  return fechaLocal(new Date())
}

function horaStr(fechaHora: string): string {
  return new Date(fechaHora).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
}

export function useAlertas() {
  const { data: empleados  = [], isLoading: l1 } = useEmpleados()
  const { data: pedidos    = [], isLoading: l2 } = usePedidos()
  const { data: licencias  = [], isLoading: l3 } = useLicenciasPendientes()
  const { data: materiales = [], isLoading: l4 } = useMateriales()
  const { data: fichadasAyer = [], isLoading: l5 } = useAsistencias({ fecha: ayer() })
  const { data: fichadasHoy  = [], isLoading: l6 } = useAsistencias({ fecha: hoyStr() })
  const { data: turnosHoy = [], isLoading: l7 } = useTurnosActivosConHorario()
  const { data: alertasSistema = [], isLoading: l8 } = useAlertasSistemaHoy()
  const { data: uniformes = [], isLoading: l9 } = useAllUniformes()
  const { data: hheePendientes = [], isLoading: l10 } = useHHEEPendientes()
  const isLoading = l1 || l2 || l3 || l4 || l5 || l6 || l7 || l8 || l9 || l10
  const { dismissed, dismiss } = useDismissedAlertas()

  const rawAlertas = useMemo((): Alerta[] => {
    const result: Alerta[] = []
    const hoyDate = new Date(); hoyDate.setHours(0, 0, 0, 0)
    const en30 = new Date(hoyDate); en30.setDate(en30.getDate() + 30)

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
        if (v < hoyDate) {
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
        if (finPrueba > hoyDate && finPrueba <= en30) {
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

    for (const h of hheePendientes) {
      const emp = h.expand?.empleado
      const nombre = emp ? `${emp.apellido}, ${emp.nombre}` : '—'
      result.push({
        id: `hhee-${h.id}`,
        tipo: 'hhee_pendiente',
        severidad: 'info',
        titulo: 'Hora extra pendiente de aprobación',
        descripcion: `${nombre} — ${h.horas}h${h.expand?.servicio ? ` · ${h.expand.servicio.nombre}` : ''}`,
        enlace: '/hhee',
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

    // ── Geo/horario incorrectos (fichadas de hoy) ──
    const hoy = hoyStr()
    const empleadosPorId = new Map(empleados.map(e => [e.id, e]))

    for (const f of fichadasHoy) {
      if ((f.distancia_metros ?? 0) > GEO_METROS) {
        const emp = empleadosPorId.get(f.empleado)
        result.push({
          id: `geo-${f.id}`,
          tipo: 'geo_incorrecta',
          severidad: 'critica',
          titulo: 'Fichada fuera de rango',
          descripcion: `${emp ? `${emp.apellido}, ${emp.nombre}` : 'Empleado'} — ${f.distancia_metros}m del punto (máx. ${GEO_METROS}m)`,
          enlace: emp ? `/personal/${emp.id}` : '/asistencia',
        })
      }
    }

    const entradasHoyPorEmpleado = new Map<string, string>()
    for (const f of fichadasHoy) {
      if (f.tipo !== 'entrada') continue
      const actual = entradasHoyPorEmpleado.get(f.empleado)
      if (!actual || f.fecha_hora < actual) entradasHoyPorEmpleado.set(f.empleado, f.fecha_hora)
    }

    const empleadosConHorarioIncumplidoHoy = new Set<string>()
    for (const asig of turnosHoy) {
      const desde = asig.fecha_desde?.slice(0, 10) ?? ''
      const hasta = asig.fecha_hasta?.slice(0, 10) ?? ''
      if (!desde || hoy < desde || (hasta && hoy > hasta)) continue
      if (empleadosConHorarioIncumplidoHoy.has(asig.empleado)) continue

      const horario = horarioEsperadoDia(asig, hoy)
      if (!horario) continue

      const entradaHoy = entradasHoyPorEmpleado.get(asig.empleado)
      if (!entradaHoy) continue

      const { entradaLimiteMin } = umbralesDia(horario)
      const minutosEntrada = new Date(entradaHoy).getHours() * 60 + new Date(entradaHoy).getMinutes()
      if (minutosEntrada <= entradaLimiteMin) continue

      empleadosConHorarioIncumplidoHoy.add(asig.empleado)
      const emp = empleadosPorId.get(asig.empleado)
      result.push({
        id: `horario-${asig.empleado}-${hoy}`,
        tipo: 'horario_incumplido',
        severidad: 'critica',
        titulo: 'Llegada tarde',
        descripcion: `${emp ? `${emp.apellido}, ${emp.nombre}` : 'Empleado'} — llegó ${horaStr(entradaHoy)} (esperado ${horario.entrada})`,
        enlace: emp ? `/personal/${emp.id}` : '/asistencia',
      })
    }

    // ── Uniformes: renovación a 10 meses desde la entrega ──
    for (const u of uniformes) {
      if (u.estado === 'devuelto' || !u.fecha_entrega) continue
      const vencimiento = new Date(u.fecha_entrega)
      vencimiento.setMonth(vencimiento.getMonth() + MESES_RENOVACION_UNIFORME)
      if (vencimiento > en30) continue // todavía no entra en la ventana de aviso

      const emp = u.expand?.empleado
      result.push({
        id: `uniforme-renov-${u.id}`,
        tipo: 'uniforme_renovacion',
        severidad: 'advertencia',
        titulo: vencimiento < hoyDate ? 'Renovación de uniforme vencida' : 'Uniforme próximo a renovar',
        descripcion: `${emp ? `${emp.apellido}, ${emp.nombre}` : 'Empleado'} — ${u.tipo} entregado ${formatDateShort(u.fecha_entrega)}`,
        enlace: '/uniformes',
      })
    }

    // ── Aviso estacional: revisar abrigos de invierno en abril ──
    if (hoyDate.getMonth() === 3 /* abril */) {
      result.push({
        id: `uniforme-estacional-${hoyDate.getFullYear()}`,
        tipo: 'uniforme_estacional',
        severidad: 'info',
        titulo: 'Recordatorio estacional',
        descripcion: 'Revisar entrega de abrigos de invierno para la temporada.',
        enlace: '/uniformes',
      })
    }

    // ── Ausentismo en tiempo real (persistido server-side, ver ausentismo.pb.js) ──
    for (const a of alertasSistema) {
      result.push({
        id: `sistema-${a.id}`,
        tipo: a.tipo,
        severidad: a.severidad,
        titulo: a.titulo,
        descripcion: a.descripcion,
        enlace: a.empleado ? `/personal/${a.empleado}` : '/asistencia',
      })
    }

    return result.sort((a, b) => SEV_ORDER[a.severidad] - SEV_ORDER[b.severidad])
  }, [empleados, pedidos, licencias, materiales, fichadasAyer, fichadasHoy, turnosHoy, alertasSistema, uniformes, hheePendientes])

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
