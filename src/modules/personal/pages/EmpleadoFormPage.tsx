import { useState, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Loader2, MapPin } from 'lucide-react'
import { useEmpleado, useCreateEmpleado, useUpdateEmpleado } from '../hooks/useEmpleados'
import AddressAutocomplete, { type AddressResult } from '../../../components/ui/AddressAutocomplete'

const puestos = [
  'Operario/a de limpieza',
  'Supervisor/a',
  'Encargado/a de depósito',
  'Administrativo/a',
  'Gerencia',
  'Otro',
]

export default function EmpleadoFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id
  const navigate = useNavigate()

  const { data: empleado, isLoading } = useEmpleado(id ?? '')
  const [estadoField, setEstadoField] = useState<string | null>(null)
  const estadoEfectivo = estadoField ?? empleado?.estado ?? 'activo'
  const create = useCreateEmpleado()
  const update = useUpdateEmpleado(id ?? '')

  // Dirección con autocomplete
  const [domicilio, setDomicilio] = useState('')
  const handleAddress = useCallback((r: AddressResult) => {
    setDomicilio(r.address)
  }, [])

  const isPending = create.isPending || update.isPending
  const mutationError = create.error || update.error

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)

    // Limpiar archivos vacíos y strings vacíos (campos opcionales no completados)
    for (const [key, value] of [...fd.entries()]) {
      if (value instanceof File && value.size === 0) fd.delete(key)
      else if (value === '') fd.delete(key)
    }

    // Domicilio viene del autocomplete; si no hubo selección nueva, conservar el existente
    const domicilioFinal = domicilio || (isEdit ? (empleado?.domicilio ?? '') : '')
    if (domicilioFinal) fd.set('domicilio', domicilioFinal)

    if (isEdit) {
      update.mutate(fd, { onSuccess: () => navigate(`/personal/${id}`) })
    } else {
      create.mutate(fd, { onSuccess: emp => navigate(`/personal/${emp.id}`) })
    }
  }

  if (isEdit && isLoading) {
    return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  }

  return (
    <div>
      <div className="flex items-center gap-3 px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to={isEdit ? `/personal/${id}` : '/personal'} className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">
          {isEdit ? 'Editar empleado' : 'Nuevo empleado'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 max-w-3xl">

        {/* Identificación */}
        <Section title="Identificación">
          <Field label="N° de legajo">
            <input
              name="legajo_num"
              defaultValue={empleado?.legajo_num}
              className={inputClass}
              placeholder="Ej: 0042"
            />
          </Field>
          <Field label="Nombre *">
            <input
              name="nombre"
              required
              defaultValue={empleado?.nombre}
              className={inputClass}
              placeholder="Ej: Juan"
            />
          </Field>
          <Field label="Apellido *">
            <input
              name="apellido"
              required
              defaultValue={empleado?.apellido}
              className={inputClass}
              placeholder="Ej: García"
            />
          </Field>
          <Field label="DNI *">
            <input
              name="dni"
              required
              defaultValue={empleado?.dni}
              className={inputClass}
              placeholder="Ej: 30123456"
              inputMode="numeric"
            />
          </Field>
          <Field label="CUIL">
            <input
              name="cuil"
              defaultValue={empleado?.cuil}
              className={inputClass}
              placeholder="Ej: 20-30123456-5"
            />
          </Field>
        </Section>

        {/* Datos personales */}
        <Section title="Datos personales">
          <Field label="Fecha de nacimiento">
            <input
              name="fecha_nacimiento"
              type="date"
              defaultValue={empleado?.fecha_nacimiento?.slice(0, 10)}
              className={inputClass}
            />
          </Field>
          <Field label="Nacionalidad">
            <input
              name="nacionalidad"
              defaultValue={empleado?.nacionalidad}
              className={inputClass}
              placeholder="Ej: Argentina"
            />
          </Field>
          <Field label="Estado civil">
            <select
              name="estado_civil"
              defaultValue={empleado?.estado_civil ?? ''}
              className={inputClass}
            >
              <option value="">Seleccionar…</option>
              <option value="soltero">Soltero/a</option>
              <option value="casado">Casado/a</option>
              <option value="divorciado">Divorciado/a</option>
              <option value="viudo">Viudo/a</option>
              <option value="conviviente">Conviviente</option>
            </select>
          </Field>
          <Field label="Domicilio">
            <AddressAutocomplete
              key={isEdit ? `edit-${empleado?.id}` : 'new'}
              defaultValue={empleado?.domicilio ?? ''}
              onSelect={handleAddress}
              placeholder="Buscá la dirección…"
            />
            {domicilio && (
              <p className="text-xs text-teal-600 font-medium mt-1.5 flex items-center gap-1">
                <MapPin size={11} />
                {domicilio}
              </p>
            )}
          </Field>
        </Section>

        {/* Contacto */}
        <Section title="Contacto">
          <Field label="Teléfono">
            <input
              name="telefono"
              type="tel"
              defaultValue={empleado?.telefono}
              className={inputClass}
              placeholder="Ej: 11 1234-5678"
            />
          </Field>
          <Field label="Email">
            <input
              name="email"
              type="email"
              defaultValue={empleado?.email}
              className={inputClass}
              placeholder="Ej: juan@email.com"
            />
          </Field>
        </Section>

        {/* Situación laboral */}
        <Section title="Situación laboral">
          <Field label="Puesto">
            <select name="puesto" defaultValue={empleado?.puesto ?? ''} className={inputClass}>
              <option value="">Seleccionar…</option>
              {puestos.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="Categoría">
            <input
              name="categoria"
              defaultValue={empleado?.categoria}
              className={inputClass}
              placeholder="Ej: Categoría A"
            />
          </Field>
          <Field label="Jornada">
            <select
              name="jornada"
              defaultValue={empleado?.jornada ?? ''}
              className={inputClass}
            >
              <option value="">Seleccionar…</option>
              <option value="completa">Completa</option>
              <option value="media_jornada">Media jornada</option>
              <option value="part_time">Part-time</option>
            </select>
          </Field>
          <Field label="Obra social">
            <input
              name="obra_social"
              defaultValue={empleado?.obra_social}
              className={inputClass}
              placeholder="Ej: OSECAC"
            />
          </Field>
          <Field label="Fecha de ingreso">
            <input
              name="fecha_ingreso"
              type="date"
              defaultValue={empleado?.fecha_ingreso?.slice(0, 10)}
              className={inputClass}
            />
          </Field>
          <Field label="Estado">
            <select
              name="estado"
              defaultValue={empleado?.estado ?? 'activo'}
              onChange={e => setEstadoField(e.target.value)}
              className={inputClass}
            >
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
              <option value="suspendido">Suspendido</option>
            </select>
          </Field>
        </Section>

        {/* Preocupacional */}
        <Section title="Preocupacional">
          <Field label="Vencimiento del preocupacional">
            <input
              name="fecha_vencimiento_preocupacional"
              type="date"
              defaultValue={empleado?.fecha_vencimiento_preocupacional?.slice(0, 10)}
              className={inputClass}
            />
          </Field>
        </Section>

        {/* Baja — solo visible cuando estado es inactivo */}
        {estadoEfectivo === 'inactivo' && <Section title="Baja">
          <Field label="Fecha de baja">
            <input
              name="fecha_baja"
              type="date"
              defaultValue={empleado?.fecha_baja?.slice(0, 10)}
              className={inputClass}
            />
          </Field>
          <Field label="Motivo de baja">
            <textarea
              name="motivo_baja"
              defaultValue={empleado?.motivo_baja}
              className={`${inputClass} resize-none`}
              rows={3}
              placeholder="Ej: Renuncia voluntaria"
            />
          </Field>
        </Section>}

        {/* Foto */}
        <Section title="Foto">
          <Field label="Imagen de perfil">
            <input
              type="file"
              name="foto"
              accept="image/*"
              className="text-sm text-slate-600 w-full"
            />
          </Field>
        </Section>

        {mutationError && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
            <p className="font-medium mb-1">No se pudo guardar</p>
            <PbErrorDetail error={mutationError} />
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60 active:bg-slate-900 transition-colors"
        >
          {isPending && <Loader2 size={16} className="animate-spin" />}
          {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear empleado'}
        </button>
      </form>
    </div>
  )
}

function PbErrorDetail({ error }: { error: unknown }) {
  const e = error as { message?: string; data?: { data?: Record<string, { message?: string }> } }
  const fieldErrors = Object.entries(e?.data?.data ?? {})
  return (
    <>
      <p className="text-xs text-red-500">{e?.message ?? 'Error desconocido'}</p>
      {fieldErrors.length > 0 && (
        <ul className="mt-1 space-y-0.5">
          {fieldErrors.map(([field, err]) => (
            <li key={field} className="text-xs text-red-500">
              <span className="font-medium">{field}:</span> {err?.message}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

const inputClass =
  'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
      <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
        {title}
      </p>
      <div className="divide-y divide-stone-100">{children}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3">
      <label className="block text-xs text-slate-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
