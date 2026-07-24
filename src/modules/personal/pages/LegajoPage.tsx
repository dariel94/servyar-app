import { useState, type FormEvent } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Pencil, Loader2, UserCheck, UserX, UserPlus, AlertTriangle, Clock } from 'lucide-react'
import { useEmpleado, useUpdateEmpleado, useLinkUsuario, useEmpleados } from '../hooks/useEmpleados'
import { useDocumentos } from '../hooks/useLegajo'
import { getFotoUrl } from '../api'
import DocumentosList from '../components/DocumentosList'
import LicenciasTab           from '../../licencias/components/LicenciasTab'
import UniformesTab           from '../../uniformes/components/UniformesTab'
import AsistenciaEmpleadoTab  from '../../asistencia/components/AsistenciaEmpleadoTab'
import LiquidacionTab         from '../../liquidaciones/components/LiquidacionTab'
import NovedadesTab           from '../../novedades/components/NovedadesTab'
import HHEETab                from '../../hhee/components/HHEETab'
import EvaluacionesTab        from '../../evaluaciones/components/EvaluacionesTab'
import CapacitacionesLegajoTab from '../../capacitaciones/components/CapacitacionesLegajoTab'
import { formatDate } from '../../../utils/format'
import { useUsuarios } from '../../usuarios/hooks/useUsuarios'
import { useAuth } from '../../../hooks/useAuth'
import { ROL_LABELS, type Usuario } from '../../usuarios/types'
import type { Empleado } from '../types'
import StatusPill, { type StatusVariant } from '../../../components/ui/StatusPill'

type Tab = 'info' | 'notas' | 'documentos' | 'licencias' | 'liquidacion' | 'uniformes' | 'asistencia' | 'novedades' | 'hhee' | 'desempeno' | 'capacitaciones'

const estadoVariant: Record<string, StatusVariant> = {
  activo: 'ok',
  inactivo: 'off',
  suspendido: 'warn',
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
  const [linkingUsuario, setLinkingUsuario] = useState(false)
  const [selectedUsuario, setSelectedUsuario] = useState('')

  const { rol } = useAuth()
  const { data: empleado, isLoading } = useEmpleado(id!)
  const { data: documentos }          = useDocumentos(id!)
  const saveLegajo                    = useUpdateEmpleado(id!)
  const linkUsuario                   = useLinkUsuario(id!)
  const { data: usuarios }            = useUsuarios()
  const { data: todosEmpleados = [] } = useEmpleados()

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
    <div className="min-h-full bg-canvas pb-6">
      {/* Barra superior */}
      <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-ui-border bg-surface px-4 py-3 lg:px-8">
        <Link to="/personal" className="-ml-1 rounded-lg p-1 text-brand hover:bg-surface-hover">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 truncate font-semibold text-fg">
          {empleado.apellido}, {empleado.nombre}
        </span>
        <Link to={`/personal/${id}/editar`} className="-mr-1 rounded-lg p-1 text-brand hover:bg-surface-hover">
          <Pencil size={18} />
        </Link>
      </div>

      {/* Header del perfil */}
      <div className="mx-4 mt-4 flex flex-col gap-4 rounded-2xl border border-ui-border bg-surface p-5 shadow-sm lg:mx-8 lg:flex-row lg:items-start lg:justify-between">
        {/* Identidad */}
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-bg text-xl font-bold text-brand ring-1 ring-accent-bd">
            {fotoUrl
              ? <img src={fotoUrl} alt={`${empleado.nombre} ${empleado.apellido}`} className="w-full h-full object-cover" />
              : initials}
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight text-fg">
              {empleado.nombre} {empleado.apellido}
            </h1>
            <p className="mt-0.5 text-sm text-fg-body">{empleado.puesto || '—'}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <StatusPill variant={estadoVariant[empleado.estado] ?? 'off'}>
                {empleado.estado}
              </StatusPill>
              {empleado.legajo_num && (
                <span className="text-xs font-medium text-fg-muted">Legajo #{empleado.legajo_num}</span>
              )}
            </div>
          </div>
        </div>

        {/* Cuenta de acceso — solo desktop, solo admin */}
        {rol === 'admin' && (
          <div className="hidden lg:block w-72 shrink-0">
            <CuentaSection
              empleadoId={id!}
              usuarioId={empleado.usuario}
              usuarios={(usuarios ?? []).filter(u =>
                u.id === empleado.usuario ||
                !todosEmpleados.some(e => e.id !== id && e.usuario === u.id)
              )}
              linkingUsuario={linkingUsuario}
              setLinkingUsuario={setLinkingUsuario}
              selectedUsuario={selectedUsuario}
              setSelectedUsuario={setSelectedUsuario}
              onLink={(uid) => {
                linkUsuario.mutate(uid, { onSuccess: () => { setLinkingUsuario(false); setSelectedUsuario('') } })
              }}
              isPending={linkUsuario.isPending}
            />
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="relative mx-4 mt-4 lg:mx-8">
      <div className="flex overflow-x-auto rounded-xl border border-ui-border bg-surface p-1 scrollbar-hide">
        {([
          ['asistencia',      'Asistencia'],
          ['capacitaciones',  'Capacitaciones'],
          ['desempeno',       'Desempeño'],
          ['documentos',  'Documentos'],
          ['hhee',        'HHEE'],
          ['info',        'Información'],
          ['licencias',   'Licencias'],
          ['liquidacion', 'Liquidación'],
          ['notas',       'Notas'],
          ['novedades',   'Novedades'],
          ['uniformes',   'Uniformes'],
        ] as [Tab, string][]).map(([t, label]) => (
          <button
            key={t}
            onClick={() => { setTab(t); setEditingNotas(false) }}
            className={`flex-none whitespace-nowrap rounded-lg px-4 py-2.5 text-xs font-medium transition-colors ${
              tab === t ? 'bg-accent-bg text-brand' : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute right-px top-px h-[calc(100%-2px)] w-10 rounded-r-xl bg-gradient-to-l from-surface to-transparent" />
      </div>

      {/* Contenido */}
      <div className="space-y-5 px-4 py-5 lg:px-8 lg:py-6">

        {/* ── Información ── */}
        {tab === 'info' && (
          <div className="space-y-3">
          <AlertasLegajo empleado={empleado} />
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
              ['Ingreso',           formatDate(empleado.fecha_ingreso)],
              ['Categoría',         empleado.categoria],
              ['Jornada',           jornadaLabel[empleado.jornada] ?? empleado.jornada],
              ['Obra social',       empleado.obra_social],
              ['Venc. preocupacional', formatDate(empleado.fecha_vencimiento_preocupacional)],
            ]} />
            {empleado.fecha_baja && (
              <div className="col-span-2">
                <InfoSection title="Baja" rows={[
                  ['Fecha',  formatDate(empleado.fecha_baja)],
                  ['Motivo', empleado.motivo_baja],
                ]} />
              </div>
            )}

            {/* Cuenta de acceso — mobile: dentro del tab, desktop: en el header */}
            {rol === 'admin' && (
              <div className="col-span-2 lg:hidden">
                <CuentaSection
                  empleadoId={id!}
                  usuarioId={empleado.usuario}
                  usuarios={(usuarios ?? []).filter(u =>
                    u.id === empleado.usuario ||
                    !todosEmpleados.some(e => e.id !== id && e.usuario === u.id)
                  )}
                  linkingUsuario={linkingUsuario}
                  setLinkingUsuario={setLinkingUsuario}
                  selectedUsuario={selectedUsuario}
                  setSelectedUsuario={setSelectedUsuario}
                  onLink={(uid) => {
                    linkUsuario.mutate(uid, { onSuccess: () => { setLinkingUsuario(false); setSelectedUsuario('') } })
                  }}
                  isPending={linkUsuario.isPending}
                />
              </div>
            )}
          </div>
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

        {/* ── Asistencia ── */}
        {tab === 'asistencia' && (
          <AsistenciaEmpleadoTab empleadoId={id!} />
        )}

        {/* ── Capacitaciones ── */}
        {tab === 'capacitaciones' && (
          <CapacitacionesLegajoTab empleadoId={id!} />
        )}

        {/* ── Novedades ── */}
        {tab === 'novedades' && (
          <NovedadesTab empleadoId={id!} />
        )}

        {/* ── HHEE ── */}
        {tab === 'hhee' && (
          <HHEETab empleadoId={id!} />
        )}

        {/* ── Desempeño ── */}
        {tab === 'desempeno' && (
          <EvaluacionesTab empleadoId={id!} />
        )}

        {/* ── Liquidación ── */}
        {tab === 'liquidacion' && (
          <LiquidacionTab empleadoId={id!} />
        )}
      </div>
    </div>
  )
}

function InfoSection({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-xs">
      <p className="border-b border-ui-divider bg-surface-2 px-4 py-3 text-[12px] font-semibold text-fg">{title}</p>
      <dl className="divide-y divide-ui-divider">
        {rows.map(([label, value]) => (
          <div key={label} className="px-4 py-3">
            <dt className="mb-0.5 text-xs text-fg-muted">{label}</dt>
            <dd className="break-words text-sm font-medium leading-snug text-fg">{value || '—'}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function LegajoField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-ui-border bg-surface px-4 py-3.5 shadow-xs">
      <p className="mb-1 text-xs font-medium text-fg-muted">{label}</p>
      <p className="whitespace-pre-wrap text-sm text-fg-body">{value || '—'}</p>
    </div>
  )
}

function LegajoTextarea({ name, label, defaultValue }: {
  name: string; label: string; defaultValue?: string
}) {
  return (
    <div className="rounded-2xl border border-ui-border bg-surface px-4 py-3.5 shadow-xs">
      <label className="mb-2 block text-xs font-medium text-fg-muted">{label}</label>
      <textarea
        name={name}
        defaultValue={defaultValue ?? ''}
        rows={4}
        className="w-full resize-none bg-transparent text-sm text-fg outline-none placeholder:text-fg-faint"
        placeholder={`Ingresá ${label.toLowerCase()}…`}
      />
    </div>
  )
}

// ── Alertas de vencimiento en el legajo ──────────────────────────────────────

function diasHasta(fechaStr: string): number {
  const hoy   = new Date(); hoy.setHours(0, 0, 0, 0)
  const fecha = new Date(fechaStr); fecha.setHours(0, 0, 0, 0)
  return Math.ceil((fecha.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24))
}

function AlertasLegajo({ empleado }: { empleado: Empleado }) {
  const alertas: { key: string; icon: React.ReactNode; text: string; critico: boolean }[] = []

  // ── Período de prueba (3 meses = 90 días desde ingreso) ──
  if (empleado.fecha_ingreso && empleado.estado === 'activo') {
    const ingreso    = new Date(empleado.fecha_ingreso); ingreso.setHours(0, 0, 0, 0)
    const finPeriodo = new Date(ingreso); finPeriodo.setDate(finPeriodo.getDate() + 90)
    const diasRestantes = Math.ceil((finPeriodo.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    if (diasRestantes > 0 && diasRestantes <= 30) {
      alertas.push({
        key:     'periodo_prueba',
        icon:    <Clock size={15} />,
        text:    `Período de prueba vence en ${diasRestantes} día${diasRestantes !== 1 ? 's' : ''}`,
        critico: diasRestantes <= 7,
      })
    }
  }

  // ── Preocupacional ──
  if (empleado.fecha_vencimiento_preocupacional) {
    const dias = diasHasta(empleado.fecha_vencimiento_preocupacional)
    if (dias <= 30) {
      alertas.push({
        key:     'preocupacional',
        icon:    <AlertTriangle size={15} />,
        text:    dias < 0
          ? `Preocupacional vencido hace ${Math.abs(dias)} día${Math.abs(dias) !== 1 ? 's' : ''}`
          : dias === 0
            ? 'Preocupacional vence hoy'
            : `Preocupacional vence en ${dias} día${dias !== 1 ? 's' : ''}`,
        critico: dias <= 0,
      })
    }
  }

  if (alertas.length === 0) return null

  return (
    <div className="space-y-2">
      {alertas.map(a => (
        <div key={a.key} className={`col-span-2 flex items-start gap-3 px-4 py-3 rounded-xl border text-sm font-medium ${
          a.critico
            ? 'bg-red-50 border-red-200 text-red-700'
            : 'bg-amber-50 border-amber-200 text-amber-700'
        }`}>
          <span className="shrink-0 mt-0.5">{a.icon}</span>
          <span>{a.text}</span>
        </div>
      ))}
    </div>
  )
}

function CuentaSection({
  usuarioId,
  usuarios,
  linkingUsuario,
  setLinkingUsuario,
  selectedUsuario,
  setSelectedUsuario,
  onLink,
  isPending,
}: {
  empleadoId: string
  usuarioId?: string
  usuarios: Usuario[]
  linkingUsuario: boolean
  setLinkingUsuario: (v: boolean) => void
  selectedUsuario: string
  setSelectedUsuario: (v: string) => void
  onLink: (uid: string | null) => void
  isPending: boolean
}) {
  const vinculado = usuarios.find(u => u.id === usuarioId)

  return (
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 px-0.5">
        Cuenta de acceso
      </p>
      <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
        {vinculado ? (
          <div className="px-4 py-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
              <UserCheck size={18} className="text-teal-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{vinculado.name}</p>
              <p className="text-xs text-slate-400 truncate">{vinculado.email}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {ROL_LABELS[vinculado.rol] ?? vinculado.rol}
              </p>
            </div>
            <button
              onClick={() => onLink(null)}
              disabled={isPending}
              className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium disabled:opacity-50 shrink-0"
            >
              {isPending ? <Loader2 size={13} className="animate-spin" /> : <UserX size={13} />}
              Desvincular
            </button>
          </div>
        ) : linkingUsuario ? (
          <div className="px-4 py-3 space-y-2">
            <select
              value={selectedUsuario}
              onChange={e => setSelectedUsuario(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">Seleccionar usuario…</option>
              {usuarios.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                onClick={() => selectedUsuario && onLink(selectedUsuario)}
                disabled={!selectedUsuario || isPending}
                className="flex-1 flex items-center justify-center gap-1.5 bg-teal-600 text-white rounded-xl py-2 text-sm font-semibold disabled:opacity-50"
              >
                {isPending && <Loader2 size={13} className="animate-spin" />}
                Vincular
              </button>
              <button
                onClick={() => { setLinkingUsuario(false); setSelectedUsuario('') }}
                className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2 text-sm font-medium"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setLinkingUsuario(true)}
            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-stone-50 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
              <UserPlus size={18} className="text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Sin cuenta vinculada</p>
              <p className="text-xs text-teal-600">Tocar para vincular</p>
            </div>
          </button>
        )}
      </div>
    </div>
  )
}
