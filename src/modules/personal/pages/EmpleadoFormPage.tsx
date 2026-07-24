import { ArrowLeft, Loader2, MapPin } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AddressAutocomplete, { type AddressResult } from '../../../components/ui/AddressAutocomplete'
import { useCreateEmpleado, useEmpleado, useUpdateEmpleado } from '../hooks/useEmpleados'
import { PUESTOS_PERSONAL } from '../constants'
import FormSection from '../../../components/ui/FormSection'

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
    <div className="min-h-full bg-canvas pb-6">
      <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-ui-border bg-surface px-4 py-3 lg:px-8">
        <Link
          to={isEdit ? `/personal/${id}` : '/personal'}
          className="-ml-1 rounded-lg p-1 text-brand hover:bg-surface-hover"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <p className="font-semibold text-fg">
          {isEdit ? 'Editar empleado' : 'Nuevo empleado'}
          </p>
          <p className="mt-0.5 text-[11px] text-fg-muted">
            Identificación, contacto y situación laboral
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl space-y-5 px-4 py-5 lg:px-8 lg:py-6">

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
              name="domicilio"
              onChange={setDomicilio}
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
              {PUESTOS_PERSONAL.map(p => <option key={p} value={p}>{p}</option>)}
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
              className="w-full text-sm text-fg-body file:mr-3 file:rounded-lg file:border-0 file:bg-accent-bg file:px-3 file:py-2 file:text-xs file:font-semibold file:text-brand"
            />
          </Field>
        </Section>

        {mutationError && (
          <div className="rounded-xl border border-crit-bd bg-crit-bg px-4 py-3 text-sm text-crit-fg">
            <p className="font-medium mb-1">No se pudo guardar</p>
            <PbErrorDetail error={mutationError} />
          </div>
        )}

        <div className="sticky bottom-3 flex gap-3 rounded-2xl border border-ui-border bg-surface/95 p-3 shadow-lg backdrop-blur">
          <Link
            to={isEdit ? `/personal/${id}` : '/personal'}
            className="flex h-10 flex-1 items-center justify-center rounded-xl border border-ui-border bg-surface-2 text-sm font-medium text-fg-body hover:bg-surface-hover"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="flex h-10 flex-[2] items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isPending && <Loader2 size={16} className="animate-spin" />}
            {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear empleado'}
          </button>
        </div>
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
  'w-full rounded-xl border border-ui-border bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:ring-2 focus:ring-brand'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <FormSection title={title} tone={title === 'Baja' ? 'danger' : 'default'}>
      {children}
    </FormSection>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3.5">
      <label className="mb-1.5 block text-xs font-medium text-fg-muted">{label}</label>
      {children}
    </div>
  )
}
