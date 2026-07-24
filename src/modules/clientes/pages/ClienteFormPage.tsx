import { ArrowLeft, Loader2, MapPin, Plus, X } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AddressAutocomplete, { type AddressResult } from '../../../components/ui/AddressAutocomplete'
import { useCliente, useCreateCliente, useUpdateCliente } from '../hooks/useClientes'
import type { Contacto } from '../types'

const TIPOS_IVA = [
  'Responsable Inscripto',
  'Monotributista',
  'Exento',
  'No Responsable',
  'Consumidor Final',
]

export default function ClienteFormPage() {
  const { id }   = useParams<{ id: string }>()
  const isEdit   = !!id
  const navigate = useNavigate()

  const { data: cliente, isLoading } = useCliente(id ?? '')
  const create = useCreateCliente()
  const update = useUpdateCliente(id ?? '')

  // Dirección con autocomplete
  const [domicilio, setDomicilio] = useState('')
  const [lat, setLat]             = useState('')
  const [lng, setLng]             = useState('')

  const handleAddress = useCallback((r: AddressResult) => {
    setDomicilio(r.address)
    setLat(r.lat)
    setLng(r.lng)
  }, [])

  // Contactos
  const [contactos, setContactos] = useState<Contacto[]>([])

  const contactosActuales = isEdit && cliente
    ? (contactos.length === 0 && cliente.contactos?.length > 0 ? cliente.contactos : contactos)
    : contactos

  const isPending = create.isPending || update.isPending
  const error     = create.error || update.error

  function addContacto() {
    setContactos(prev => [...(isEdit ? contactosActuales : prev), { area: '', nombre: '', telefono: '', email: '' }])
  }

  function updateContacto(index: number, field: keyof Contacto, value: string) {
    const base = isEdit ? [...contactosActuales] : [...contactos]
    base[index] = { ...base[index], [field]: value }
    setContactos(base)
  }

  function removeContacto(index: number) {
    const base = isEdit ? [...contactosActuales] : [...contactos]
    base.splice(index, 1)
    setContactos([...base])
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)

    // Dirección: usa el valor del autocomplete si fue seleccionado, sino el del input
    const domicilioFinal = domicilio || (fd.get('domicilio_raw') as string) || ''
    const latFinal       = lat || (cliente?.lat ?? '')
    const lngFinal       = lng || (cliente?.lng ?? '')

    const body = {
      razon_social:    fd.get('razon_social')    as string,
      nombre_fantasia: fd.get('nombre_fantasia') as string,
      cuit:            fd.get('cuit')            as string,
      tipo_iva:        fd.get('tipo_iva')        as string,
      tipo_empresa:    fd.get('tipo_empresa')    as string,
      domicilio:       domicilioFinal,
      localidad:       fd.get('localidad')       as string,
      codigo_postal:   fd.get('codigo_postal')   as string,
      lat:             latFinal,
      lng:             lngFinal,
      condicion_pago:  fd.get('condicion_pago')  as string,
      fecha_inicio:    (fd.get('fecha_inicio')   as string) || undefined,
      ultima_venta:    (fd.get('ultima_venta')   as string) || undefined,
      observaciones:   fd.get('observaciones')   as string,
      contactos:       contactosActuales.filter(c => c.nombre || c.area),
    }

    if (isEdit) {
      update.mutate(body, { onSuccess: () => navigate(`/clientes/${id}`) })
    } else {
      create.mutate(body, { onSuccess: c => navigate(`/clientes/${c.id}`) })
    }
  }

  if (isEdit && isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>

  // Valores actuales de lat/lng (del registro o del autocomplete)
  const latActual = lat || cliente?.lat || ''
  const lngActual = lng || cliente?.lng || ''

  return (
    <div className="min-h-full bg-canvas pb-6">
      <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-ui-border bg-surface px-4 py-3 lg:px-8">
        <Link to={isEdit ? `/clientes/${id}` : '/clientes'} className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">
          {isEdit ? 'Editar cliente' : 'Nuevo cliente'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl space-y-5 px-4 py-5 lg:px-8 lg:py-6">

        {/* Identificación */}
        <Section title="Identificación">
          <Field label="Razón social *">
            <input name="razon_social" required defaultValue={cliente?.razon_social}
              placeholder="Ej: Edificios del Norte SA" className={IC} />
          </Field>
          <Field label="Nombre de fantasía">
            <input name="nombre_fantasia" defaultValue={cliente?.nombre_fantasia}
              placeholder="Ej: EdNorte" className={IC} />
          </Field>
          <Field label="CUIT">
            <input name="cuit" defaultValue={cliente?.cuit}
              placeholder="20-12345678-9" inputMode="numeric" className={IC} />
          </Field>
          <Field label="Tipo de IVA">
            <select name="tipo_iva" defaultValue={cliente?.tipo_iva ?? ''} className={IC}>
              <option value="">Seleccionar…</option>
              {TIPOS_IVA.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Tipo de empresa">
            <input name="tipo_empresa" defaultValue={cliente?.tipo_empresa}
              placeholder="SA, SRL, SAS, Unipersonal…" className={IC} />
          </Field>
        </Section>

        {/* Domicilio */}
        <Section title="Domicilio">
          <Field label="Dirección">
            <AddressAutocomplete
              key={isEdit ? `edit-${cliente?.id}` : 'new'}
              defaultValue={cliente?.domicilio ?? ''}
              name="domicilio_raw"
              onChange={setDomicilio}
              onSelect={handleAddress}
              placeholder="Buscá la dirección…"
            />
            {latActual && lngActual && (
              <p className="text-xs text-teal-600 font-medium mt-1.5 flex items-center gap-1">
                <MapPin size={11} />
                {parseFloat(latActual).toFixed(5)}, {parseFloat(lngActual).toFixed(5)}
              </p>
            )}
          </Field>
          <div className="px-4 py-3 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Localidad</label>
              <input name="localidad" defaultValue={cliente?.localidad}
                placeholder="Buenos Aires" className={IC} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Código postal</label>
              <input name="codigo_postal" defaultValue={cliente?.codigo_postal}
                placeholder="1043" inputMode="numeric" className={IC} />
            </div>
          </div>
        </Section>

        {/* Contrato */}
        <Section title="Contrato">
          <Field label="Fecha de inicio">
            <input name="fecha_inicio" type="date"
              defaultValue={cliente?.fecha_inicio?.slice(0, 10)} className={IC} />
          </Field>
          <Field label="Última venta">
            <input name="ultima_venta" type="date"
              defaultValue={cliente?.ultima_venta?.slice(0, 10)} className={IC} />
          </Field>
          <Field label="Condición de pago">
            <input name="condicion_pago" defaultValue={cliente?.condicion_pago}
              placeholder="Ej: 30 días, Contado…" className={IC} />
          </Field>
        </Section>

        {/* Contactos */}
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-stone-50 border-b border-stone-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Contactos</p>
            <button type="button" onClick={addContacto}
              className="flex items-center gap-1 text-teal-600 text-xs font-semibold cursor-pointer">
              <Plus size={14} /> Agregar
            </button>
          </div>
          {contactosActuales.length === 0 ? (
            <p className="text-center text-slate-400 text-xs py-4">Sin contactos</p>
          ) : (
            <div className="divide-y divide-stone-100">
              {contactosActuales.map((c, i) => (
                <div key={i} className="px-4 py-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-500">Contacto {i + 1}</p>
                    <button type="button" onClick={() => removeContacto(i)} className="text-red-400 p-0.5 cursor-pointer">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={c.area}     onChange={e => updateContacto(i, 'area', e.target.value)}
                      placeholder="Área (ej: RRHH)" className={ICS} />
                    <input value={c.nombre}   onChange={e => updateContacto(i, 'nombre', e.target.value)}
                      placeholder="Nombre" className={ICS} />
                    <input value={c.telefono} onChange={e => updateContacto(i, 'telefono', e.target.value)}
                      placeholder="Teléfono" inputMode="tel" className={ICS} />
                    <input value={c.email}    onChange={e => updateContacto(i, 'email', e.target.value)}
                      placeholder="Email" inputMode="email" className={ICS} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Observaciones */}
        <Section title="Observaciones">
          <Field label="">
            <textarea name="observaciones" defaultValue={cliente?.observaciones} rows={3}
              placeholder="Notas internas sobre el cliente…" className={`${IC} resize-none`} />
          </Field>
        </Section>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-600 font-medium">
            No se pudo guardar el cliente. Verificá los datos e intentá de nuevo.
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60 active:bg-teal-700 transition-colors cursor-pointer"
        >
          {isPending && <Loader2 size={16} className="animate-spin" />}
          {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear cliente'}
        </button>
      </form>
    </div>
  )
}

const IC  = 'w-full rounded-xl border border-ui-border bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:ring-2 focus:ring-brand'
const ICS = 'w-full rounded-lg border border-ui-border bg-surface px-3 py-2 text-xs text-fg placeholder:text-fg-faint focus:outline-none focus:ring-1 focus:ring-brand'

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
      {label && <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>}
      {children}
    </div>
  )
}
