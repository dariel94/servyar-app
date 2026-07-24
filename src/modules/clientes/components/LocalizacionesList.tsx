import { Loader2, MapPin, Pencil, Plus, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react'
import { useCallback, useState } from 'react'
import MiniMap from '../../../components/MiniMap'
import AddressAutocomplete, { type AddressResult } from '../../../components/ui/AddressAutocomplete'
import { useCreateLocalizacion, useDeleteLocalizacion, useLocalizaciones, useUpdateLocalizacion } from '../hooks/useLocalizaciones'
import type { Localizacion } from '../types'

const isActiva = (loc: Localizacion) => loc.activa === true || (loc.activa as unknown) === 'true'

// ── Estado del formulario de edición ─────────────────────────────────────────
interface EditState {
  id: string
  nombre: string
  direccion: string
  referencia: string
  lat: string
  lng: string
}

export default function LocalizacionesList({ clienteId }: { clienteId: string }) {
  const { data: localizaciones = [], isLoading } = useLocalizaciones(clienteId)

  // crear
  const [showForm, setShowForm]   = useState(false)
  const [newDir, setNewDir]       = useState('')
  const [newLat, setNewLat]       = useState('')
  const [newLng, setNewLng]       = useState('')

  // editar
  const [editState, setEditState] = useState<EditState | null>(null)

  // confirmar borrado
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const create = useCreateLocalizacion(clienteId)
  const remove = useDeleteLocalizacion(clienteId)
  const update = useUpdateLocalizacion(clienteId)

  // ── Crear ──────────────────────────────────────────────────────────────────
  const handleNewAddress = useCallback((r: AddressResult) => {
    setNewDir(r.address); setNewLat(r.lat); setNewLng(r.lng)
  }, [])

  function resetNew() { setNewDir(''); setNewLat(''); setNewLng(''); setShowForm(false) }

  function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    create.mutate({
      nombre:     fd.get('nombre') as string,
      direccion:  newDir,
      referencia: fd.get('referencia') as string,
      lat: newLat, lng: newLng,
      activa: true,
    }, { onSuccess: resetNew })
  }

  // ── Editar ─────────────────────────────────────────────────────────────────
  function startEdit(loc: Localizacion) {
    setShowForm(false)
    setEditState({
      id:         loc.id,
      nombre:     loc.nombre,
      direccion:  loc.direccion,
      referencia: loc.referencia,
      lat:        loc.lat,
      lng:        loc.lng,
    })
  }

  const handleEditAddress = useCallback((r: AddressResult) => {
    setEditState(prev => prev ? { ...prev, direccion: r.address, lat: r.lat, lng: r.lng } : prev)
  }, [])

  function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!editState) return
    const fd = new FormData(e.currentTarget)
    update.mutate({
      id: editState.id,
      data: {
        nombre:     fd.get('nombre') as string,
        direccion:  editState.direccion,
        referencia: fd.get('referencia') as string,
        lat:        editState.lat,
        lng:        editState.lng,
      },
    }, { onSuccess: () => setEditState(null) })
  }

  // ── Toggle / borrar ────────────────────────────────────────────────────────
  function toggleActiva(loc: Localizacion) {
    update.mutate({ id: loc.id, data: { activa: !isActiva(loc) } })
  }

  function confirmDelete(id: string) {
    remove.mutate(id)
    setConfirmId(null)
  }

  return (
    <div className="space-y-3">
      {/* Header con contador + botón siempre visible */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {isLoading ? 'Cargando…' : `${localizaciones.length} localizacion${localizaciones.length !== 1 ? 'es' : ''}`}
        </p>
        {!showForm && !editState && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 bg-teal-600 text-white text-sm font-semibold px-4 py-2 rounded-full cursor-pointer active:bg-teal-700 transition-colors shadow-sm"
          >
            <Plus size={15} />
            Agregar
          </button>
        )}
        {(showForm || editState) && (
          <button
            onClick={() => { setShowForm(false); setEditState(null) }}
            className="text-slate-400 font-medium cursor-pointer active:text-slate-600 transition-colors"
          >
            Cancelar
          </button>
        )}
      </div>

      {/* Formulario de nueva localización — al tope cuando está abierto */}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl border border-teal-200 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-teal-600 uppercase tracking-wide bg-teal-50 border-b border-teal-100">
            Nueva localización
          </p>
          <div className="p-4 space-y-3">
            <div>
              <label className={labelClass}>Nombre *</label>
              <input name="nombre" required placeholder="Ej: Sucursal Centro" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Dirección</label>
              <AddressAutocomplete
                key="new"
                onChange={setNewDir}
                onSelect={handleNewAddress}
                placeholder="Escribí la dirección para buscar…"
              />
              {newLat && newLng && (
                <p className="text-xs text-teal-600 font-medium mt-1.5 flex items-center gap-1">
                  <MapPin size={11} />
                  Coordenadas: {newLat}, {newLng}
                </p>
              )}
            </div>
            <div>
              <label className={labelClass}>Referencia</label>
              <input name="referencia" placeholder="Ej: Piso 3, timbre B" className={inputClass} />
            </div>
            {!newLat && !newLng && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Latitud (opcional)</label>
                  <input placeholder="-34.603700" inputMode="decimal" value={newLat} onChange={e => setNewLat(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Longitud (opcional)</label>
                  <input placeholder="-58.381600" inputMode="decimal" value={newLng} onChange={e => setNewLng(e.target.value)} className={inputClass} />
                </div>
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={create.isPending}
                className="flex-1 flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                {create.isPending && <Loader2 size={14} className="animate-spin" />}
                {create.isPending ? 'Guardando…' : 'Guardar'}
              </button>
              <button type="button" onClick={resetNew}
                className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium"
              >
                Cancelar
              </button>
            </div>
          </div>
        </form>
      )}

      {!isLoading && localizaciones.length === 0 && !showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-stone-200 rounded-xl py-8 text-sm font-medium text-slate-400 active:bg-stone-50 transition-colors"
        >
          <Plus size={17} />
          Agregar la primera localización
        </button>
      )}

      {localizaciones.map(loc => {
        const activa = isActiva(loc)

        // Formulario de edición inline
        if (editState?.id === loc.id) {
          return (
            <form
              key={loc.id}
              onSubmit={handleUpdate}
              className="bg-white rounded-xl border border-teal-200 overflow-hidden"
            >
              <p className="px-4 py-2.5 text-xs font-semibold text-teal-600 uppercase tracking-wide bg-teal-50 border-b border-teal-100">
                Editando: {loc.nombre}
              </p>
              <div className="p-4 space-y-3">
                <div>
                  <label className={labelClass}>Nombre *</label>
                  <input
                    name="nombre"
                    required
                    defaultValue={editState.nombre}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Dirección</label>
                  <AddressAutocomplete
                    key={`edit-${loc.id}`}
                    defaultValue={editState.direccion}
                    onChange={direccion => setEditState(prev => prev ? { ...prev, direccion } : prev)}
                    onSelect={handleEditAddress}
                    placeholder="Buscá o escribí la dirección…"
                  />
                  {editState.lat && editState.lng && (
                    <p className="text-xs text-teal-600 font-medium mt-1.5 flex items-center gap-1">
                      <MapPin size={11} />
                      {parseFloat(editState.lat).toFixed(5)}, {parseFloat(editState.lng).toFixed(5)}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Referencia</label>
                  <input
                    name="referencia"
                    defaultValue={editState.referencia}
                    placeholder="Ej: Piso 3, timbre B"
                    className={inputClass}
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={update.isPending}
                    className="flex-1 flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60"
                  >
                    {update.isPending && <Loader2 size={14} className="animate-spin" />}
                    {update.isPending ? 'Guardando…' : 'Guardar cambios'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditState(null)}
                    className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </form>
          )
        }

        // Card normal
        return (
          <div
            key={loc.id}
            className={`bg-white rounded-xl border px-4 py-3.5 transition-opacity ${
              activa ? 'border-stone-100' : 'border-stone-200 opacity-60'
            }`}
          >
            <div className="flex items-start gap-3">
              <MapPin size={16} className={`mt-0.5 shrink-0 ${activa ? 'text-teal-500' : 'text-slate-400'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800">{loc.nombre}</p>
                {loc.direccion  && <p className="text-xs text-slate-500 mt-0.5">{loc.direccion}</p>}
                {loc.referencia && <p className="text-xs text-slate-400 mt-0.5 italic">{loc.referencia}</p>}
                {loc.lat && loc.lng && (
                  <div className="mt-2">
                    <MiniMap lat={loc.lat} lng={loc.lng} />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => startEdit(loc)}
                  className="text-slate-400 p-1 hover:text-teal-600"
                  aria-label="Editar"
                >
                  <Pencil size={14} />
                </button>

                <button
                  onClick={() => toggleActiva(loc)}
                  className={`p-1 ${activa ? 'text-teal-500' : 'text-slate-300'}`}
                  aria-label={activa ? 'Desactivar' : 'Activar'}
                >
                  {activa ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                </button>

                {confirmId === loc.id ? (
                  <div className="flex items-center gap-1 ml-1">
                    <button
                      onClick={() => confirmDelete(loc.id)}
                      className="text-xs font-semibold text-white bg-red-500 rounded-lg px-2 py-1"
                    >
                      Eliminar
                    </button>
                    <button
                      onClick={() => setConfirmId(null)}
                      className="text-xs text-slate-500 bg-stone-100 rounded-lg px-2 py-1"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmId(loc.id)}
                    className="text-red-400 p-1"
                    aria-label="Eliminar"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>

          </div>
        )
      })}

    </div>
  )
}

const inputClass = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500'
const labelClass = 'block text-xs font-medium text-slate-500 mb-1.5'
