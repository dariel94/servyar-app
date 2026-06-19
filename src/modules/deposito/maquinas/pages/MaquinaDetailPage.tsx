import { useState }       from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pencil, Wrench, Plus, Trash2, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react'
import {
  useMaquina, useDeleteMaquina,
  useMantenimientosByMaquina, useCreateMantenimiento, useDeleteMantenimiento,
} from '../hooks/useMaquinas'
import { useAuth }            from '../../../../hooks/useAuth'
import { formatDateShort }    from '../../../../utils/format'
import type { EstadoMaquina, Mantenimiento } from '../types'

const estadoConfig: Record<EstadoMaquina, { label: string; style: string }> = {
  operativa:     { label: 'Operativa',    style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  en_reparacion: { label: 'En reparación',style: 'bg-amber-50 text-amber-700 border-amber-200' },
  baja:          { label: 'Baja',         style: 'bg-slate-100 text-slate-500 border-slate-200' },
}

const IC = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white'

export default function MaquinaDetailPage() {
  const { id }      = useParams<{ id: string }>()
  const navigate    = useNavigate()
  const { canManage } = useAuth()

  const { data: maquina,  isLoading }  = useMaquina(id!)
  const { data: mantenimientos = [] }  = useMantenimientosByMaquina(id!)
  const createMant   = useCreateMantenimiento(id!)
  const deleteMant   = useDeleteMantenimiento(id!)
  const deleteMaq    = useDeleteMaquina()

  const [showForm,    setShowForm]    = useState(false)
  const [confirmDel,  setConfirmDel]  = useState(false)
  const [expandedId,  setExpandedId]  = useState<string | null>(null)

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  if (!maquina)  return <p className="text-center text-red-500 py-16 text-sm">Máquina no encontrada</p>

  const est = estadoConfig[maquina.estado] ?? estadoConfig.operativa

  function handleSubmitMant(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    createMant.mutate({
      maquina:       id!,
      fecha:         fd.get('fecha') as string,
      descripcion:   fd.get('descripcion') as string,
      tecnico:       fd.get('tecnico') as string || undefined,
      costo:         Number(fd.get('costo')) || undefined,
      resultado:     fd.get('resultado') as string || undefined,
      observaciones: fd.get('observaciones') as string || undefined,
    }, {
      onSuccess: () => {
        setShowForm(false);
        (e.target as HTMLFormElement).reset()
      },
    })
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to="/deposito/maquinas" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800 truncate">{maquina.nombre}</span>
        {canManage && (
          <Link to={`/deposito/maquinas/${id}/editar`} className="text-slate-400 p-1 -mr-1">
            <Pencil size={18} />
          </Link>
        )}
      </div>

      <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 max-w-4xl">

        {/* Info card */}
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <div className="px-4 py-3 flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
              maquina.estado === 'operativa' ? 'bg-emerald-50' :
              maquina.estado === 'en_reparacion' ? 'bg-amber-50' : 'bg-slate-100'
            }`}>
              <Wrench size={22} className={
                maquina.estado === 'operativa' ? 'text-emerald-600' :
                maquina.estado === 'en_reparacion' ? 'text-amber-600' : 'text-slate-400'
              } />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-bold text-slate-800">{maquina.nombre}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {maquina.tipo}{maquina.numero_serie ? ` · #${maquina.numero_serie}` : ''}
              </p>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium shrink-0 ${est.style}`}>
              {est.label}
            </span>
          </div>

          <div className="divide-y divide-stone-100 border-t border-stone-100">
            {maquina.fecha_ultimo_mantenimiento && (
              <div className="px-4 py-2.5 flex justify-between">
                <span className="text-xs text-slate-400">Último mantenimiento</span>
                <span className="text-xs font-medium text-slate-700">
                  {formatDateShort(maquina.fecha_ultimo_mantenimiento)}
                </span>
              </div>
            )}
            {maquina.ultimo_servicio_nombre && (
              <div className="px-4 py-2.5 flex justify-between">
                <span className="text-xs text-slate-400">Último servicio asignado</span>
                <span className="text-xs font-medium text-slate-700">{maquina.ultimo_servicio_nombre}</span>
              </div>
            )}
            {maquina.observaciones && (
              <div className="px-4 py-2.5">
                <span className="text-xs text-slate-400 block mb-0.5">Observaciones</span>
                <span className="text-xs text-slate-700">{maquina.observaciones}</span>
              </div>
            )}
          </div>
        </div>

        {/* Historial de mantenimientos */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Historial de mantenimientos ({mantenimientos.length})
            </p>
            {canManage && (
              <button onClick={() => setShowForm(p => !p)}
                className="flex items-center gap-1 text-teal-600 text-xs font-semibold">
                {showForm ? <ChevronUp size={14} /> : <Plus size={14} />}
                {showForm ? 'Cancelar' : 'Registrar'}
              </button>
            )}
          </div>

          {/* Formulario nuevo mantenimiento */}
          {showForm && canManage && (
            <form onSubmit={handleSubmitMant}
              className="bg-white rounded-xl border border-teal-200 overflow-hidden mb-3">
              <p className="px-4 py-2.5 text-xs font-semibold text-teal-700 bg-teal-50 border-b border-teal-100 uppercase tracking-wide">
                Nuevo mantenimiento
              </p>
              <div className="px-4 py-3 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Fecha *</label>
                    <input name="fecha" type="date" required
                      defaultValue={new Date().toISOString().slice(0, 10)} className={IC} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Técnico</label>
                    <input name="tecnico" placeholder="Nombre o empresa" className={IC} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">Descripción *</label>
                  <input name="descripcion" required placeholder="Qué se hizo…" className={IC} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Resultado</label>
                    <select name="resultado" className={IC}>
                      <option value="">— Seleccionar —</option>
                      <option value="resuelto">Resuelto</option>
                      <option value="preventivo">Preventivo</option>
                      <option value="en_espera_repuesto">En espera repuesto</option>
                      <option value="derivado">Derivado a taller</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Costo ($)</label>
                    <input name="costo" type="number" min="0" step="0.01"
                      placeholder="0" className={IC} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">Observaciones</label>
                  <input name="observaciones" placeholder="Notas adicionales…" className={IC} />
                </div>

                <button type="submit" disabled={createMant.isPending}
                  className="w-full bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
                  {createMant.isPending ? 'Guardando…' : 'Registrar mantenimiento'}
                </button>
              </div>
            </form>
          )}

          {mantenimientos.length === 0 && !showForm && (
            <div className="flex flex-col items-center gap-2 py-10 text-center text-slate-300">
              <Wrench size={36} strokeWidth={1} />
              <p className="text-sm text-slate-400">Sin historial de mantenimientos</p>
            </div>
          )}

          <div className="space-y-2">
            {mantenimientos.map(m => (
              <MantenimientoRow
                key={m.id}
                mant={m}
                expanded={expandedId === m.id}
                onToggle={() => setExpandedId(p => p === m.id ? null : m.id)}
                onDelete={canManage ? () => deleteMant.mutate(m.id) : undefined}
              />
            ))}
          </div>
        </div>

        {/* Eliminar máquina */}
        {canManage && (
          confirmDel ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
              <p className="text-sm text-red-700 font-medium">¿Eliminar esta máquina y todo su historial?</p>
              <div className="flex gap-2">
                <button onClick={() => deleteMaq.mutate(id!, { onSuccess: () => navigate('/deposito/maquinas') })}
                  className="flex-1 bg-red-600 text-white rounded-xl py-2.5 text-sm font-semibold">
                  Sí, eliminar
                </button>
                <button onClick={() => setConfirmDel(false)}
                  className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium">
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => setConfirmDel(true)}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-red-500">
              <Trash2 size={14} /> Eliminar máquina
            </button>
          )
        )}
      </div>
    </div>
  )
}

// ── Fila de mantenimiento ─────────────────────────────────────────────────────

const resultadoLabel: Record<string, { label: string; style: string }> = {
  resuelto:           { label: 'Resuelto',           style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  preventivo:         { label: 'Preventivo',          style: 'bg-teal-50 text-teal-700 border-teal-200' },
  en_espera_repuesto: { label: 'Espera repuesto',     style: 'bg-amber-50 text-amber-700 border-amber-200' },
  derivado:           { label: 'Derivado a taller',   style: 'bg-slate-100 text-slate-500 border-slate-200' },
}

function MantenimientoRow({
  mant, expanded, onToggle, onDelete,
}: {
  mant: Mantenimiento
  expanded: boolean
  onToggle: () => void
  onDelete?: () => void
}) {
  const [confirmDel, setConfirmDel] = useState(false)
  const res = mant.resultado ? (resultadoLabel[mant.resultado] ?? { label: mant.resultado, style: 'bg-stone-100 text-slate-500 border-stone-200' }) : null

  return (
    <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
      <button className="w-full text-left px-4 py-3 flex items-start gap-3" onClick={onToggle}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-slate-500">
              {formatDateShort(mant.fecha)}
            </span>
            {res && (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${res.style}`}>
                {res.label}
              </span>
            )}
            {mant.resultado === 'en_espera_repuesto' && (
              <AlertTriangle size={12} className="text-amber-500" />
            )}
          </div>
          <p className="text-sm font-medium text-slate-800 mt-0.5 truncate">{mant.descripcion}</p>
          {mant.tecnico && !expanded && (
            <p className="text-xs text-slate-400 mt-0.5">{mant.tecnico}</p>
          )}
        </div>
        {expanded ? <ChevronUp size={14} className="text-slate-300 mt-0.5 shrink-0" /> : <ChevronDown size={14} className="text-slate-300 mt-0.5 shrink-0" />}
      </button>

      {expanded && (
        <div className="px-4 pb-3 border-t border-stone-100 space-y-2 pt-2">
          {mant.tecnico && (
            <p className="text-xs text-slate-500"><span className="font-medium">Técnico:</span> {mant.tecnico}</p>
          )}
          {mant.costo > 0 && (
            <p className="text-xs text-slate-500">
              <span className="font-medium">Costo:</span> ${mant.costo.toLocaleString('es-AR')}
            </p>
          )}
          {mant.observaciones && (
            <p className="text-xs text-slate-500"><span className="font-medium">Obs:</span> {mant.observaciones}</p>
          )}
          {onDelete && (
            confirmDel ? (
              <div className="flex gap-2 pt-1">
                <button onClick={() => { onDelete(); setConfirmDel(false) }}
                  className="text-xs text-white bg-red-600 px-3 py-1.5 rounded-lg font-semibold">
                  Eliminar
                </button>
                <button onClick={() => setConfirmDel(false)}
                  className="text-xs text-slate-500 px-2 py-1.5">
                  Cancelar
                </button>
              </div>
            ) : (
              <button onClick={() => setConfirmDel(true)}
                className="flex items-center gap-1.5 text-xs text-slate-400 active:text-red-500 pt-1">
                <Trash2 size={12} /> Eliminar registro
              </button>
            )
          )}
        </div>
      )}
    </div>
  )
}
