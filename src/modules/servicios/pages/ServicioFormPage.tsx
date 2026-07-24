import { ArrowLeft, Loader2, Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useClientes } from '../../clientes/hooks/useClientes'
import { useLocalizaciones } from '../../clientes/hooks/useLocalizaciones'
import { useEmpleados } from '../../personal/hooks/useEmpleados'
import { useCreateServicio, useDeleteServicio, useServicio, useUpdateServicio } from '../hooks/useServicios'
import type { EmpleadoProhibido, EstadoServicio, TipoServicio } from '../types'

export default function ServicioFormPage() {
  const { id }   = useParams<{ id: string }>()
  const isEdit   = !!id
  const navigate = useNavigate()

  const { data: servicio, isLoading } = useServicio(id ?? '')
  const { data: clientes = [] }       = useClientes()
  const { data: empleados = [] }      = useEmpleados()
  const create = useCreateServicio()
  const update = useUpdateServicio(id ?? '')

  const [clienteId, setClienteId]         = useState(servicio?.cliente ?? '')
  const [localizacionId, setLocalizacionId] = useState(servicio?.localizacion ?? '')

  // En edición, sincronizar los selects cuando llega el servicio del servidor
  useEffect(() => {
    if (servicio) {
      if (!clienteId)     setClienteId(servicio.cliente ?? '')
      if (!localizacionId) setLocalizacionId(servicio.localizacion ?? '')
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [servicio?.id])

  const { data: localizaciones = [] } = useLocalizaciones(clienteId || (servicio?.cliente ?? ''))

  const [confirmDelete, setConfirmDelete]           = useState(false)
  const [prohibidos, setProhibidos]                 = useState<EmpleadoProhibido[]>([])
  const deleteServicio = useDeleteServicio()

  const isPending = create.isPending || update.isPending
  const error     = create.error || update.error

  const empleadosOrdenados = [...empleados].sort((a, b) =>
    `${a.apellido} ${a.nombre}`.localeCompare(`${b.apellido} ${b.nombre}`),
  )

  const supervisores = empleadosOrdenados.filter(e =>
    e.puesto === 'Supervisor/a' && e.estado === 'activo'
  )

  // Sin un "puesto" dedicado para Encargado (rol PROVISORIO, ver permissions.ts) —
  // se ofrece cualquier empleado activo, igual que en "empleados prohibidos".
  const empleadosActivos = empleadosOrdenados.filter(e => e.estado === 'activo')

  const prohibidosActuales: EmpleadoProhibido[] = isEdit && servicio
    ? (prohibidos.length === 0 && (servicio.empleados_prohibidos?.length ?? 0) > 0
        ? servicio.empleados_prohibidos
        : prohibidos)
    : prohibidos

  function addProhibido() {
    setProhibidos([...prohibidosActuales, { empleado_id: '', nombre: '', motivo: '' }])
  }

  function updateProhibido(index: number, field: keyof EmpleadoProhibido, value: string) {
    const base = [...prohibidosActuales]
    if (field === 'empleado_id') {
      const emp = empleados.find(e => e.id === value)
      base[index] = {
        ...base[index],
        empleado_id: value,
        nombre: emp ? `${emp.apellido}, ${emp.nombre}` : '',
      }
    } else {
      base[index] = { ...base[index], [field]: value }
    }
    setProhibidos(base)
  }

  function removeProhibido(index: number) {
    const base = [...prohibidosActuales]
    base.splice(index, 1)
    setProhibidos([...base])
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)

    const locId = fd.get('localizacion') as string
    const cliId = clienteId || (servicio?.cliente ?? '')
    const supId = fd.get('supervisor') as string
    const sup   = empleados.find(e => e.id === supId)
    const encId = fd.get('encargado') as string
    const enc   = empleados.find(e => e.id === encId)

    const body = {
      nombre:               fd.get('nombre') as string,
      cliente:              cliId,
      localizacion:         locId,
      nombre_cliente:       clientes.find(c => c.id === cliId)?.razon_social ?? '',
      nombre_localizacion:  localizaciones.find(l => l.id === locId)?.nombre ?? '',
      tipo:                 fd.get('tipo') as TipoServicio,
      estado:               fd.get('estado') as EstadoServicio,
      turnos_vendidos:      Number(fd.get('turnos_vendidos')) || 0,
      cantidad_personal:    Number(fd.get('cantidad_personal')) || 0,
      personal_manana:      Number(fd.get('personal_manana')) || 0,
      personal_tarde:       Number(fd.get('personal_tarde')) || 0,
      personal_noche:       Number(fd.get('personal_noche')) || 0,
      fecha_inicio:         (fd.get('fecha_inicio') as string) || undefined,
      fecha_fin:            (fd.get('fecha_fin') as string) || undefined,
      presente_fin_anio:    fd.get('presente_fin_anio') === 'on',
      supervisor:           supId || undefined,
      supervisor_nombre:    sup ? `${sup.apellido}, ${sup.nombre}` : '',
      encargado:            encId || undefined,
      encargado_nombre:     enc ? `${enc.apellido}, ${enc.nombre}` : '',
      intendente:           fd.get('intendente') as string,
      intendente_telefono:  fd.get('intendente_telefono') as string,
      intendente_email:     fd.get('intendente_email') as string,
      empleados_prohibidos: prohibidosActuales.filter(p => p.empleado_id),
      observaciones:        fd.get('observaciones') as string,
    }

    if (isEdit) {
      update.mutate(body, { onSuccess: () => navigate(`/servicios/${id}`) })
    } else {
      create.mutate(body, { onSuccess: s => navigate(`/servicios/${s.id}`) })
    }
  }

  if (isEdit && isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>

  return (
    <div className="min-h-full bg-canvas pb-6">
      <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-ui-border bg-surface px-4 py-3 lg:px-8">
        <Link to={isEdit ? `/servicios/${id}` : '/servicios'} className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">
          {isEdit ? 'Editar servicio' : 'Nuevo servicio'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl space-y-5 px-4 py-5 lg:px-8 lg:py-6">

        {/* Identificación */}
        <Section title="Identificación">
          <Field label="Nombre del servicio *">
            <input
              name="nombre"
              required
              defaultValue={servicio?.nombre}
              placeholder="Ej: Limpieza integral edificio"
              className={inputClass}
            />
          </Field>
        </Section>

        {/* Cliente y localización */}
        <Section title="Cliente y localización">
          <Field label="Cliente *">
            <select
              name="cliente"
              required
              value={clienteId}
              onChange={e => { setClienteId(e.target.value); setLocalizacionId('') }}
              className={inputClass}
            >
              <option value="">Seleccionar cliente…</option>
              {clientes.map(c => (
                <option key={c.id} value={c.id}>{c.razon_social}</option>
              ))}
            </select>
          </Field>
          <Field label="Localización *">
            <select
              name="localizacion"
              required
              value={localizacionId}
              onChange={e => setLocalizacionId(e.target.value)}
              className={inputClass}
              disabled={!clienteId && !servicio?.cliente}
            >
              <option value="">
                {!clienteId && !servicio?.cliente
                  ? 'Primero seleccioná un cliente'
                  : 'Seleccionar localización…'}
              </option>
              {localizaciones.map(l => (
                <option key={l.id} value={l.id}>{l.nombre}</option>
              ))}
            </select>
          </Field>
        </Section>

        {/* Tipo y estado */}
        <Section title="Tipo y estado">
          <Field label="Tipo *">
            <select name="tipo" defaultValue={servicio?.tipo ?? 'recurrente'} className={inputClass}>
              <option value="recurrente">Recurrente</option>
              <option value="una_vez">Una vez</option>
            </select>
          </Field>
          <Field label="Estado">
            <select name="estado" defaultValue={servicio?.estado ?? 'activo'} className={inputClass}>
              <option value="activo">Activo</option>
              <option value="suspendido">Suspendido</option>
              <option value="finalizado">Finalizado</option>
            </select>
          </Field>
        </Section>

        {/* Dotación */}
        <Section title="Dotación">
          <Field label="Turnos vendidos">
            <input name="turnos_vendidos" type="number" min="0"
              defaultValue={servicio?.turnos_vendidos ?? 0} className={inputClass} />
          </Field>
          <Field label="Total personal">
            <input name="cantidad_personal" type="number" min="0"
              defaultValue={servicio?.cantidad_personal ?? 0} className={inputClass} />
          </Field>
          <div className="px-4 py-3 grid grid-cols-3 gap-3">
            {[
              { name: 'personal_manana', label: 'Mañana', val: servicio?.personal_manana },
              { name: 'personal_tarde',  label: 'Tarde',  val: servicio?.personal_tarde },
              { name: 'personal_noche',  label: 'Noche',  val: servicio?.personal_noche },
            ].map(({ name, label, val }) => (
              <div key={name}>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
                <input name={name} type="number" min="0" defaultValue={val ?? 0} className={inputClass} />
              </div>
            ))}
          </div>
        </Section>

        {/* Vigencia */}
        <Section title="Vigencia">
          <Field label="Fecha de inicio">
            <input name="fecha_inicio" type="date"
              defaultValue={servicio?.fecha_inicio?.slice(0, 10)} className={inputClass} />
          </Field>
          <Field label="Fecha de fin">
            <input name="fecha_fin" type="date"
              defaultValue={servicio?.fecha_fin?.slice(0, 10)} className={inputClass} />
          </Field>
          <Field label="">
            <label className="flex items-center gap-3 cursor-pointer">
              <input name="presente_fin_anio" type="checkbox"
                defaultChecked={servicio?.presente_fin_anio ?? false}
                className="w-4 h-4 rounded accent-teal-600" />
              <span className="text-sm text-slate-700">Presente de fin de año</span>
            </label>
          </Field>
        </Section>

        {/* Equipo */}
        <Section title="Equipo">
          <Field label="Supervisor">
            <select name="supervisor" defaultValue={servicio?.supervisor ?? ''} className={inputClass}>
              <option value="">Sin supervisor asignado</option>
              {supervisores.length === 0 && (
                <option disabled value="">— Sin supervisores activos —</option>
              )}
              {supervisores.map(e => (
                <option key={e.id} value={e.id}>
                  {e.apellido}, {e.nombre}{e.legajo_num ? ` (L-${e.legajo_num})` : ''}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Encargado">
            <select name="encargado" defaultValue={servicio?.encargado ?? ''} className={inputClass}>
              <option value="">Sin encargado asignado</option>
              {empleadosActivos.map(e => (
                <option key={e.id} value={e.id}>
                  {e.apellido}, {e.nombre}{e.legajo_num ? ` (L-${e.legajo_num})` : ''}
                </option>
              ))}
            </select>
          </Field>
        </Section>

        {/* Contacto del sitio */}
        <Section title="Contacto del sitio">
          <Field label="Intendente del edificio">
            <input name="intendente" defaultValue={servicio?.intendente}
              placeholder="Nombre del contacto del cliente en el sitio" className={inputClass} />
          </Field>
          <Field label="Teléfono">
            <input name="intendente_telefono" type="tel" defaultValue={servicio?.intendente_telefono}
              placeholder="+54 11 1234-5678" className={inputClass} />
          </Field>
          <Field label="Email">
            <input name="intendente_email" type="email" defaultValue={servicio?.intendente_email}
              placeholder="encargado@edificio.com" className={inputClass} />
          </Field>
        </Section>

        {/* Empleados prohibidos */}
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-stone-50 border-b border-stone-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Ingreso prohibido
            </p>
            <button type="button" onClick={addProhibido}
              className="flex items-center gap-1 text-teal-600 text-xs font-semibold">
              <Plus size={15} /> Agregar
            </button>
          </div>
          {prohibidosActuales.length === 0 ? (
            <p className="text-center text-slate-400 text-xs py-4">Sin restricciones</p>
          ) : (
            <div className="divide-y divide-stone-100">
              {prohibidosActuales.map((p, i) => (
                <div key={i} className="px-4 py-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-500">Empleado {i + 1}</p>
                    <button type="button" onClick={() => removeProhibido(i)} className="text-red-400 p-0.5">
                      <X size={14} />
                    </button>
                  </div>
                  <select
                    value={p.empleado_id}
                    onChange={e => updateProhibido(i, 'empleado_id', e.target.value)}
                    className={inputSmClass}
                  >
                    <option value="">Seleccionar empleado…</option>
                    {empleadosOrdenados.map(e => (
                      <option key={e.id} value={e.id}>
                        {e.apellido}, {e.nombre}{e.legajo_num ? ` (L-${e.legajo_num})` : ''}
                      </option>
                    ))}
                  </select>
                  <input
                    value={p.motivo}
                    onChange={e => updateProhibido(i, 'motivo', e.target.value)}
                    placeholder="Motivo de la restricción"
                    className={inputSmClass}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Observaciones */}
        <Section title="Observaciones">
          <Field label="">
            <textarea name="observaciones" defaultValue={servicio?.observaciones}
              rows={3} placeholder="Notas adicionales del servicio…"
              className={`${inputClass} resize-none`} />
          </Field>
        </Section>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-600 font-medium">
            No se pudo guardar el servicio. Verificá los datos e intentá de nuevo.
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60 active:bg-teal-700 transition-colors"
        >
          {isPending && <Loader2 size={16} className="animate-spin" />}
          {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear servicio'}
        </button>

        {/* Eliminar — solo en edición */}
        {isEdit && (
          confirmDelete ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
              <p className="text-sm text-red-700 font-medium">
                ¿Eliminar este servicio? Esta acción no se puede deshacer.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => deleteServicio.mutate(id!, { onSuccess: () => navigate('/servicios') })}
                  disabled={deleteServicio.isPending}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60"
                >
                  {deleteServicio.isPending && <Loader2 size={14} className="animate-spin" />}
                  {deleteServicio.isPending ? 'Eliminando…' : 'Sí, eliminar'}
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)}
                  className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium">
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmDelete(true)}
              className="w-full py-2.5 text-sm font-medium text-red-500 hover:text-red-600 transition-colors">
              Eliminar servicio
            </button>
          )
        )}
      </form>
    </div>
  )
}

const inputClass   = 'w-full rounded-xl border border-ui-border bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:ring-2 focus:ring-brand'
const inputSmClass = 'w-full rounded-lg border border-ui-border bg-surface px-3 py-2 text-xs text-fg placeholder:text-fg-faint focus:outline-none focus:ring-1 focus:ring-brand'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
      {title && (
        <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
          {title}
        </p>
      )}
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
