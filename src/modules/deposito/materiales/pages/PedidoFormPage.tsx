import { ArrowLeft, Camera, Loader2, Plus, X, Zap } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../../../hooks/useAuth'
import { useServicios } from '../../../servicios/hooks/useServicios'
import { useCreatePedido, useMaterialesByServicio } from '../hooks/useMateriales'
import type { PedidoItem } from '../types'

export default function PedidoFormPage() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const [params] = useSearchParams()
  const servicioInicial = params.get('servicio') ?? ''
  const { user, rol } = useAuth()
  const [servicio, setServicio] = useState(servicioInicial)
  const { data: materiales = [] } = useMaterialesByServicio(servicio)
  const { data: servicios  = [] } = useServicios()
  const create = useCreatePedido()

  const isOperarioRoute = location.pathname.startsWith('/pedidos')
  const query = servicio ? `?servicio=${servicio}` : ''
  const backTo    = isOperarioRoute ? '/pedidos' : `/deposito/pedidos${query}`
  const successTo = (p: { id: string }) =>
    isOperarioRoute ? '/pedidos' : `/deposito/pedidos/${p.id}${query}`

  const formRef = useRef<HTMLFormElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [items,    setItems]    = useState<PedidoItem[]>([])
  const [foto,     setFoto]     = useState<File | null>(null)
  const [preview,  setPreview]  = useState<string | null>(null)

  function handleFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFoto(f)
    setPreview(URL.createObjectURL(f))
  }

  const serviciosActivos = servicios
    .filter(s => s.estado === 'activo')
    .sort((a, b) => a.nombre.localeCompare(b.nombre))

  const habitualesDisponibles = materiales.filter(m => (m.pedido_habitual ?? 0) > 0).length

  function addItem() {
    setItems(prev => [...prev, { material_id: '', nombre: '', unidad: '', cantidad: 1 }])
  }

  function autoCargar() {
    const habituales = materiales
      .filter(m => (m.pedido_habitual ?? 0) > 0)
      .map(m => ({
        material_id: m.id,
        nombre:      m.nombre,
        unidad:      m.unidad,
        cantidad:    m.pedido_habitual,
      }))
    if (habituales.length > 0) setItems(habituales)
  }

  function updateItem(i: number, field: keyof PedidoItem, value: string | number) {
    const base = [...items]
    if (field === 'material_id') {
      const mat = materiales.find(m => m.id === value)
      base[i] = {
        ...base[i],
        material_id: value as string,
        nombre:      mat?.nombre ?? '',
        unidad:      mat?.unidad ?? '',
        cantidad:    mat?.pedido_habitual ?? 1,
      }
    } else {
      base[i] = { ...base[i], [field]: value }
    }
    setItems(base)
  }

  function removeItem(i: number) {
    setItems(items.filter((_, idx) => idx !== i))
  }

  function submit(enviar: boolean) {
    const fd = formRef.current ? new FormData(formRef.current) : new FormData()
    const solicitante = (user as Record<string, unknown>)
    const nombre = (solicitante['name'] as string | undefined)
      ?? (solicitante['email'] as string | undefined)
      ?? 'Desconocido'

    const servSeleccionado = servicios.find(s => s.id === servicio)

    create.mutate({
      data: {
        estado:             enviar ? 'pendiente' : 'borrador',
        items:              items.filter(it => it.material_id),
        observaciones:      (fd.get('observaciones') as string) || '',
        solicitante_nombre: nombre,
        solicitante_id:     (user as Record<string, unknown>)?.['id'] as string ?? '',
        fecha_pedido:       new Date().toISOString().slice(0, 10),
        servicio:           servicio || undefined,
        servicio_nombre:    servSeleccionado?.nombre ?? '',
      },
      foto,
    }, { onSuccess: p => navigate(successTo(p)) })
  }

  const itemsValidos = items.filter(it => it.material_id).length

  return (
    <div className="min-h-full bg-canvas">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to={backTo} className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">Nuevo pedido</span>
      </div>

      <form ref={formRef} onSubmit={e => { e.preventDefault(); submit(false) }} className="mx-auto max-w-3xl space-y-4 px-4 py-4 lg:px-6 lg:py-6">

        {/* ── Servicio ── */}
        <div className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-xs">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Servicio <span className="normal-case font-normal text-slate-400">(opcional)</span>
          </p>
          <div className="px-4 py-3">
            {serviciosActivos.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-2">Sin servicios activos</p>
            ) : (
              <select
                value={servicio}
                onChange={e => setServicio(e.target.value)}
                className={`${IC} cursor-pointer`}
              >
                <option value="">— Sin especificar —</option>
                {serviciosActivos.map(s => (
                  <option key={s.id} value={s.id}>{s.nombre}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* ── Materiales ── */}
        <div className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-xs">
          <div className="flex items-center justify-between px-4 py-2.5 bg-stone-50 border-b border-stone-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Materiales solicitados
            </p>
            <div className="flex items-center gap-2">
              {habitualesDisponibles > 0 && items.length === 0 && (
                <button
                  type="button"
                  onClick={autoCargar}
                  className="flex items-center gap-1.5 bg-violet-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full cursor-pointer active:bg-violet-700 transition-colors"
                >
                  <Zap size={12} />
                  Cargar habituales
                </button>
              )}
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-1.5 bg-teal-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full cursor-pointer active:bg-teal-700 transition-colors"
              >
                <Plus size={13} />
                Agregar
              </button>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="px-4 py-8 flex flex-col items-center gap-3">
              <p className="text-sm text-slate-400">Sin materiales agregados</p>
              <div className="flex gap-2 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={addItem}
                  className="flex items-center gap-1.5 border border-teal-300 text-teal-700 bg-teal-50 text-sm font-medium px-4 py-2 rounded-full cursor-pointer active:bg-teal-100 transition-colors"
                >
                  <Plus size={15} />
                  Agregar material
                </button>
                {habitualesDisponibles > 0 && (
                  <button
                    type="button"
                    onClick={autoCargar}
                    className="flex items-center gap-1.5 border border-violet-300 text-violet-700 bg-violet-50 text-sm font-medium px-4 py-2 rounded-full cursor-pointer active:bg-violet-100 transition-colors"
                  >
                    <Zap size={15} />
                    Cargar habituales ({habitualesDisponibles})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {items.map((item, i) => (
                <div key={i} className="px-4 py-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-500">Ítem {i + 1}</p>
                    <button
                      type="button"
                      onClick={() => removeItem(i)}
                      className="text-red-400 p-1 cursor-pointer active:text-red-600"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <select
                    value={item.material_id}
                    onChange={e => updateItem(i, 'material_id', e.target.value)}
                    className={`${IC} cursor-pointer`}
                  >
                    <option value="">Seleccionar material…</option>
                    {materiales.map(m => (
                      <option key={m.id} value={m.id}>{m.nombre} ({m.unidad})</option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2">
                    <input
                      type="number" min="0.1" step="0.1"
                      value={item.cantidad}
                      onChange={e => updateItem(i, 'cantidad', Number(e.target.value))}
                      className={`${IC} w-28`}
                    />
                    {item.unidad && (
                      <span className="text-sm text-slate-500 font-medium">{item.unidad}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Observaciones ── */}
        <div className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-xs">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Observaciones
          </p>
          <div className="px-4 py-3">
            <textarea
              name="observaciones"
              rows={3}
              placeholder="Motivo del pedido, urgencia…"
              className={`${IC} resize-none`}
            />
          </div>
        </div>

        {/* ── Foto (obligatoria) ── */}
        <div className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-xs">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Foto <span className="normal-case font-normal text-red-400">*</span>
          </p>
          <div className="px-4 py-3">
            <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFoto} />
            {preview ? (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-stone-100">
                <img src={preview} alt="foto del pedido" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setFoto(null); setPreview(null) }}
                  className="absolute top-2 right-2 bg-black/50 rounded-full p-1"
                >
                  <X size={14} className="text-white" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full border-2 border-dashed border-stone-200 rounded-xl py-6 flex flex-col items-center gap-2 text-slate-400 active:bg-stone-50"
              >
                <Camera size={22} />
                <span className="text-sm">Tomar foto</span>
              </button>
            )}
          </div>
        </div>

        {create.error && (
          <p className="text-xs text-red-600 font-medium text-center bg-red-50 border border-red-200 rounded-xl py-3">
            No se pudo guardar el pedido. Intentá de nuevo.
          </p>
        )}

        {/* ── Acciones ── */}
        <div className="flex gap-3 pb-2">
          {rol !== 'operario' && (
            <button
              type="submit"
              disabled={create.isPending || !foto}
              className="flex-1 border border-stone-200 bg-white text-slate-600 rounded-xl py-3 text-sm font-semibold cursor-pointer disabled:opacity-60 active:bg-stone-50 transition-colors"
            >
              Guardar borrador
            </button>
          )}
          <button
            type="button"
            disabled={create.isPending || itemsValidos === 0 || !foto}
            onClick={() => submit(true)}
            className="flex-1 flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold cursor-pointer disabled:opacity-60 active:bg-teal-700 transition-colors"
          >
            {create.isPending && <Loader2 size={14} className="animate-spin" />}
            Enviar a gerencia
          </button>
        </div>

      </form>
    </div>
  )
}

const IC = 'w-full rounded-xl border border-ui-border bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:ring-2 focus:ring-brand'
