import { useRef, useState } from 'react'
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Camera, Loader2, Wrench, X } from 'lucide-react'
import PageHeader from '../../../../components/ui/PageHeader'
import { useMaquina, useCreateMaquina, useUpdateMaquina, useDeleteMaquina } from '../hooks/useMaquinas'
import { getFotoUrl } from '../api'
import { useServicios } from '../../../servicios/hooks/useServicios'
import type { EstadoMaquina } from '../types'

const TIPOS = ['Aspiradora', 'Hidrolavadora', 'Lustradora', 'Abrillantadora', 'Escalera', 'Carro', 'Otro']

export default function MaquinaFormPage() {
  const { id }   = useParams<{ id: string }>()
  const isEdit   = !!id
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const servicioInicial = params.get('servicio') ?? ''
  const query = servicioInicial ? `?servicio=${servicioInicial}` : ''

  const { data: maquina, isLoading } = useMaquina(id ?? '')
  const { data: servicios = [] }     = useServicios()
  const create = useCreateMaquina()
  const update = useUpdateMaquina()
  const remove = useDeleteMaquina()

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [foto,    setFoto]    = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const isPending = create.isPending || update.isPending
  const error     = create.error || update.error

  const fotoActual = maquina ? getFotoUrl(maquina) : null

  function handleFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFoto(f)
    setPreview(URL.createObjectURL(f))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd  = new FormData(e.currentTarget)
    const sId = (fd.get('ultimo_servicio') as string) || servicioInicial
    const body = {
      nombre:                    fd.get('nombre') as string,
      tipo:                      fd.get('tipo') as string,
      numero_serie:              fd.get('numero_serie') as string,
      estado:                    fd.get('estado') as EstadoMaquina,
      ultimo_servicio:           sId || undefined,
      ultimo_servicio_nombre:    servicios.find(s => s.id === sId)?.nombre ?? '',
      servicio_actual:           sId || undefined,
      fecha_ultimo_mantenimiento: (fd.get('fecha_ultimo_mantenimiento') as string) || undefined,
      observaciones:             fd.get('observaciones') as string,
    }

    if (isEdit) {
      update.mutate({ id: id!, data: body, foto }, { onSuccess: () => navigate(`/deposito/maquinas${query}`) })
    } else {
      create.mutate({ data: body, foto }, { onSuccess: () => navigate(`/deposito/maquinas${query}`) })
    }
  }

  if (isEdit && isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>

  return (
    <div className="min-h-full bg-canvas">
      <PageHeader Icon={Wrench} title={isEdit ? 'Editar máquina' : 'Nueva máquina'} subtitle="Identificación, estado y servicio actual"
        actions={<Link to={`/deposito/maquinas${query}`} className="rounded-lg p-2 text-fg-muted hover:bg-surface-hover"><ArrowLeft size={16} /></Link>} />

      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-4 px-4 pb-6 lg:px-6">
        <Section title="Identificación">
          <Field label="Nombre *">
            <input name="nombre" required defaultValue={maquina?.nombre}
              placeholder="Ej: Aspiradora Industrial A1" className={IC} />
          </Field>
          <Field label="Tipo">
            <select name="tipo" defaultValue={maquina?.tipo ?? ''} className={IC}>
              <option value="">Seleccionar…</option>
              {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="N° de serie">
            <input name="numero_serie" defaultValue={maquina?.numero_serie}
              placeholder="SN-12345" className={IC} />
          </Field>
        </Section>

        <Section title="Estado">
          <Field label="Estado actual">
            <select name="estado" defaultValue={maquina?.estado ?? 'operativa'} className={IC}>
              <option value="operativa">Operativa</option>
              <option value="en_reparacion">En reparación</option>
              <option value="baja">Baja</option>
            </select>
          </Field>
          <Field label="Fecha último mantenimiento">
            <input name="fecha_ultimo_mantenimiento" type="date"
              defaultValue={maquina?.fecha_ultimo_mantenimiento?.slice(0, 10)} className={IC} />
          </Field>
        </Section>

        <Section title="Servicio asociado">
          <Field label="Último servicio">
            <select name="ultimo_servicio" defaultValue={maquina?.servicio_actual || maquina?.ultimo_servicio || servicioInicial} className={IC}>
              <option value="">Sin servicio asociado</option>
              {servicios.map(s => (
                <option key={s.id} value={s.id}>{s.nombre} – {s.nombre_cliente}</option>
              ))}
            </select>
          </Field>
        </Section>

        <Section title="Observaciones">
          <Field label="">
            <textarea name="observaciones" defaultValue={maquina?.observaciones}
              rows={3} placeholder="Notas sobre el estado o historial…"
              className={`${IC} resize-none`} />
          </Field>
        </Section>

        <Section title="Foto">
          <Field label="">
            <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFoto} />
            {preview || fotoActual ? (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-stone-100">
                <img src={preview ?? fotoActual ?? ''} alt="foto de la máquina" className="w-full h-full object-cover" />
                {preview && (
                  <button
                    type="button"
                    onClick={() => { setFoto(null); setPreview(null) }}
                    className="absolute top-2 right-2 bg-black/50 rounded-full p-1"
                  >
                    <X size={14} className="text-white" />
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full border-2 border-dashed border-stone-200 rounded-xl py-6 flex flex-col items-center gap-2 text-slate-400 active:bg-stone-50"
              >
                <Camera size={22} />
                <span className="text-sm">Agregar foto</span>
              </button>
            )}
            {(preview || fotoActual) && !preview && (
              <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 text-xs text-teal-600 font-medium">
                Cambiar foto
              </button>
            )}
          </Field>
        </Section>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-600 font-medium">
            No se pudo guardar. Verificá los datos e intentá de nuevo.
          </div>
        )}

        <button type="submit" disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-semibold text-white transition-opacity disabled:opacity-60">
          {isPending && <Loader2 size={16} className="animate-spin" />}
          {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Registrar máquina'}
        </button>

        {isEdit && (confirmDelete ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
            <p className="text-sm text-red-700 font-medium">¿Eliminar esta máquina?</p>
            <div className="flex gap-2">
              <button type="button"
                onClick={() => remove.mutate(id!, { onSuccess: () => navigate('/deposito/maquinas') })}
                disabled={remove.isPending}
                className="flex-1 bg-red-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
                {remove.isPending ? 'Eliminando…' : 'Sí, eliminar'}
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)}
                className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium">
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)}
            className="w-full py-2.5 text-sm font-medium text-red-500">
            Eliminar máquina
          </button>
        ))}
      </form>
    </div>
  )
}

const IC = 'w-full rounded-xl border border-ui-border bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:ring-2 focus:ring-brand'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-xs">
      <p className="border-b border-ui-divider bg-surface-2 px-4 py-2.5 text-xs font-semibold text-fg-muted">{title}</p>
      <div className="divide-y divide-ui-divider">{children}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3">
      {label && <label className="mb-1.5 block text-xs font-medium text-fg-muted">{label}</label>}
      {children}
    </div>
  )
}
