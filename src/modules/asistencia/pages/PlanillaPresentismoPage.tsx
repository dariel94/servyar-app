import { useParams, useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, Printer } from 'lucide-react'
import { useServicio } from '../../servicios/hooks/useServicios'
import { useTableroServicio } from '../hooks/useTablero'
import { useHHEEAprobadasByEmpleados } from '../../hhee/hooks/useHHEE'
import { mesEtiquetaDe, periodoLabel } from '../utils/periodo'
import { codigoDia } from '../utils/estadoDia'
import { formatDateShort } from '../../../utils/format'
import { useAuth } from '../../../hooks/useAuth'

function diaNumero(fecha: string) {
  return new Date(`${fecha}T12:00:00`).getDate()
}

export default function PlanillaPresentismoPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const { can } = useAuth()
  const mesEtiqueta = searchParams.get('periodo') || mesEtiquetaDe(new Date().toISOString().slice(0, 10))

  const { data: servicio, isLoading: loadingServicio } = useServicio(id!)
  const { filas, dias, isLoading: loadingTablero, rangoPeriodo } = useTableroServicio(id!, mesEtiqueta)

  const empleadoIds = filas.map(f => f.empleado.id)
  const { data: hheeAprobadas = [] } = useHHEEAprobadasByEmpleados(empleadoIds, rangoPeriodo.desde, rangoPeriodo.hasta)

  const hoy = new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })
  const isLoading = loadingServicio || loadingTablero

  if (!can('turnos', 'ver')) {
    return <p className="text-center text-slate-400 py-16 text-sm">No tenés permiso para ver esta planilla.</p>
  }
  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  if (!servicio)  return <p className="text-center text-red-500 py-16 text-sm">Servicio no encontrado</p>

  return (
    <div>
      <style>{'@media print { @page { size: A4 landscape; margin: 8mm; } }'}</style>

      {/* Barra de acciones — oculta al imprimir */}
      <div className="print:hidden flex items-center justify-between px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to={`/servicios/${id}`} className="flex items-center gap-2 text-teal-600 text-sm font-medium">
          <ArrowLeft size={16} /> Volver al servicio
        </Link>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-xl text-sm font-semibold active:bg-teal-700"
        >
          <Printer size={15} /> Imprimir / PDF
        </button>
      </div>

      {/* Contenido imprimible */}
      <div className="px-4 py-6 print:px-0 print:py-0 bg-white text-[10px] print:text-[7px]">

        {/* Encabezado */}
        <div className="relative mb-4 border-b-2 border-slate-800 pb-3 text-center">
          <img
            src="/LOGO2-navbar.png"
            alt="ServYar S.A."
            className="mx-auto mb-3 h-auto w-48 print:mb-2 print:w-36"
          />
          <h1 className="text-sm font-bold uppercase tracking-wide leading-tight text-slate-900">
            Planilla de presentismo
          </h1>
          <p className="text-xs text-slate-600 mt-1 capitalize">
            {servicio.nombre}{servicio.nombre_cliente ? ` — ${servicio.nombre_cliente}` : ''}
            {servicio.nombre_localizacion ? ` (${servicio.nombre_localizacion})` : ''}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 capitalize">
            Período: {periodoLabel(mesEtiqueta)} ({formatDateShort(rangoPeriodo.desde)} → {formatDateShort(rangoPeriodo.hasta)})
            · Emitida el {hoy}
          </p>
        </div>

        {filas.length === 0 ? (
          <p className="text-center text-slate-400 py-10">Sin operarios con turno en este servicio durante el período.</p>
        ) : (
          <>
            {/* Tabla principal — presentismo */}
            <table className="w-full border-collapse mb-6">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-1 py-1 font-semibold text-slate-700 w-10">Leg.</th>
                  <th className="border border-slate-300 px-1 py-1 font-semibold text-slate-700 text-left w-28">Nombre</th>
                  {dias.map(d => (
                    <th key={d} className="border border-slate-300 px-0 py-1 font-semibold text-slate-700 w-4">
                      {diaNumero(d)}
                    </th>
                  ))}
                  <th className="border border-slate-300 px-1 py-1 font-semibold text-slate-700 w-16">Paso a</th>
                  <th className="border border-slate-300 px-1 py-1 font-semibold text-slate-700 w-16">Viene de</th>
                  <th className="border border-slate-300 px-1 py-1 font-semibold text-slate-700 w-16">Observaciones</th>
                </tr>
              </thead>
              <tbody>
                {filas.map(fila => (
                  <tr key={fila.empleado.id}>
                    <td className="border border-slate-300 px-1 py-1 text-center">{fila.empleado.legajo_num || '—'}</td>
                    <td className="border border-slate-300 px-1 py-1 whitespace-nowrap">{fila.empleado.apellido}, {fila.empleado.nombre}</td>
                    {fila.dias.map(dia => (
                      <td key={dia.fecha} className="border border-slate-300 px-0 py-1 text-center">
                        {codigoDia(dia)}
                      </td>
                    ))}
                    <td className="border border-slate-300 px-1 py-1 text-center">
                      {fila.pasoA ? `${fila.pasoA.servicioNombre} (${diaNumero(fila.pasoA.fecha)})` : ''}
                    </td>
                    <td className="border border-slate-300 px-1 py-1 text-center">
                      {fila.vieneDe ? `${fila.vieneDe.servicioNombre} (${diaNumero(fila.vieneDe.fecha)})` : ''}
                    </td>
                    <td className="border border-slate-300 px-1 py-1" />
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Sub-tabla — horas extras */}
            <p className="text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">Horas extras</p>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-1 py-1 font-semibold text-slate-700 w-10">Leg.</th>
                  <th className="border border-slate-300 px-1 py-1 font-semibold text-slate-700 text-left w-28">Nombre</th>
                  {dias.map(d => (
                    <th key={d} className="border border-slate-300 px-0 py-1 font-semibold text-slate-700 w-4">
                      {diaNumero(d)}
                    </th>
                  ))}
                  <th className="border border-slate-300 px-1 py-1 font-semibold text-slate-700 w-16">Paso a</th>
                  <th className="border border-slate-300 px-1 py-1 font-semibold text-slate-700 w-16">Viene de</th>
                  <th className="border border-slate-300 px-1 py-1 font-semibold text-slate-700 w-16">Observaciones</th>
                </tr>
              </thead>
              <tbody>
                {filas.map(fila => {
                  const hheeEmpleado = hheeAprobadas.filter(h => h.empleado === fila.empleado.id)
                  const hheePorDia = new Map(hheeEmpleado.map(h => [h.fecha?.slice(0, 10), h.horas]))
                  return (
                    <tr key={fila.empleado.id}>
                      <td className="border border-slate-300 px-1 py-1 text-center">{fila.empleado.legajo_num || '—'}</td>
                      <td className="border border-slate-300 px-1 py-1 whitespace-nowrap">{fila.empleado.apellido}, {fila.empleado.nombre}</td>
                      {dias.map(d => (
                        <td key={d} className="border border-slate-300 px-0 py-1 text-center">
                          {hheePorDia.get(d) ?? ''}
                        </td>
                      ))}
                      <td className="border border-slate-300 px-1 py-1" />
                      <td className="border border-slate-300 px-1 py-1" />
                      <td className="border border-slate-300 px-1 py-1" />
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {/* Referencias */}
            <p className="text-[8px] print:text-[6px] text-slate-500 mt-4">
              Referencias: número = horas trabajadas · A = ausente · F = feriado · celda vacía = día no laboral según turno asignado.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
