import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Printer } from 'lucide-react'
import { useEmpleado } from '../../personal/hooks/useEmpleados'
import { useUniformes } from '../hooks/useUniformes'
import { formatDate, formatDateShort } from '../../../utils/format'
import type { TipoUniforme, EstadoUniforme } from '../types'

const tipoLabel: Record<TipoUniforme, string> = {
  camisa: 'Camisa', pantalon: 'Pantalón', zapatos: 'Zapatos',
  guantes: 'Guantes', casco: 'Casco', chaleco: 'Chaleco',
  overall: 'Overall', ambo: 'Ambo', otro: 'Otro',
}

const estadoLabel: Record<EstadoUniforme, string> = {
  nuevo: 'Nuevo', bueno: 'Buen estado', regular: 'Regular',
  deteriorado: 'Deteriorado', devuelto: 'Devuelto',
}

const EMPTY_ROWS = 3

export default function PlanillaEEPP() {
  const { id } = useParams<{ id: string }>()
  const { data: empleado, isLoading: el } = useEmpleado(id!)
  const { data: uniformes = [], isLoading: ul } = useUniformes(id!)

  const hoy = new Date().toLocaleDateString('es-AR', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  if (el || ul) {
    return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  }
  if (!empleado) {
    return <p className="text-center text-red-500 py-16 text-sm">Empleado no encontrado</p>
  }

  const extraRows = Math.max(0, EMPTY_ROWS - uniformes.length)

  return (
    <div>
      {/* Barra de acciones — oculta al imprimir */}
      <div className="print:hidden flex items-center justify-between px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to={`/personal/${id}`} className="flex items-center gap-2 text-teal-600 text-sm font-medium">
          <ArrowLeft size={16} /> Volver al legajo
        </Link>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-xl text-sm font-semibold active:bg-teal-700"
        >
          <Printer size={15} /> Imprimir / PDF
        </button>
      </div>

      {/* Contenido imprimible */}
      <div className="max-w-2xl mx-auto px-6 py-8 print:px-8 print:py-6 print:max-w-full bg-white">

        {/* Encabezado */}
        <div className="text-center mb-6 border-b-2 border-slate-800 pb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">Servyar</p>
          <h1 className="text-base font-bold text-slate-900 uppercase tracking-wide leading-tight">
            Planilla de entrega de elementos de protección personal
          </h1>
          <p className="text-xs text-slate-500 mt-1">Fecha de emisión: {hoy}</p>
        </div>

        {/* Datos del empleado */}
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">Datos del empleado</p>
          <table className="w-full text-sm border-collapse">
            <tbody>
              <tr>
                <td className="py-1.5 pr-3 text-slate-500 font-medium w-36">Apellido y nombre</td>
                <td className="py-1.5 border-b border-slate-300 font-semibold text-slate-800">
                  {empleado.apellido}, {empleado.nombre}
                </td>
                <td className="py-1.5 px-3 text-slate-500 font-medium w-20">Legajo</td>
                <td className="py-1.5 border-b border-slate-300 font-semibold text-slate-800 w-24">
                  {empleado.legajo_num || '—'}
                </td>
              </tr>
              <tr>
                <td className="py-1.5 pr-3 text-slate-500 font-medium">DNI</td>
                <td className="py-1.5 border-b border-slate-300 font-semibold text-slate-800">
                  {empleado.dni || '—'}
                </td>
                <td className="py-1.5 px-3 text-slate-500 font-medium">CUIL</td>
                <td className="py-1.5 border-b border-slate-300 font-semibold text-slate-800">
                  {empleado.cuil || '—'}
                </td>
              </tr>
              <tr>
                <td className="py-1.5 pr-3 text-slate-500 font-medium">Puesto</td>
                <td className="py-1.5 border-b border-slate-300 font-semibold text-slate-800">
                  {empleado.puesto || '—'}
                </td>
                <td className="py-1.5 px-3 text-slate-500 font-medium">Ingreso</td>
                <td className="py-1.5 border-b border-slate-300 font-semibold text-slate-800">
                  {formatDate(empleado.fecha_ingreso)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Tabla de prendas / EPP */}
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
            Detalle de prendas y EPP entregados
          </p>
          <table className="w-full text-xs border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 px-2 py-2 text-left font-semibold text-slate-700 w-28">Prenda / EPP</th>
                <th className="border border-slate-300 px-2 py-2 text-left font-semibold text-slate-700 w-16">Talle</th>
                <th className="border border-slate-300 px-2 py-2 text-left font-semibold text-slate-700 w-24">Estado</th>
                <th className="border border-slate-300 px-2 py-2 text-left font-semibold text-slate-700 w-24">F. entrega</th>
                <th className="border border-slate-300 px-2 py-2 text-left font-semibold text-slate-700 w-24">F. devolución</th>
                <th className="border border-slate-300 px-2 py-2 text-left font-semibold text-slate-700">Observaciones</th>
              </tr>
            </thead>
            <tbody>
              {uniformes.map(u => (
                <tr key={u.id} className={u.estado === 'devuelto' ? 'text-slate-400' : ''}>
                  <td className="border border-slate-300 px-2 py-2">{tipoLabel[u.tipo] ?? u.tipo}</td>
                  <td className="border border-slate-300 px-2 py-2">{u.talle || '—'}</td>
                  <td className="border border-slate-300 px-2 py-2">{estadoLabel[u.estado] ?? u.estado}</td>
                  <td className="border border-slate-300 px-2 py-2">{u.fecha_entrega ? formatDateShort(u.fecha_entrega) : '—'}</td>
                  <td className="border border-slate-300 px-2 py-2">{u.fecha_devolucion ? formatDateShort(u.fecha_devolucion) : '—'}</td>
                  <td className="border border-slate-300 px-2 py-2">{u.observaciones || ''}</td>
                </tr>
              ))}
              {/* Filas vacías para completar manualmente */}
              {Array.from({ length: extraRows }).map((_, i) => (
                <tr key={`empty-${i}`}>
                  <td className="border border-slate-300 px-2 py-4" />
                  <td className="border border-slate-300 px-2 py-4" />
                  <td className="border border-slate-300 px-2 py-4" />
                  <td className="border border-slate-300 px-2 py-4" />
                  <td className="border border-slate-300 px-2 py-4" />
                  <td className="border border-slate-300 px-2 py-4" />
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-slate-400 mt-1">
            Total: {uniformes.filter(u => u.estado !== 'devuelto').length} prenda{uniformes.filter(u => u.estado !== 'devuelto').length !== 1 ? 's' : ''} en uso
          </p>
        </div>

        {/* Declaración */}
        <p className="text-xs text-slate-600 mb-8 leading-relaxed border border-slate-300 rounded px-3 py-2 bg-slate-50">
          El firmante declara haber recibido las prendas y elementos de protección personal (EPP) detallados
          en el presente formulario, comprometiéndose a utilizarlos correctamente y a devolverlos en las
          condiciones acordadas al momento de su egreso o cuando la empresa lo requiera.
        </p>

        {/* Firmas */}
        <div className="grid grid-cols-2 gap-12 mt-4">
          <div>
            <div className="border-t border-slate-800 pt-2 mt-12">
              <p className="text-xs font-semibold text-slate-700">Firma del empleado</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {empleado.apellido}, {empleado.nombre}
              </p>
            </div>
          </div>
          <div>
            <div className="border-t border-slate-800 pt-2 mt-12">
              <p className="text-xs font-semibold text-slate-700">Firma del responsable</p>
              <p className="text-xs text-slate-500 mt-0.5">Aclaración: _______________</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
