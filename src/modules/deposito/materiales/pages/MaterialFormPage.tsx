import { useRef, useState } from 'react'
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Loader2, ImagePlus, Package } from 'lucide-react'
import PageHeader from '../../../../components/ui/PageHeader'
import { useMaterial, useCreateMaterial, useUpdateMaterial, useDeleteMaterial } from '../hooks/useMateriales'
import { getFotoUrl } from '../api'

const UNIDADES = ['unidades', 'litros', 'kg', 'metros', 'pares', 'cajas', 'rollos']

export default function MaterialFormPage() {
  const { id }   = useParams<{ id: string }>()
  const isEdit   = !!id
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const servicioId = params.get('servicio') ?? ''
  const query = servicioId ? `?servicio=${servicioId}` : ''

  const { data: material, isLoading } = useMaterial(id ?? '')
  const create = useCreateMaterial()
  const update = useUpdateMaterial()
  const remove = useDeleteMaterial()

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [preview, setPreview]             = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const isPending = create.isPending || update.isPending
  const error     = create.error || update.error
  const fotoActual = material ? getFotoUrl(material) : null

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setPreview(URL.createObjectURL(file))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd   = new FormData(e.currentTarget)
    const foto = fileRef.current?.files?.[0] ?? null
    const data = {
      servicio:        servicioId || material?.servicio || '',
      nombre:          fd.get('nombre') as string,
      descripcion:     fd.get('descripcion') as string,
      unidad:          fd.get('unidad') as string,
      pedido_habitual: Number(fd.get('pedido_habitual')) || 0,
      stock_actual:    Number(fd.get('stock_actual')) || 0,
      stock_minimo:    Number(fd.get('stock_minimo')) || 0,
    }
    if (isEdit) {
      update.mutate({ id: id!, data, foto }, { onSuccess: () => navigate(`/deposito/materiales${query}`) })
    } else {
      create.mutate({ data, foto }, { onSuccess: () => navigate(`/deposito/materiales${query}`) })
    }
  }

  if (isEdit && isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>

  const imgSrc = preview ?? fotoActual

  return (
    <div className="min-h-full bg-canvas">
      <PageHeader Icon={Package} title={isEdit ? 'Editar material' : 'Nuevo material'} subtitle="Datos, unidad de medida y niveles de stock"
        actions={<Link to={`/deposito/materiales${query}`} className="rounded-lg p-2 text-fg-muted hover:bg-surface-hover"><ArrowLeft size={16} /></Link>} />

      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-4 px-4 pb-6 lg:px-6">
        {/* Foto */}
        <div className="flex justify-center">
          <button type="button" onClick={() => fileRef.current?.click()}
            className="w-24 h-24 rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50 flex flex-col items-center justify-center gap-1.5 overflow-hidden">
            {imgSrc
              ? <img src={imgSrc} alt="" className="w-full h-full object-cover" />
              : <>
                  <ImagePlus size={22} className="text-slate-300" />
                  <span className="text-xs text-slate-400">Foto</span>
                </>
            }
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </div>

        <Section title="Datos del material">
          <Field label="Nombre *">
            <input name="nombre" required defaultValue={material?.nombre}
              placeholder="Ej: Detergente industrial" className={IC} />
          </Field>
          <Field label="Descripción">
            <input name="descripcion" defaultValue={material?.descripcion}
              placeholder="Descripción o marca" className={IC} />
          </Field>
          <Field label="Unidad de medida">
            <select name="unidad" defaultValue={material?.unidad ?? 'unidades'} className={IC}>
              {UNIDADES.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </Field>
          <Field label="Cantidad pedido habitual">
            <input name="pedido_habitual" type="number" min="0"
              defaultValue={material?.pedido_habitual ?? 1} className={IC} />
          </Field>
        </Section>

        <Section title="Stock">
          <Field label="Stock actual">
            <input name="stock_actual" type="number" min="0" step="0.1"
              defaultValue={material?.stock_actual ?? 0} className={IC} />
          </Field>
          <Field label="Stock mínimo (alerta)">
            <input name="stock_minimo" type="number" min="0" step="0.1"
              defaultValue={material?.stock_minimo ?? 0}
              placeholder="0 = sin alerta"
              className={IC} />
          </Field>
        </Section>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-600 font-medium">
            No se pudo guardar. Verificá los datos e intentá de nuevo.
          </div>
        )}

        <button type="submit" disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-semibold text-white transition-opacity disabled:opacity-60">
          {isPending && <Loader2 size={16} className="animate-spin" />}
          {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Registrar material'}
        </button>

        {isEdit && (confirmDelete ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
            <p className="text-sm text-red-700 font-medium">¿Eliminar este material?</p>
            <div className="flex gap-2">
              <button type="button"
                onClick={() => remove.mutate(id!, { onSuccess: () => navigate('/deposito/materiales') })}
                className="flex-1 bg-red-600 text-white rounded-xl py-2.5 text-sm font-semibold">
                Sí, eliminar
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)}
                className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium">
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)}
            className="w-full py-2.5 text-sm font-medium text-red-500">
            Eliminar material
          </button>
        ))}
      </form>
    </div>
  )
}

const IC = 'w-full rounded-xl border border-ui-border bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:ring-2 focus:ring-brand'
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-xs">
      <p className="border-b border-ui-divider bg-surface-2 px-4 py-2.5 text-xs font-semibold text-fg-muted">{title}</p>
      <div className="divide-y divide-ui-divider">{children}</div>
    </div>
  )
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3">
      {label && <label className="mb-1.5 block text-xs font-medium text-fg-muted">{label}</label>}
      {children}
    </div>
  )
}
