import { useState, type FormEvent } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Pencil, Loader2 } from 'lucide-react'
import { useEmpleado, useUpdateEmpleado } from '../hooks/useEmpleados'
import { useDocumentos } from '../hooks/useLegajo'
import { getFotoUrl } from '../api'
import DocumentosList from '../components/DocumentosList'
import LicenciasTab from '../../licencias/components/LicenciasTab'
import UniformesTab from '../../deposito/uniformes/components/UniformesTab'
import { formatDate } from '../../../utils/format'

type Tab = 'info' | 'notas' | 'documentos' | 'licencias' | 'uniformes'

const estadoStyle: Record<string, string> = {
  activo:     'bg-emerald-50 text-emerald-700 border border-emerald-200',
  inactivo:   'bg-stone-100 text-slate-500 border border-stone-200',
  suspendido: 'bg-amber-50 text-amber-700 border border-amber-200',
}

const estadoCivilLabel: Record<string, string> = {
  soltero: 'Soltero/a', casado: 'Casado/a', divorciado: 'Divorciado/a',
  viudo: 'Viudo/a', conviviente: 'Conviviente',
}

const jornadaLabel: Record<string, string> = {
  completa: 'Completa', media_jornada: 'Media jornada', part_time: 'Part-time',
}

export default function LegajoPage() {
  const { id } = useParams<{ id: string }>()
  const [tab, setTab]                   = useState<Tab>('info')
  const [editingNotas, setEditingNotas] = useState(false)

  const { data: empleado, isLoading } = useEmpleado(id!)
  const { data: documentos }          = useDocumentos(id!)
  const saveLegajo                    = useUpdateEmpleado(id!)

  function handleSaveNotas(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    saveLegajo.mutate(fd, { onSuccess: () => setEditingNotas(false) })
  }

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  if (!empleado) return <p className="text-center text-red-500 py-16 text-sm">Empleado no encontrado</p>

  const fotoUrl  = getFotoUrl(empleado)
  const initials = `${empleado.nombre[0] ?? ''}${empleado.apellido[0] ?? ''}`.toUpperCase()

  return (
    <div>
      {/* Barra superior */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to="/personal" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800 truncate">
          {empleado.apellido}, {empleado.nombre}
        </span>
        <Link to={`/personal/${id}/editar`} className="text-teal-600 p-1 -mr-1">
          <Pencil size={18} />
        </Link>
      </div>

      {/* Header del perfil */}
      <div className="bg-white px-4 py-5 flex items-center gap-4 border-b border-stone-100">
        <div className="w-16 h-16 rounded-full bg-teal-50 text-teal-600 font-bold text-xl flex items-center justify-center shrink-0 overflow-hidden ring-1 ring-teal-100">
          {fotoUrl
            ? <img src={fotoUrl} alt="" className="w-full h-full object-cover" />
            : initials}
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-800 leading-tight">
            {empleado.nombre} {empleado.apellido}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">{empleado.puesto || '—'}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${estadoStyle[empleado.estado] ?? estadoStyle.inactivo}`}>
              {empleado.estado}
            </span>
            {empleado.legajo_num && (
              <span className="text-xs text-slate-400 font-medium">Legajo #{empleado.legajo_num}</span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b border-stone-200 overflow-x-auto">
        {([
          ['info',       'Información'],
          ['notas',      'Notas'],
          ['documentos', 'Documentos'],
          ['licencias',  'Licencias'],
          ['uniformes',  'Uniformes'],
        ] as [Tab, string][]).map(([t, label]) => (
          <button
            key={t}
            onClick={() => { setTab(t); setEditingNotas(false) }}
            className={`flex-none px-4 py-3 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === t ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Contenido */}
      <div className="px-4 py-4 space-y-4">

        {/* ── Información ── */}
        {tab === 'info' && (
          <div className="grid grid-cols-2 gap-3">
            <InfoSection title="Identificación" rows={[
              ['Legajo N°', empleado.legajo_num],
              ['DNI',       empleado.dni],
              ['CUIL',      empleado.cuil],
            ]} />
            <InfoSection title="Contacto" rows={[
              ['Teléfono', empleado.telefono],
              ['Email',    empleado.email],
            ]} />
            <InfoSection title="Datos personales" rows={[
              ['Nacimiento',   formatDate(empleado.fecha_nacimiento)],
              ['Nacionalidad', empleado.nacionalidad],
              ['Estado civil', estadoCivilLabel[empleado.estado_civil] ?? empleado.estado_civil],
              ['Domicilio',    empleado.domicilio],
            ]} />
            <InfoSection title="Situación laboral" rows={[
              ['Ingreso',     formatDate(empleado.fecha_ingreso)],
              ['Categoría',   empleado.categoria],
              ['Jornada',     jornadaLabel[empleado.jornada] ?? empleado.jornada],
              ['Obra social', empleado.obra_social],
            ]} />
            {empleado.fecha_baja && (
              <div className="col-span-2">
                <InfoSection title="Baja" rows={[
                  ['Fecha',  formatDate(empleado.fecha_baja)],
                  ['Motivo', empleado.motivo_baja],
                ]} />
              </div>
            )}
          </div>
        )}

        {/* ── Notas ── */}
        {tab === 'notas' && (
          editingNotas ? (
            <form onSubmit={handleSaveNotas} className="space-y-3">
              <LegajoTextarea name="observaciones" label="Observaciones" defaultValue={empleado.observaciones} />
              <LegajoTextarea name="antecedentes"  label="Antecedentes"  defaultValue={empleado.antecedentes} />
              <LegajoTextarea name="referencias"   label="Referencias"   defaultValue={empleado.referencias} />
              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saveLegajo.isPending}
                  className="flex-1 flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60"
                >
                  {saveLegajo.isPending && <Loader2 size={14} className="animate-spin" />}
                  {saveLegajo.isPending ? 'Guardando…' : 'Guardar notas'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingNotas(false)}
                  className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="flex justify-end">
                <button
                  onClick={() => setEditingNotas(true)}
                  className="flex items-center gap-1.5 text-teal-600 text-sm font-medium"
                >
                  <Pencil size={14} />
                  {empleado.observaciones || empleado.antecedentes || empleado.referencias
                    ? 'Editar notas'
                    : 'Agregar notas'}
                </button>
              </div>
              <LegajoField label="Observaciones" value={empleado.observaciones} />
              <LegajoField label="Antecedentes"  value={empleado.antecedentes} />
              <LegajoField label="Referencias"   value={empleado.referencias} />
            </>
          )
        )}

        {/* ── Documentos ── */}
        {tab === 'documentos' && (
          <DocumentosList empleadoId={id!} documentos={documentos ?? []} />
        )}

        {/* ── Licencias ── */}
        {tab === 'licencias' && (
          <LicenciasTab empleadoId={id!} />
        )}

        {/* ── Uniformes ── */}
        {tab === 'uniformes' && (
          <UniformesTab empleadoId={id!} />
        )}
      </div>
    </div>
  )
}

function InfoSection({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 px-0.5">{title}</p>
      <dl className="bg-white rounded-xl border border-stone-100 divide-y divide-stone-100 overflow-hidden">
        {rows.map(([label, value]) => (
          <div key={label} className="px-3 py-2.5">
            <dt className="text-xs text-slate-400 mb-0.5">{label}</dt>
            <dd className="text-sm text-slate-800 font-medium leading-snug break-words">{value || '—'}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function LegajoField({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl border border-stone-100 px-4 py-3">
      <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-sm text-slate-800 whitespace-pre-wrap">{value || '—'}</p>
    </div>
  )
}

function LegajoTextarea({ name, label, defaultValue }: {
  name: string; label: string; defaultValue?: string
}) {
  return (
    <div className="bg-white rounded-xl border border-stone-200 px-4 py-3">
      <label className="block text-xs text-slate-400 uppercase tracking-wide mb-2">{label}</label>
      <textarea
        name={name}
        defaultValue={defaultValue ?? ''}
        rows={4}
        className="w-full text-sm text-slate-800 resize-none outline-none placeholder:text-slate-300"
        placeholder={`Ingresá ${label.toLowerCase()}…`}
      />
    </div>
  )
}
