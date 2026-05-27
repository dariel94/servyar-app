import { useQuery } from '@tanstack/react-query'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { pb } from '../../../lib/pocketbase'
import type { Asignacion } from '../../asignaciones/types'
import type { Asistencia } from '../../asistencia/types'
import {
  useCreateLiquidacion,
  useDeleteLiquidacion,
  useLiquidaciones,
  useUpdateLiquidacion,
} from '../hooks/useLiquidaciones'
import type {
  Concepto,
  EstadoLiquidacion,
  Liquidacion,
  NuevaLiquidacion,
} from '../types'
import {
  formatPeso, periodoLabel,
  totalDescuentos,
  totalHaberes,
  totalNeto,
} from '../types'

// ── Helpers ───────────────────────────────────────────────────────────────────

function hoyStr() { return new Date().toISOString().slice(0, 10) }

function primerDiaMes(year: number, month: number) {
  return `${year}-${String(month).padStart(2, '0')}-01`
}

function ultimoDiaMes(year: number, month: number) {
  const last = new Date(year, month, 0).toISOString().slice(0, 10)
  return last > hoyStr() ? hoyStr() : last
}

function mesLabel(year: number, month: number) {
  return new Date(year, month - 1, 1).toLocaleDateString('es-AR', {
    month: 'long', year: 'numeric',
  })
}

/** Suma horas trabajadas de un día (emparejando entradas con salidas) */
function calcHorasDia(fichadas: Asistencia[]): number {
  const entradas = fichadas
    .filter(f => f.tipo === 'entrada')
    .sort((a, b) => a.fecha_hora.localeCompare(b.fecha_hora))
  const salidas = fichadas
    .filter(f => f.tipo === 'salida')
    .sort((a, b) => a.fecha_hora.localeCompare(b.fecha_hora))

  let totalMs = 0
  const pairs = Math.min(entradas.length, salidas.length)
  for (let i = 0; i < pairs; i++) {
    const e = new Date(entradas[i].fecha_hora).getTime()
    const s = new Date(salidas[i].fecha_hora).getTime()
    if (s > e) totalMs += s - e
  }
  return Math.round((totalMs / 3_600_000) * 10) / 10  // horas con 1 decimal
}

// ── Estado del badge ──────────────────────────────────────────────────────────

const estadoStyles: Record<EstadoLiquidacion, string> = {
  borrador:   'bg-amber-50  text-amber-700  border-amber-200',
  confirmada: 'bg-teal-50   text-teal-700   border-teal-200',
  pagada:     'bg-emerald-50 text-emerald-700 border-emerald-200',
}
const estadoLabels: Record<EstadoLiquidacion, string> = {
  borrador: 'Borrador', confirmada: 'Confirmada', pagada: 'Pagada',
}

// ── Datos de presentismo para un período ─────────────────────────────────────

interface SnapshotAsistencia {
  dias_laborables:  number
  dias_presentes:   number
  horas_trabajadas: number
}

function usePresentismoSnapshot(
  empleadoId: string,
  year: number,
  month: number,
  enabled: boolean,
): { data: SnapshotAsistencia | null; isLoading: boolean } {
  const hoy    = hoyStr()
  const desde  = primerDiaMes(year, month)
  const hasta  = ultimoDiaMes(year, month)

  const { data: fichadas = [],    isLoading: lf } = useQuery({
    queryKey: ['fichadas-historial', empleadoId, desde, hasta, 'liq'],
    queryFn:  () =>
      pb.collection('asistencias').getFullList<Asistencia>({
        filter: `empleado = "${empleadoId}" && fecha_hora >= "${desde} 00:00:00" && fecha_hora <= "${hasta} 23:59:59"`,
        sort: 'fecha_hora', requestKey: null,
      }),
    enabled: enabled && !!empleadoId,
  })

  const { data: asignaciones = [], isLoading: la } = useQuery({
    queryKey: ['asignaciones', 'historicas', empleadoId, 'liq'],
    queryFn:  () =>
      pb.collection('asignaciones').getFullList<Asignacion>({
        filter: `empleado = '${empleadoId}'`, requestKey: null,
      }),
    enabled: enabled && !!empleadoId,
  })

  const data = useMemo((): SnapshotAsistencia | null => {
    if (lf || la) return null

    // Días del período hasta hoy
    const daysInMonth = new Date(year, month, 0).getDate()
    const dias: string[] = []
    for (let d = 1; d <= daysInMonth; d++) {
      const s = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      if (s <= hoy) dias.push(s)
    }

    let laborables = 0
    let presentes  = 0
    let horas      = 0

    for (const dia of dias) {
      const tieneAsig = asignaciones.some(a => {
        const desde = a.fecha_desde?.slice(0, 10) ?? ''
        const hasta = a.fecha_hasta?.slice(0, 10) ?? ''
        return desde && dia >= desde && (!hasta || dia <= hasta)
      })
      if (!tieneAsig) continue
      laborables++

      const fDelDia = fichadas.filter(f => f.fecha_hora.slice(0, 10) === dia)
      const tieneEntrada = fDelDia.some(f => f.tipo === 'entrada')
      if (tieneEntrada) {
        presentes++
        horas += calcHorasDia(fDelDia)
      }
    }

    return {
      dias_laborables:  laborables,
      dias_presentes:   presentes,
      horas_trabajadas: Math.round(horas * 10) / 10,
    }
  }, [fichadas, asignaciones, year, month, hoy, lf, la])

  return { data, isLoading: lf || la }
}

// ── Componente principal ──────────────────────────────────────────────────────

type Vista = 'lista' | 'nueva' | { liquidacion: Liquidacion }

export default function LiquidacionTab({ empleadoId }: { empleadoId: string }) {
  const [vista, setVista] = useState<Vista>('lista')

  const { data: liquidaciones = [], isLoading } = useLiquidaciones(empleadoId)
  const create = useCreateLiquidacion(empleadoId)
  const remove = useDeleteLiquidacion(empleadoId)

  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  // ── Lista ─────────────────────────────────────────────────────────────────

  if (vista === 'lista') {
    return (
      <div className="space-y-3">
        {/* Encabezado */}
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
            {liquidaciones.length} planilla{liquidaciones.length !== 1 ? 's' : ''}
          </p>
          <button
            onClick={() => setVista('nueva')}
            className="flex items-center gap-1.5 text-teal-600 text-sm font-medium"
          >
            <Plus size={16} /> Nueva planilla
          </button>
        </div>

        {isLoading && (
          <div className="flex justify-center py-10">
            <Loader2 size={22} className="animate-spin text-teal-500" />
          </div>
        )}

        {!isLoading && liquidaciones.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-12 text-slate-300">
            <FileText size={44} strokeWidth={1} />
            <p className="text-sm text-slate-400 text-center">Sin liquidaciones todavía</p>
            <button
              onClick={() => setVista('nueva')}
              className="text-sm text-teal-600 font-medium"
            >
              Generar la primera planilla
            </button>
          </div>
        )}

        {liquidaciones.map(liq => {
          const neto   = totalNeto(liq.conceptos ?? [])
          const isConf = confirmDelete === liq.id
          return (
            <div key={liq.id} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
              <button
                onClick={() => setVista({ liquidacion: liq })}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left active:bg-stone-50 transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
                  <FileText size={17} className="text-teal-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 capitalize">
                    {periodoLabel(liq.periodo)}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs px-1.5 py-0.5 rounded-full border font-medium ${estadoStyles[liq.estado]}`}>
                      {estadoLabels[liq.estado]}
                    </span>
                    <span className="text-xs text-slate-400">
                      {liq.dias_presentes}/{liq.dias_laborables} días
                    </span>
                    {neto > 0 && (
                      <span className="text-xs font-semibold text-slate-700">
                        {formatPeso(neto)}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight size={15} className="text-slate-300 shrink-0" />
              </button>

              {/* Confirmar eliminación */}
              {isConf && (
                <div className="border-t border-red-100 bg-red-50 px-4 py-3 flex items-center gap-3">
                  <p className="flex-1 text-xs text-red-700 font-medium">
                    ¿Eliminar esta planilla?
                  </p>
                  <button
                    onClick={() => remove.mutate(liq.id, { onSuccess: () => setConfirmDelete(null) })}
                    disabled={remove.isPending}
                    className="text-xs font-semibold text-white bg-red-600 px-3 py-1.5 rounded-lg disabled:opacity-60"
                  >
                    Sí, eliminar
                  </button>
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="text-xs font-medium text-slate-600 bg-white border border-stone-200 px-3 py-1.5 rounded-lg"
                  >
                    Cancelar
                  </button>
                </div>
              )}

              {/* Botón eliminar (solo borrador) */}
              {!isConf && liq.estado === 'borrador' && (
                <div className="border-t border-stone-100 px-4 py-2 flex justify-end">
                  <button
                    onClick={() => setConfirmDelete(liq.id)}
                    className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={12} /> Eliminar
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  // ── Nueva planilla ────────────────────────────────────────────────────────

  if (vista === 'nueva') {
    return (
      <NuevaPlanillaForm
        empleadoId={empleadoId}
        liquidacionesExistentes={liquidaciones}
        onCreate={async (data) => {
          await create.mutateAsync(data)
          setVista('lista')
        }}
        isPending={create.isPending}
        onCancel={() => setVista('lista')}
      />
    )
  }

  // ── Detalle / edición ─────────────────────────────────────────────────────

  return (
    <DetallePlanilla
      liquidacion={vista.liquidacion}
      empleadoId={empleadoId}
      onBack={() => setVista('lista')}
    />
  )
}

// ── Formulario: Nueva planilla ────────────────────────────────────────────────

function NuevaPlanillaForm({
  empleadoId,
  liquidacionesExistentes,
  onCreate,
  isPending,
  onCancel,
}: {
  empleadoId: string
  liquidacionesExistentes: Liquidacion[]
  onCreate: (data: NuevaLiquidacion) => Promise<void>
  isPending: boolean
  onCancel: () => void
}) {
  const ahora = new Date()
  const [year,  setYear]  = useState(ahora.getFullYear())
  const [month, setMonth] = useState(ahora.getMonth() + 1)

  const periodo = primerDiaMes(year, month)
  const yaExiste = liquidacionesExistentes.some(l => l.periodo.slice(0, 7) === periodo.slice(0, 7))

  const { data: snap, isLoading } = usePresentismoSnapshot(empleadoId, year, month, true)

  const hoy       = hoyStr()
  const esFuturo  = periodo > hoy

  function prevMes() {
    if (month === 1) { setMonth(12); setYear(y => y - 1) }
    else              setMonth(m => m - 1)
  }
  function nextMes() {
    const nextY = month === 12 ? year + 1 : year
    const nextM = month === 12 ? 1 : month + 1
    if (primerDiaMes(nextY, nextM) > hoy) return
    if (month === 12) { setMonth(1); setYear(y => y + 1) }
    else               setMonth(m => m + 1)
  }

  const isCurrentMonth = year === ahora.getFullYear() && month === ahora.getMonth() + 1

  async function handleCreate() {
    if (!snap) return
    await onCreate({
      empleado:         empleadoId,
      periodo,
      estado:           'borrador',
      dias_laborables:  snap.dias_laborables,
      dias_presentes:   snap.dias_presentes,
      horas_trabajadas: snap.horas_trabajadas,
      conceptos:        [],
    })
  }

  const presentismo = snap && snap.dias_laborables > 0
    ? Math.round((snap.dias_presentes / snap.dias_laborables) * 100)
    : null

  return (
    <div className="space-y-4">
      {/* Encabezado */}
      <div className="flex items-center gap-2">
        <button onClick={onCancel} className="p-1 text-slate-400 active:text-teal-600 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <p className="text-sm font-semibold text-slate-700">Nueva planilla</p>
      </div>

      {/* Selector de mes */}
      <div className="bg-white rounded-xl border border-stone-100 px-4 py-3">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Período</p>
        <div className="flex items-center justify-between">
          <button onClick={prevMes} className="p-1.5 rounded-lg text-slate-400 active:bg-stone-100">
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-semibold text-slate-700 capitalize">
            {mesLabel(year, month)}
          </span>
          <button
            onClick={nextMes}
            disabled={isCurrentMonth}
            className="p-1.5 rounded-lg text-slate-400 active:bg-stone-100 disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Advertencia si ya existe */}
      {yaExiste && (
        <div className="flex gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertCircle size={16} className="text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 font-medium">
            Ya existe una planilla para este período. Si creás otra, tendrás duplicados.
          </p>
        </div>
      )}

      {/* Preview de presentismo */}
      {esFuturo ? (
        <div className="bg-stone-50 rounded-xl border border-stone-100 px-4 py-5 text-center">
          <p className="text-sm text-slate-400">Período futuro — sin datos de asistencia aún</p>
        </div>
      ) : isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 size={20} className="animate-spin text-teal-500" />
        </div>
      ) : snap ? (
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Resumen de asistencia
          </p>
          <div className="grid grid-cols-3 divide-x divide-stone-100">
            <StatCell label="Laborables" value={String(snap.dias_laborables)} />
            <StatCell label="Presentes"  value={String(snap.dias_presentes)} />
            <StatCell label="Horas"      value={`${snap.horas_trabajadas}h`} />
          </div>
          <div className="px-4 py-3 border-t border-stone-100">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-slate-500">Presentismo</span>
              <span className={`text-xs font-semibold ${
                presentismo === null    ? 'text-slate-400' :
                presentismo >= 90      ? 'text-emerald-600' :
                presentismo >= 75      ? 'text-amber-600'   : 'text-red-600'
              }`}>
                {presentismo !== null ? `${presentismo}%` : '—'}
              </span>
            </div>
            <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  presentismo === null  ? 'bg-slate-300' :
                  presentismo >= 90    ? 'bg-emerald-500' :
                  presentismo >= 75    ? 'bg-amber-500'   : 'bg-red-500'
                }`}
                style={{ width: `${presentismo ?? 0}%` }}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-stone-50 rounded-xl border border-stone-100 px-4 py-5 text-center">
          <p className="text-sm text-slate-400">Sin datos de asistencia en este período</p>
        </div>
      )}

      {/* Botón crear */}
      <button
        onClick={handleCreate}
        disabled={isPending || isLoading || esFuturo || !snap}
        className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-50 active:bg-teal-700 transition-colors"
      >
        {isPending
          ? <><Loader2 size={16} className="animate-spin" /> Generando…</>
          : <><FileText size={16} /> Generar planilla</>}
      </button>
      <button
        onClick={onCancel}
        className="w-full bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium"
      >
        Cancelar
      </button>
    </div>
  )
}

// ── Detalle / Edición de planilla ─────────────────────────────────────────────

function DetallePlanilla({
  liquidacion: initial,
  empleadoId,
  onBack,
}: {
  liquidacion: Liquidacion
  empleadoId:  string
  onBack:      () => void
}) {
  const update = useUpdateLiquidacion(empleadoId)

  // Estado local editable
  const [conceptos,    setConceptos]    = useState<Concepto[]>(initial.conceptos ?? [])
  const [observaciones,setObservaciones]= useState(initial.observaciones ?? '')
  const [estado,       setEstado]       = useState<EstadoLiquidacion>(initial.estado)

  // Nuevo concepto (form inline)
  const [addingConcepto,  setAddingConcepto]  = useState(false)
  const [newNombre,       setNewNombre]       = useState('')
  const [newTipo,         setNewTipo]         = useState<'haber' | 'descuento'>('haber')
  const [newMonto,        setNewMonto]        = useState('')

  const [dirty, setDirty] = useState(false)

  function addConcepto() {
    const monto = parseFloat(newMonto)
    if (!newNombre.trim() || isNaN(monto) || monto <= 0) return
    setConceptos(c => [...c, { nombre: newNombre.trim(), tipo: newTipo, monto }])
    setNewNombre(''); setNewMonto(''); setAddingConcepto(false)
    setDirty(true)
  }

  function removeConcepto(i: number) {
    setConceptos(c => c.filter((_, idx) => idx !== i))
    setDirty(true)
  }

  const handleSave = useCallback(async (newEstado?: EstadoLiquidacion) => {
    const estadoFinal = newEstado ?? estado
    await update.mutateAsync({
      id:   initial.id,
      data: { conceptos, observaciones, estado: estadoFinal },
    })
    setEstado(estadoFinal)
    setDirty(false)
  }, [conceptos, observaciones, estado, initial.id, update])

  const haberes    = totalHaberes(conceptos)
  const descuentos = totalDescuentos(conceptos)
  const neto       = totalNeto(conceptos)

  const presentismo = initial.dias_laborables > 0
    ? Math.round((initial.dias_presentes / initial.dias_laborables) * 100)
    : null

  const puedeEditar = estado === 'borrador'

  return (
    <div className="space-y-4">
      {/* Encabezado */}
      <div className="flex items-center gap-2">
        <button onClick={onBack} className="p-1 text-slate-400 active:text-teal-600 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-700 capitalize truncate">
            {periodoLabel(initial.periodo)}
          </p>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium shrink-0 ${estadoStyles[estado]}`}>
          {estadoLabels[estado]}
        </span>
      </div>

      {/* Asistencia (snapshot) */}
      <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
        <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
          Asistencia del período
        </p>
        <div className="grid grid-cols-3 divide-x divide-stone-100">
          <StatCell label="Laborables" value={String(initial.dias_laborables)} />
          <StatCell label="Presentes"  value={String(initial.dias_presentes)} />
          <StatCell label="Horas"      value={`${initial.horas_trabajadas}h`} />
        </div>
        <div className="px-4 py-3 border-t border-stone-100">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-slate-500">Presentismo</span>
            <span className={`text-xs font-semibold ${
              presentismo === null   ? 'text-slate-400' :
              presentismo >= 90     ? 'text-emerald-600' :
              presentismo >= 75     ? 'text-amber-600' : 'text-red-600'
            }`}>
              {presentismo !== null ? `${presentismo}%` : '—'}
            </span>
          </div>
          <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                presentismo === null  ? 'bg-slate-300' :
                presentismo >= 90    ? 'bg-emerald-500' :
                presentismo >= 75    ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${presentismo ?? 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Conceptos */}
      <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
        <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-100 flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
            Haberes y descuentos
          </p>
          {puedeEditar && !addingConcepto && (
            <button
              onClick={() => setAddingConcepto(true)}
              className="flex items-center gap-1 text-teal-600 text-xs font-medium"
            >
              <Plus size={15} /> Agregar
            </button>
          )}
        </div>

        {/* Lista de conceptos */}
        {conceptos.length === 0 && !addingConcepto && (
          <p className="text-xs text-slate-400 text-center py-6">
            Sin conceptos. {puedeEditar ? 'Agregá haberes y descuentos.' : ''}
          </p>
        )}

        {conceptos.map((c, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-stone-100 last:border-0">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-0.5 ${
              c.tipo === 'haber' ? 'bg-emerald-400' : 'bg-red-400'
            }`} />
            <span className="flex-1 text-sm text-slate-700">{c.nombre}</span>
            <span className={`text-sm font-semibold shrink-0 ${
              c.tipo === 'haber' ? 'text-emerald-700' : 'text-red-600'
            }`}>
              {c.tipo === 'descuento' ? '−' : '+'}{formatPeso(c.monto)}
            </span>
            {puedeEditar && (
              <button
                onClick={() => removeConcepto(i)}
                className="p-1 text-slate-300 hover:text-red-500 transition-colors shrink-0"
              >
                <X size={14} />
              </button>
            )}
          </div>
        ))}

        {/* Form inline agregar concepto */}
        {addingConcepto && (
          <div className="border-t border-stone-100 px-4 py-3 bg-stone-50 space-y-2">
            <div className="flex gap-2">
              <button
                onClick={() => setNewTipo('haber')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  newTipo === 'haber'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-600 border-stone-200'
                }`}
              >
                Haber
              </button>
              <button
                onClick={() => setNewTipo('descuento')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  newTipo === 'descuento'
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white text-slate-600 border-stone-200'
                }`}
              >
                Descuento
              </button>
            </div>
            <input
              type="text"
              placeholder="Concepto (ej: Sueldo básico)"
              value={newNombre}
              onChange={e => setNewNombre(e.target.value)}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 placeholder:text-slate-300"
            />
            <input
              type="number"
              placeholder="Monto $"
              value={newMonto}
              onChange={e => setNewMonto(e.target.value)}
              min={0}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 placeholder:text-slate-300"
            />
            <div className="flex gap-2 pt-0.5">
              <button
                onClick={addConcepto}
                disabled={!newNombre.trim() || !newMonto}
                className="flex-1 flex items-center justify-center gap-1 bg-teal-600 text-white rounded-lg py-2 text-xs font-semibold disabled:opacity-50"
              >
                <Check size={14} /> Confirmar
              </button>
              <button
                onClick={() => { setAddingConcepto(false); setNewNombre(''); setNewMonto('') }}
                className="flex-1 bg-white border border-stone-200 text-slate-600 rounded-lg py-2 text-xs font-medium"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Totales */}
      {conceptos.length > 0 && (
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <div className="divide-y divide-stone-100">
            {haberes > 0 && (
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-xs text-slate-500">Total haberes</span>
                <span className="text-sm font-medium text-emerald-700">
                  {formatPeso(haberes)}
                </span>
              </div>
            )}
            {descuentos > 0 && (
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-xs text-slate-500">Total descuentos</span>
                <span className="text-sm font-medium text-red-600">
                  −{formatPeso(descuentos)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm font-bold text-slate-800">Total neto</span>
              <span className="text-lg font-bold text-slate-900">{formatPeso(neto)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Observaciones */}
      {(puedeEditar || observaciones) && (
        <div className="bg-white rounded-xl border border-stone-100 px-4 py-3">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">
            Observaciones
          </p>
          {puedeEditar ? (
            <textarea
              value={observaciones}
              onChange={e => { setObservaciones(e.target.value); setDirty(true) }}
              rows={2}
              placeholder="Notas internas sobre esta liquidación…"
              className="w-full text-sm text-slate-800 resize-none outline-none placeholder:text-slate-300"
            />
          ) : (
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{observaciones || '—'}</p>
          )}
        </div>
      )}

      {/* Acciones */}
      <div className="space-y-2 pb-4">
        {/* Guardar cambios */}
        {puedeEditar && dirty && (
          <button
            onClick={() => handleSave()}
            disabled={update.isPending}
            className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60 active:bg-teal-700 transition-colors"
          >
            {update.isPending
              ? <><Loader2 size={15} className="animate-spin" /> Guardando…</>
              : <><Check size={16} /> Guardar cambios</>}
          </button>
        )}

        {/* Flujo de estados */}
        {puedeEditar && !dirty && (
          <button
            onClick={() => handleSave('confirmada')}
            disabled={update.isPending}
            className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60 active:bg-teal-700 transition-colors"
          >
            {update.isPending
              ? <><Loader2 size={15} className="animate-spin" /> Actualizando…</>
              : <><Check size={16} /> Confirmar planilla</>}
          </button>
        )}

        {estado === 'confirmada' && (
          <button
            onClick={() => handleSave('pagada')}
            disabled={update.isPending}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60 active:bg-emerald-700 transition-colors"
          >
            {update.isPending
              ? <><Loader2 size={15} className="animate-spin" /> Actualizando…</>
              : <><Check size={16} /> Marcar como pagada</>}
          </button>
        )}

        {estado === 'confirmada' && (
          <button
            onClick={() => handleSave('borrador')}
            disabled={update.isPending}
            className="w-full flex items-center justify-center gap-2 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium disabled:opacity-60 transition-colors"
          >
            <Pencil size={14} /> Volver a borrador
          </button>
        )}
      </div>
    </div>
  )
}

// ── Celda de estadística ──────────────────────────────────────────────────────

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center py-3 px-2">
      <span className="text-xl font-bold text-slate-800">{value}</span>
      <span className="text-[10px] text-slate-400 mt-0.5">{label}</span>
    </div>
  )
}
