import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Loader2, Plus, X } from 'lucide-react'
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
    const body = {
      razon_social:    fd.get('razon_social')    as string,
      nombre_fantasia: fd.get('nombre_fantasia') as string,
      cuit:            fd.get('cuit')            as string,
      tipo_iva:        fd.get('tipo_iva')        as string,
      tipo_empresa:    fd.get('tipo_empresa')    as string,
      domicilio:       fd.get('domicilio')       as string,
      localidad:       fd.get('localidad')       as string,
      codigo_postal:   fd.get('codigo_postal')   as string,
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

  return (
    <div>
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to={isEdit ? `/clientes/${id}` : '/clientes'} className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">
          {isEdit ? 'Editar cliente' : 'Nuevo cliente'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="px-4 py-4 space-y-4">

        {/* Identificación */}
        <Section title="Identificación">
          <Field label="Razón social *">
            <input name="razon_social" required defaultValue={cliente?.razon_social}
              placeholder="Ej: Edificios del Norte SA" className={inputClass} />
          </Field>
          <Field label="Nombre de fantasía">
            <input name="nombre_fantasia" defaultValue={cliente?.nombre_fantasia}
              placeholder="Ej: EdNorte" className={inputClass} />
          </Field>
          <Field label="CUIT">
            <input name="cuit" defaultValue={cliente?.cuit}
              placeholder="20-12345678-9" className={inputClass} />
          </Field>
          <Field label="Tipo de IVA">
            <select name="tipo_iva" defaultValue={cliente?.tipo_iva ?? ''} className={inputClass}>
              <option value="">Seleccionar…</option>
              {TIPOS_IVA.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Tipo de empresa">
            <input name="tipo_empresa" defaultValue={cliente?.tipo_empresa}
              placeholder="SA, SRL, SAS, Unipersonal…" className={inputClass} />
          </Field>
        </Section>

        {/* Domicilio */}
        <Section title="Domicilio">
          <Field label="Dirección">
            <input name="domicilio" defaultValue={cliente?.domicilio}
              placeholder="Av. Corrientes 1234" className={inputClass} />
          </Field>
          <div className="px-4 py-3 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Localidad</label>
              <input name="localidad" defaultValue={cliente?.localidad}
                placeholder="Buenos Aires" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Código postal</label>
              <input name="codigo_postal" defaultValue={cliente?.codigo_postal}
                placeholder="1043" className={inputClass} />
            </div>
          </div>
        </Section>

        {/* Contrato */}
        <Section title="Contrato">
          <Field label="Fecha de inicio">
            <input name="fecha_inicio" type="date"
              defaultValue={cliente?.fecha_inicio?.slice(0, 10)} className={inputClass} />
          </Field>
          <Field label="Última venta">
            <input name="ultima_venta" type="date"
              defaultValue={cliente?.ultima_venta?.slice(0, 10)} className={inputClass} />
          </Field>
          <Field label="Condición de pago">
            <input name="condicion_pago" defaultValue={cliente?.condicion_pago}
              placeholder="Ej: 30 días, Contado…" className={inputClass} />
          </Field>
        </Section>

        {/* Contactos */}
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-stone-50 border-b border-stone-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Contactos</p>
            <button type="button" onClick={addContacto}
              className="flex items-center gap-1 text-teal-600 text-xs font-semibold">
              <Plus size={13} /> Agregar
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
                    <button type="button" onClick={() => removeContacto(i)} className="text-red-400 p-0.5">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={c.area} onChange={e => updateContacto(i, 'area', e.target.value)}
                      placeholder="Área (ej: RRHH)" className={inputSmClass} />
                    <input value={c.nombre} onChange={e => updateContacto(i, 'nombre', e.target.value)}
                      placeholder="Nombre" className={inputSmClass} />
                    <input value={c.telefono} onChange={e => updateContacto(i, 'telefono', e.target.value)}
                      placeholder="Teléfono" inputMode="tel" className={inputSmClass} />
                    <input value={c.email} onChange={e => updateContacto(i, 'email', e.target.value)}
                      placeholder="Email" inputMode="email" className={inputSmClass} />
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
              placeholder="Notas internas sobre el cliente…" className={`${inputClass} resize-none`} />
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
          className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60 active:bg-teal-700 transition-colors"
        >
          {isPending && <Loader2 size={16} className="animate-spin" />}
          {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear cliente'}
        </button>
      </form>
    </div>
  )
}

const inputClass   = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white'
const inputSmClass = 'w-full border border-stone-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 bg-white'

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
