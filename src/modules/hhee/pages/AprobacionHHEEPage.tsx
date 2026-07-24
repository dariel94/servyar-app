import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Plus, ChevronUp, Check, X, Loader2, Clock } from 'lucide-react'
import { useHHEEPendientes, useCrearHHEEDesdePanel, useCambiarEstadoHHEE } from '../hooks/useHHEE'
import { useEmpleados } from '../../personal/hooks/useEmpleados'
import { useServicios } from '../../servicios/hooks/useServicios'
import { useAuth } from '../../../hooks/useAuth'
import BuscadorPersona from '../../../components/ui/BuscadorPersona'
import type { TipoHHEE, HHEE } from '../types'
import { formatDateShort } from '../../../utils/format'

const tipoConfig: Record<TipoHHEE, { label: string; short: string }> = {
  parte_a_50:  { label: 'Parte A 50%',  short: 'A 50%'  },
  parte_a_100: { label: 'Parte A 100%', short: 'A 100%' },
  parte_b:     { label: 'Parte B',      short: 'Part.B' },
}

function fechaHoy() {
  return new Date().toISOString().slice(0, 10)
}

export default function AprobacionHHEEPage() {
  const { user, can } = useAuth()
  const puedeCrear   = can('hhee', 'crear')
  const puedeAprobar = can('hhee', 'aprobar')

  const { data: pendientes = [], isLoading } = useHHEEPendientes()
  const { data: empleados  = [] }            = useEmpleados()
  const { data: servicios  = [] }            = useServicios()
  const crear    = useCrearHHEEDesdePanel()
  const decidir  = useCambiarEstadoHHEE()

  const [showForm, setShowForm] = useState(false)
  const [empleadoId, setEmpleadoId] = useState('')
  const [decidiendoId, setDecidiendoId] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!empleadoId || !user?.id) return
    const fd = new FormData(e.currentTarget)
    const data: Partial<HHEE> = {
      empleado:      empleadoId,
      fecha:         fd.get('fecha') as string,
      tipo:          fd.get('tipo')  as TipoHHEE,
      horas:         Number(fd.get('horas')) || 0,
      monto:         Number(fd.get('monto')) || 0,
      servicio:      (fd.get('servicio') as string) || undefined,
      observaciones: fd.get('observaciones') as string,
      estado:        'pendiente',
      creado_por:    user.id,
    }
    crear.mutate(data, {
      onSuccess: () => {
        setShowForm(false)
        setEmpleadoId('')
        ;(e.target as HTMLFormElement).reset()
      },
    })
  }

  function decidirEstado(id: string, estado: 'aprobada' | 'rechazada') {
    if (!user?.id) return
    setDecidiendoId(id)
    decidir.mutate(
      { id, estado, aprobadoPorId: user.id },
      { onSettled: () => setDecidiendoId(null) },
    )
  }

  return (
    <div>
      <div className="flex items-center gap-3 px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to="/" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">Aprobación de Horas Extra</span>
        {puedeCrear && !showForm && (
          <button onClick={() => setShowForm(true)} className="text-teal-600 p-1 -mr-1">
            <Plus size={22} />
          </button>
        )}
        {showForm && (
          <button onClick={() => setShowForm(false)} className="text-slate-500 p-1 -mr-1">
            <ChevronUp size={20} />
          </button>
        )}
      </div>

      {pendientes.length > 0 && (
        <div className="px-4 py-3 bg-amber-50 border-b border-amber-200">
          <p className="text-xs font-semibold text-amber-700">
            {pendientes.length} solicitud{pendientes.length !== 1 ? 'es' : ''} esperando aprobación
          </p>
        </div>
      )}

      {/* Formulario: cargar HHEE a futuro (ej. supervisor autorizando de antemano) */}
      {showForm && puedeCrear && (
        <form onSubmit={handleSubmit} className="mx-4 lg:mx-8 my-4 bg-white rounded-xl border border-stone-100 overflow-hidden max-w-2xl">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Nueva solicitud de HHEE
          </p>
          <div className="px-4 py-3 space-y-3">
            <FormField label="Empleado *">
              <BuscadorPersona
                personas={empleados.map(e => ({ id: e.id, nombre: `${e.apellido}, ${e.nombre}`, sub: e.puesto || undefined }))}
                value={empleadoId}
                onChange={setEmpleadoId}
                placeholder="Buscar empleado…"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Fecha *">
                <input name="fecha" type="date" required defaultValue={fechaHoy()} className={inputCls} />
              </FormField>
              <FormField label="Tipo *">
                <select name="tipo" required defaultValue="" className={inputCls}>
                  <option value="" disabled>Seleccionar…</option>
                  {(Object.entries(tipoConfig) as [TipoHHEE, { label: string }][]).map(([k, { label }]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Cantidad de horas *">
                <input name="horas" type="number" min="0.5" step="0.5" required placeholder="0" className={inputCls} />
              </FormField>
              <FormField label="Monto $ (opcional)">
                <input name="monto" type="number" min="0" step="0.01" placeholder="Calculado luego" className={inputCls} />
              </FormField>
            </div>

            <FormField label="Servicio (opcional)">
              <select name="servicio" defaultValue="" className={inputCls}>
                <option value="">Sin servicio</option>
                {servicios.map(s => (
                  <option key={s.id} value={s.id}>{s.nombre} – {s.nombre_cliente}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Observaciones">
              <input name="observaciones" type="text" placeholder="Motivo…" className={inputCls} />
            </FormField>

            {crear.error && (
              <p className="text-xs text-red-600 font-medium">No se pudo guardar. Verificá los datos.</p>
            )}

            <button type="submit" disabled={crear.isPending || !empleadoId}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 active:bg-teal-700 transition-colors">
              {crear.isPending && <Loader2 size={14} className="animate-spin" />}
              {crear.isPending ? 'Guardando…' : 'Registrar solicitud'}
            </button>
          </div>
        </form>
      )}

      {isLoading && <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>}

      {!isLoading && pendientes.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-slate-300">
          <Clock size={44} strokeWidth={1} />
          <p className="text-sm text-slate-400">Sin solicitudes pendientes</p>
        </div>
      )}

      {!isLoading && pendientes.length > 0 && (
        <div className="px-4 lg:px-8 py-4 space-y-3 max-w-2xl">
          {pendientes.map(reg => {
            const tipo = tipoConfig[reg.tipo] ?? { label: reg.tipo, short: reg.tipo }
            const emp  = reg.expand?.empleado
            const serv = reg.expand?.servicio
            const isDeciding = decidiendoId === reg.id

            return (
              <div key={reg.id} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
                <div className="px-4 py-3 flex items-start gap-3">
                  <div className="w-14 h-14 rounded-xl bg-slate-100 flex flex-col items-center justify-center shrink-0">
                    <span className="text-base font-bold text-slate-800 leading-none">{reg.horas}h</span>
                    <span className="text-[10px] text-slate-500 font-semibold leading-none mt-0.5">{tipo.short}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">
                      {emp ? `${emp.apellido}, ${emp.nombre}` : 'Empleado'}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {tipo.label} · {formatDateShort(reg.fecha)}
                      {serv && ` · ${serv.nombre}`}
                    </p>
                    {reg.observaciones && (
                      <p className="text-xs text-slate-400 italic mt-0.5">{reg.observaciones}</p>
                    )}
                  </div>
                </div>

                {puedeAprobar && (
                  <div className="border-t border-stone-100 flex">
                    <button
                      onClick={() => decidirEstado(reg.id, 'aprobada')}
                      disabled={isDeciding}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 active:bg-emerald-100 disabled:opacity-60 transition-colors"
                    >
                      {isDeciding && decidir.variables?.estado === 'aprobada'
                        ? <Loader2 size={14} className="animate-spin" />
                        : <Check size={14} />}
                      Aprobar
                    </button>
                    <div className="w-px bg-stone-100" />
                    <button
                      onClick={() => decidirEstado(reg.id, 'rechazada')}
                      disabled={isDeciding}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 active:bg-red-100 disabled:opacity-60 transition-colors"
                    >
                      {isDeciding && decidir.variables?.estado === 'rechazada'
                        ? <Loader2 size={14} className="animate-spin" />
                        : <X size={14} />}
                      Rechazar
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const inputCls = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white'
