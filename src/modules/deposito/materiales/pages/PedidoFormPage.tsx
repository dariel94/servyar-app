import { useState }                         from 'react'
import { useNavigate, Link, useLocation }   from 'react-router-dom'
import { ArrowLeft, Loader2, Plus, X, Zap } from 'lucide-react'
import { useCreatePedido, useMateriales }   from '../hooks/useMateriales'
import { useAuth }                          from '../../../../hooks/useAuth'
import { useServicios }                     from '../../../servicios/hooks/useServicios'
import type { PedidoItem }                  from '../types'

export default function PedidoFormPage() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const { user, rol } = useAuth()
  const { data: materiales = [] } = useMateriales()
  const { data: servicios  = [] } = useServicios()
  const create = useCreatePedido()

  const isOperarioRoute = location.pathname.startsWith('/pedidos')
  const backTo    = isOperarioRoute ? '/pedidos' : '/deposito/pedidos'
  const successTo = (p: { id: string }) =>
    isOperarioRoute ? '/pedidos' : `/deposito/pedidos/${p.id}`

  const [items,    setItems]    = useState<PedidoItem[]>([])
  const [servicio, setServicio] = useState('')

  const serviciosActivos = servicios.filter(s => s.estado === 'activo')

  function addItem() {
    setItems(prev => [...prev, { material_id: '', nombre: '', unidad: '', cantidad: 1 }])
  }

  /** Carga todos los materiales con pedido_habitual > 0 como ítems del pedido */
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

  function handleSubmit(e: React.FormEvent<HTMLFormElement>, enviar: boolean) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const solicitante = (user as Record<string, unknown>)
    const nombre = (solicitante['name'] as string | undefined)
      ?? (solicitante['email'] as string | undefined)
      ?? 'Desconocido'

    const servSeleccionado = serviciosActivos.find(s => s.id === servicio)

    create.mutate({
      estado:             enviar ? 'pendiente' : (rol === 'operario' ? 'pendiente' : 'borrador'),
      items:              items.filter(it => it.material_id),
      observaciones:      fd.get('observaciones') as string,
      solicitante_nombre: nombre,
      solicitante_id:     (user as Record<string, unknown>)?.['id'] as string ?? '',
      fecha_pedido:       new Date().toISOString().slice(0, 10),
      servicio:           servicio || undefined,
      servicio_nombre:    servSeleccionado?.nombre ?? '',
    }, { onSuccess: p => navigate(successTo(p)) })
  }

  const habitualesDisponibles = materiales.filter(m => (m.pedido_habitual ?? 0) > 0).length

  return (
    <div>
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to={backTo} className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">Nuevo pedido</span>
      </div>

      <form onSubmit={e => handleSubmit(e, false)} className="px-4 py-4 space-y-4">

        {/* Servicio (opcional) */}
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Servicio (opcional)
          </p>
          <div className="px-4 py-3">
            <select
              value={servicio}
              onChange={e => setServicio(e.target.value)}
              className={IC}
            >
              <option value="">— Sin especificar —</option>
              {serviciosActivos.map(s => (
                <option key={s.id} value={s.id}>{s.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Ítems */}
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-stone-50 border-b border-stone-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Materiales solicitados
            </p>
            <div className="flex items-center gap-2">
              {habitualesDisponibles > 0 && items.length === 0 && (
                <button type="button" onClick={autoCargar}
                  className="flex items-center gap-1 text-violet-600 text-xs font-semibold">
                  <Zap size={12} /> Cargar habituales
                </button>
              )}
              <button type="button" onClick={addItem}
                className="flex items-center gap-1 text-teal-600 text-xs font-semibold">
                <Plus size={13} /> Agregar
              </button>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="px-4 py-6 text-center space-y-2">
              <p className="text-sm text-slate-400">Sin ítems</p>
              <div className="flex justify-center gap-3">
                <button type="button" onClick={addItem} className="text-teal-600 text-sm font-medium">
                  Agregar material
                </button>
                {habitualesDisponibles > 0 && (
                  <button type="button" onClick={autoCargar}
                    className="flex items-center gap-1 text-violet-600 text-sm font-medium">
                    <Zap size={14} /> Cargar habituales ({habitualesDisponibles})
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
                    <button type="button" onClick={() => removeItem(i)} className="text-red-400">
                      <X size={14} />
                    </button>
                  </div>
                  <select
                    value={item.material_id}
                    onChange={e => updateItem(i, 'material_id', e.target.value)}
                    className={IC}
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
                    <span className="text-sm text-slate-500">{item.unidad}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Observaciones */}
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Observaciones
          </p>
          <div className="px-4 py-3">
            <textarea name="observaciones" rows={3} placeholder="Motivo del pedido, urgencia…"
              className={`${IC} resize-none`} />
          </div>
        </div>

        {create.error && (
          <p className="text-xs text-red-600 font-medium text-center">No se pudo guardar.</p>
        )}

        <div className="flex gap-3">
          {rol !== 'operario' && (
            <button type="submit" disabled={create.isPending}
              className="flex-1 border border-stone-200 bg-white text-slate-600 rounded-xl py-3 text-sm font-semibold disabled:opacity-60">
              Guardar borrador
            </button>
          )}
          <button type="button"
            disabled={create.isPending || items.filter(it => it.material_id).length === 0}
            onClick={e => handleSubmit(e as unknown as React.FormEvent<HTMLFormElement>, true)}
            className="flex-1 flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60 active:bg-teal-700 transition-colors">
            {create.isPending && <Loader2 size={14} className="animate-spin" />}
            Enviar a gerencia
          </button>
        </div>
      </form>
    </div>
  )
}

const IC = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white'
