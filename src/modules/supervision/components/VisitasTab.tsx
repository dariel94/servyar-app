import { useState, useEffect, useRef } from 'react'
import { MapPin, Plus, Camera, X, ChevronRight, Trash2, Clock, CheckCircle2 } from 'lucide-react'
import { useVisitas, useVisitasByServicio, useCreateVisita, useDeleteVisita } from '../hooks/useSupervision'
import { useServicios }  from '../../servicios/hooks/useServicios'
import { useReclamos }   from '../../reclamos/hooks/useReclamos'
import { useAuth }       from '../../../hooks/useAuth'
import type { Visita }   from '../types'

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatVisitaDate(s: string) {
  const d = new Date(s.replace(' ', 'T'))
  return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' })
    + ' ' + d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
}

function mapsUrl(lat: number, lng: number) {
  return `https://maps.google.com/?q=${lat},${lng}`
}

// ── Vista lista ───────────────────────────────────────────────────────────────
// Unificado con el VisitasTab que antes vivía en servicios/components (Fase 6)
// — este es el que queda: tiene geo+foto y ahora acepta un servicioId opcional
// para usarse embebido en ServicioDetailPage además de la vista global /supervision.

type View = 'list' | 'new'

interface Props { servicioId?: string }

export default function VisitasTab({ servicioId }: Props) {
  const { can } = useAuth()
  const puedeCrear = can('supervision', 'crear')
  const [view, setView] = useState<View>('list')
  return view === 'list'
    ? <VisitasList servicioId={servicioId} onNew={puedeCrear ? () => setView('new') : undefined} />
    : <NuevaVisitaForm servicioId={servicioId} onBack={() => setView('list')} />
}

function VisitasList({ servicioId, onNew }: { servicioId?: string; onNew?: () => void }) {
  const { can }       = useAuth()
  const puedeEliminar = can('supervision', 'editar')
  const global    = useVisitas()
  const delServicio = useVisitasByServicio(servicioId ?? '')
  const { data: visitas = [], isLoading } = servicioId ? delServicio : global
  const { mutate: del } = useDeleteVisita()

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">Supervisión</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-800">Visitas registradas</h2>
          <p className="mt-1 text-xs text-slate-400">
            {visitas.length} visita{visitas.length !== 1 ? 's' : ''} con observaciones y ubicación.
          </p>
        </div>
        {onNew && (
          <button
            onClick={onNew}
            className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700"
          >
            <Plus size={16} /> Nueva visita
          </button>
        )}
      </div>
      {visitas.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-200 bg-white px-6 py-16 text-center">
          <span className="rounded-full bg-stone-50 p-4"><MapPin size={36} strokeWidth={1.3} className="text-slate-300" /></span>
          <p className="text-sm text-slate-400">No hay visitas registradas</p>
          <p className="text-xs text-slate-300">Registrá la primera visita al cliente</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        {visitas.map(v => (
          <VisitaRow key={v.id} visita={v} showServicio={!servicioId} puedeEliminar={puedeEliminar} onDelete={() => del(v.id)} />
        ))}
      </div>

    </div>
  )
}

function VisitaRow({
  visita: v, showServicio, puedeEliminar, onDelete,
}: {
  visita: Visita; showServicio: boolean; puedeEliminar: boolean; onDelete: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  const servNombre = v.expand?.servicio?.nombre

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50">
        <MapPin size={16} className="text-teal-600" />
      </div>
      <div className="flex-1 min-w-0">
        {showServicio && servNombre && (
          <p className="text-xs font-semibold text-teal-700 truncate mb-0.5">{servNombre}</p>
        )}
        {v.observaciones && (
          <p className="text-sm text-slate-700 leading-snug">{v.observaciones}</p>
        )}
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <Clock size={10} />
            {formatVisitaDate(v.fecha_hora || v.created)}
          </span>
          {v.latitud && v.longitud && (
            <a
              href={mapsUrl(v.latitud, v.longitud)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-teal-600 font-medium"
              onClick={e => e.stopPropagation()}
            >
              <ChevronRight size={10} />
              Ver en mapa
            </a>
          )}
        </div>
      </div>

      {/* Borrar */}
      {puedeEliminar && (
        confirming ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => { onDelete(); setConfirming(false) }}
              className="text-xs text-red-600 font-medium px-2 py-1 rounded bg-red-50"
            >Eliminar</button>
            <button
              onClick={() => setConfirming(false)}
              className="text-xs text-slate-500 px-2 py-1"
            >Cancelar</button>
          </div>
        ) : (
          <button onClick={() => setConfirming(true)} className="shrink-0 p-1.5 text-slate-300 active:text-red-400">
            <Trash2 size={14} />
          </button>
        )
      )}
    </div>
  )
}

// ── Formulario nueva visita ───────────────────────────────────────────────────

function NuevaVisitaForm({ servicioId, onBack }: { servicioId?: string; onBack: () => void }) {
  const { user }                        = useAuth()
  const userId                          = (user as Record<string, unknown>)?.['id'] as string ?? ''
  const { data: servicios = [] }        = useServicios()
  const { data: reclamos = [] }         = useReclamos()
  const { mutate: crear, isPending }    = useCreateVisita()

  const [obs,      setObs]      = useState('')
  const [servicio, setServicio] = useState(servicioId ?? '')
  const [reclamo,  setReclamo]  = useState('')
  const [foto,     setFoto]     = useState<File | null>(null)
  const [preview,  setPreview]  = useState<string | null>(null)
  const [geo,      setGeo]      = useState<{ lat: number; lng: number } | null>(null)
  const [geoError, setGeoError] = useState('')
  const [geoLoading, setGeoLoading] = useState(false)
  const [done,     setDone]     = useState(false)
  const fileRef                 = useRef<HTMLInputElement>(null)

  // Obtener GPS al montar
  useEffect(() => {
    setGeoLoading(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setGeo({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGeoLoading(false)
      },
      () => {
        setGeoError('No se pudo obtener la ubicación')
        setGeoLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }, [])

  function handleFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFoto(f)
    setPreview(URL.createObjectURL(f))
  }

  function handleSubmit() {
    if (!obs.trim()) return
    const now = new Date()
    const fecha_hora = now.toISOString().replace('T', ' ').slice(0, 19)

    crear({
      supervisor:    userId,
      servicio:      servicio || undefined,
      observaciones: obs.trim(),
      latitud:       geo?.lat ?? 0,
      longitud:      geo?.lng ?? 0,
      fecha_hora,
      foto:          foto ?? undefined,
      reclamo:       reclamo || undefined,
    }, {
      onSuccess: () => setDone(true),
    })
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 px-6 text-center">
        <CheckCircle2 size={48} className="text-emerald-500" strokeWidth={1.5} />
        <p className="text-base font-semibold text-slate-800">Visita registrada</p>
        <button onClick={onBack} className="text-sm text-teal-600 font-medium">
          Ver visitas
        </button>
      </div>
    )
  }

  const serviciosActivos = servicios.filter(s => s.estado === 'activo')
  // Reclamos candidatos: si hay un servicio elegido, solo los de ese servicio (o sin servicio)
  const reclamosCandidatos = reclamos.filter(r =>
    r.estado !== 'cerrado' && (!servicio || !r.servicio || r.servicio === servicio),
  )

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-stone-200 px-4 lg:px-8 py-3 z-10 flex items-center gap-3">
        <button onClick={onBack} className="p-1 -ml-1 text-slate-400 active:text-slate-600">
          <X size={20} />
        </button>
        <p className="font-semibold text-slate-800">Nueva visita</p>
      </div>

      <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 max-w-4xl">

        {/* Servicio — oculto si ya viene fijado por el contexto (ServicioDetailPage) */}
        {!servicioId && (
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              Servicio (opcional)
            </label>
            <select
              value={servicio}
              onChange={e => { setServicio(e.target.value); setReclamo('') }}
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 bg-white"
            >
              <option value="">— Sin especificar —</option>
              {serviciosActivos.map(s => (
                <option key={s.id} value={s.id}>{s.nombre}</option>
              ))}
            </select>
          </div>
        )}

        {/* Observaciones */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Observaciones <span className="text-red-400">*</span>
          </label>
          <textarea
            value={obs}
            onChange={e => setObs(e.target.value)}
            placeholder="¿Qué observaste en la visita?"
            rows={4}
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500 resize-none"
          />
        </div>

        {/* Reclamo asociado */}
        {reclamosCandidatos.length > 0 && (
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              Reclamo asociado (opcional)
            </label>
            <select
              value={reclamo}
              onChange={e => setReclamo(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 bg-white"
            >
              <option value="">— Sin asociar —</option>
              {reclamosCandidatos.map(r => (
                <option key={r.id} value={r.id}>{r.titulo}</option>
              ))}
            </select>
          </div>
        )}

        {/* GPS */}
        <div className="bg-stone-50 rounded-xl px-4 py-3 flex items-center gap-3">
          <MapPin size={15} className={geo ? 'text-teal-500' : 'text-slate-400'} />
          {geoLoading && <p className="text-sm text-slate-400">Obteniendo ubicación…</p>}
          {!geoLoading && geo && (
            <div>
              <p className="text-xs font-medium text-teal-700">Ubicación capturada</p>
              <p className="text-xs text-slate-400">{geo.lat.toFixed(5)}, {geo.lng.toFixed(5)}</p>
            </div>
          )}
          {!geoLoading && geoError && (
            <p className="text-xs text-amber-600">{geoError} · se guardará sin coordenadas</p>
          )}
        </div>

        {/* Foto */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Foto (opcional)</label>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFoto} />
          {preview ? (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-stone-100">
              <img src={preview} alt="foto" className="w-full h-full object-cover" />
              <button
                onClick={() => { setFoto(null); setPreview(null) }}
                className="absolute top-2 right-2 bg-black/50 rounded-full p-1"
              >
                <X size={14} className="text-white" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-stone-200 rounded-xl py-6 flex flex-col items-center gap-2 text-slate-400 active:bg-stone-50"
            >
              <Camera size={22} />
              <span className="text-sm">Tomar foto</span>
            </button>
          )}
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={isPending || !obs.trim()}
          className="w-full bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-50 active:bg-teal-700 transition-colors"
        >
          {isPending ? 'Guardando…' : 'Registrar visita'}
        </button>
      </div>
    </div>
  )
}
