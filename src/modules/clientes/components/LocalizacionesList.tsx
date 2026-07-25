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
    <div className="space-y-4">
      {/* Header con contador + botón siempre visible */}
      <div className="flex min-h-10 items-center justify-between gap-3">
        <p className="text-sm font-medium text-fg-muted">
          {isLoading ? 'Cargando…' : `${localizaciones.length} localizacion${localizaciones.length !== 1 ? 'es' : ''}`}
        </p>
        {!showForm && !editState && (
          <button
            onClick={() => setShowForm(true)}
            className="flex min-h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-2"
          >
            <Plus size={15} />
            Nueva localización
          </button>
        )}
        {(showForm || editState) && (
          <button
            onClick={() => { setShowForm(false); setEditState(null) }}
            className="min-h-10 rounded-xl border border-ui-border bg-surface px-4 text-sm font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
          >
            Cancelar
          </button>
        )}
      </div>

      {/* Formulario de nueva localización — al tope cuando está abierto */}
      {showForm && (
        <form onSubmit={handleCreate} className="overflow-hidden rounded-2xl border border-accent-bd bg-surface shadow-sm">
          <p className="border-b border-accent-bd bg-accent-bg px-4 py-2.5 text-xs font-semibold text-brand">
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
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-brand">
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
                className="flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
              >
                {create.isPending && <Loader2 size={14} className="animate-spin" />}
                {create.isPending ? 'Guardando…' : 'Guardar'}
              </button>
              <button type="button" onClick={resetNew}
                className="min-h-10 flex-1 rounded-xl border border-ui-border bg-surface-2 px-4 text-sm font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
              >
                Cancelar
              </button>
            </div>
          </div>
        </form>
      )}

      {isLoading && (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-ui-border bg-surface py-14 text-sm text-fg-muted">
          <Loader2 size={18} className="animate-spin text-brand" />
          Cargando localizaciones…
        </div>
      )}

      {!isLoading && localizaciones.length === 0 && !showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="flex w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-ui-border bg-surface py-14 text-sm font-medium text-fg-muted transition-colors hover:border-accent-bd hover:bg-accent-bg hover:text-brand"
        >
          <span className="rounded-full bg-surface-2 p-4">
            <MapPin size={28} className="text-fg-subtle" strokeWidth={1.4} />
          </span>
          <span>Agregar la primera localización</span>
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
              className="overflow-hidden rounded-2xl border border-accent-bd bg-surface shadow-sm"
            >
              <p className="border-b border-accent-bd bg-accent-bg px-4 py-2.5 text-xs font-semibold text-brand">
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
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-brand">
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
                    className="flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
                  >
                    {update.isPending && <Loader2 size={14} className="animate-spin" />}
                    {update.isPending ? 'Guardando…' : 'Guardar cambios'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditState(null)}
                    className="min-h-10 flex-1 rounded-xl border border-ui-border bg-surface-2 px-4 text-sm font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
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
            className={`overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-sm transition-opacity ${
              activa ? '' : 'opacity-70'
            }`}
          >
            <div className="p-4">
              <div className="flex items-start gap-3">
                <span className={`mt-0.5 rounded-xl p-2 ${activa ? 'bg-accent-bg text-brand' : 'bg-off-bg text-off-fg'}`}>
                  <MapPin size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-fg">{loc.nombre}</p>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      activa
                        ? 'border-ok-bd bg-ok-bg text-ok-fg'
                        : 'border-off-bd bg-off-bg text-off-fg'
                    }`}>
                      {activa ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                  {loc.direccion && <p className="mt-1 text-xs text-fg-muted">{loc.direccion}</p>}
                  {loc.referencia && <p className="mt-1 text-xs italic text-fg-subtle">{loc.referencia}</p>}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => startEdit(loc)}
                    className="rounded-lg p-2 text-fg-subtle transition-colors hover:bg-surface-hover hover:text-brand"
                    aria-label={`Editar ${loc.nombre}`}
                    title="Editar"
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    onClick={() => toggleActiva(loc)}
                    className={`rounded-lg p-1.5 transition-colors hover:bg-surface-hover ${
                      activa ? 'text-brand' : 'text-fg-subtle'
                    }`}
                    aria-label={activa ? `Desactivar ${loc.nombre}` : `Activar ${loc.nombre}`}
                    title={activa ? 'Desactivar' : 'Activar'}
                  >
                    {activa ? <ToggleRight size={23} /> : <ToggleLeft size={23} />}
                  </button>

                  <button
                    onClick={() => setConfirmId(loc.id)}
                    className="rounded-lg p-2 text-crit-fg transition-colors hover:bg-crit-bg"
                    aria-label={`Eliminar ${loc.nombre}`}
                    title="Eliminar"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="pl-11">
                {loc.lat && loc.lng && (
                  <div className="mt-3">
                    <MiniMap lat={loc.lat} lng={loc.lng} />
                  </div>
                )}
              </div>
            </div>

            {confirmId === loc.id && (
              <div className="flex flex-col gap-3 border-t border-crit-bd bg-crit-bg px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-medium text-crit-fg">
                  ¿Eliminar “{loc.nombre}”? Esta acción no se puede deshacer.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setConfirmId(null)}
                    className="min-h-9 flex-1 rounded-lg border border-ui-border bg-surface px-3 text-xs font-medium text-fg-muted sm:flex-none"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => confirmDelete(loc.id)}
                    disabled={remove.isPending}
                    className="min-h-9 flex-1 rounded-lg bg-crit-fg px-3 text-xs font-semibold text-white disabled:opacity-60 sm:flex-none"
                  >
                    {remove.isPending ? 'Eliminando…' : 'Eliminar'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      })}

    </div>
  )
}

const inputClass = 'w-full rounded-xl border border-ui-border bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:ring-2 focus:ring-brand'
const labelClass = 'mb-1.5 block text-xs font-medium text-fg-muted'
