import { Loader2, AlertCircle, UserCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useEmpleadoByUsuario } from '../modules/personal/hooks/useEmpleados'
import { formatDate } from '../utils/format'
import type { Empleado } from '../modules/personal/types'

export default function PerfilPage() {
  const { user } = useAuth()
  const { data: empleado, isLoading } = useEmpleadoByUsuario(user?.id ?? '')

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={24} className="animate-spin text-teal-500" />
      </div>
    )
  }

  if (!empleado) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 px-6 text-center">
        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center">
          <AlertCircle size={28} className="text-amber-400" strokeWidth={1.5} />
        </div>
        <div>
          <p className="font-semibold text-slate-800">Tu cuenta no está vinculada a un empleado</p>
          <p className="text-sm text-slate-400 mt-1">
            Pedile a un administrador que vincule tu cuenta con tu legajo.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Cabecera del perfil */}
      <div className="bg-white border-b border-stone-100 px-4 py-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
          <UserCircle size={32} className="text-teal-600" strokeWidth={1.5} />
        </div>
        <div className="min-w-0">
          <p className="text-base font-bold text-slate-800 leading-snug">
            {empleado.nombre} {empleado.apellido}
          </p>
          <p className="text-sm text-slate-500 mt-0.5">{empleado.puesto || 'Operario'}</p>
          <p className="text-xs text-slate-400 mt-0.5">{user?.email as string | undefined}</p>
        </div>
      </div>

      <MisDatos empleado={empleado} />
    </div>
  )
}

// ── Datos del legajo ─────────────────────────────────────────────────────────
function MisDatos({ empleado }: { empleado: Empleado }) {
  const jornadaLabel: Record<string, string> = {
    completa: 'Completa', media_jornada: 'Media jornada', part_time: 'Part-time',
  }

  const secciones = [
    { title: 'Identificación', rows: [
      ['Legajo N°', empleado.legajo_num],
      ['DNI',       empleado.dni],
      ['CUIL',      empleado.cuil],
    ]},
    { title: 'Contacto', rows: [
      ['Teléfono', empleado.telefono],
      ['Email',    empleado.email],
    ]},
    { title: 'Situación laboral', rows: [
      ['Puesto',      empleado.puesto],
      ['Categoría',   empleado.categoria],
      ['Jornada',     jornadaLabel[empleado.jornada] ?? empleado.jornada],
      ['Obra social', empleado.obra_social],
      ['Ingreso',     formatDate(empleado.fecha_ingreso)],
    ]},
  ]

  return (
    <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 max-w-4xl">
      {secciones.map(({ title, rows }) => (
        <div key={title}>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">{title}</p>
          <dl className="bg-white rounded-xl border border-stone-100 divide-y divide-stone-100 overflow-hidden">
            {(rows as [string, string][]).map(([label, value]) => (
              <div key={label} className="px-3 py-2.5">
                <dt className="text-xs text-slate-400 mb-0.5">{label}</dt>
                <dd className="text-sm text-slate-800 font-medium leading-snug">{value || '—'}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      <p className="text-xs text-slate-300 text-center pb-2">
        Para actualizar tus datos, contactá a un administrador.
      </p>
    </div>
  )
}
