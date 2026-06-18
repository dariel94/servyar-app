import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useMaquina, useCreateMaquina, useUpdateMaquina, useDeleteMaquina } from '../hooks/useMaquinas'
import { useServicios } from '../../../servicios/hooks/useServicios'
import type { EstadoMaquina } from '../types'

const TIPOS = ['Aspiradora', 'Hidrolavadora', 'Lustradora', 'Abrillantadora', 'Escalera', 'Carro', 'Otro']

export default function MaquinaFormPage() {
  const { id }   = useParams<{ id: string }>()
  const isEdit   = !!id
  const navigate = useNavigate()

  const { data: maquina, isLoading } = useMaquina(id ?? '')
  const { data: servicios = [] }     = useServicios()
  const create = useCreateMaquina()
  const update = useUpdateMaquina()
  const remove = useDeleteMaquina()

  const [confirmDelete, setConfirmDelete] = useState(false)
  const isPending = create.isPending || update.isPending
  const error     = create.error || update.error

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd  = new FormData(e.currentTarget)
    const sId = fd.get('ultimo_servicio') as string
    const body = {
      nombre:                    fd.get('nombre') as string,
      tipo:                      fd.get('tipo') as string,
      numero_serie:              fd.get('numero_serie') as string,
      estado:                    fd.get('estado') as EstadoMaquina,
      ultimo_servicio:           sId || undefined,
      ultimo_servicio_nombre:    servicios.find(s => s.id === sId)?.nombre ?? '',
      fecha_ultimo_mantenimiento: (fd.get('fecha_ultimo_mantenimiento') as string) || undefined,
      observaciones:             fd.get('observaciones') as string,
    }

    if (isEdit) {
      update.mutate({ id: id!, data: body }, { onSuccess: () => navigate('/deposito/maquinas') })
    } else {
      create.mutate(body, { onSuccess: () => navigate('/deposito/maquinas') })
    }
  }

  if (isEdit && isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>

  return (
    <div>
      <div className="flex items-center gap-3 px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to="/deposito/maquinas" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">
          {isEdit ? 'Editar máquina' : 'Nueva máquina'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 max-w-3xl">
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
            <select name="ultimo_servicio" defaultValue={maquina?.ultimo_servicio ?? ''} className={IC}>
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

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-600 font-medium">
            No se pudo guardar. Verificá los datos e intentá de nuevo.
          </div>
        )}

        <button type="submit" disabled={isPending}
          className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60 active:bg-teal-700 transition-colors">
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

const IC = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
      <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">{title}</p>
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
