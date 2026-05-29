import { useState, useRef } from 'react'
import { Download, Trash2, Plus, Loader2, AlertTriangle, Upload, X, FileText, Image, File } from 'lucide-react'
import type { Documento } from '../types'
import { useCreateDocumento, useDeleteDocumento } from '../hooks/useLegajo'
import { getArchivoUrl } from '../api'
// SECURITY: validate file type and size before upload
import { validateDocumento } from '../../../utils/fileValidation'

// ── Config por tipo de documento ─────────────────────────────────────────────

const tipoLabel: Record<string, string> = {
  dni:                'DNI',
  cuil:               'CUIL',
  cert_salud:         'Cert. Salud',
  cert_antecedentes:  'Cert. Antecedentes',
  contrato:           'Contrato',
  cv:                 'CV',
  alta_temprana_arca: 'Alta Temprana ARCA',
  preocupacional:     'Preocupacional',
  otro:               'Otro',
}

const tipoConfig: Record<string, { accept: string; hint: string }> = {
  dni:                { accept: 'image/*,.pdf',      hint: 'Foto del documento (JPG, PNG) o PDF' },
  cuil:               { accept: 'image/*,.pdf',      hint: 'Foto del documento (JPG, PNG) o PDF' },
  cert_salud:         { accept: '.pdf,image/*',      hint: 'PDF o imagen (JPG, PNG)' },
  cert_antecedentes:  { accept: '.pdf,image/*',      hint: 'PDF o imagen (JPG, PNG)' },
  contrato:           { accept: '.pdf,.doc,.docx',   hint: 'PDF o Word (.doc, .docx)' },
  cv:                 { accept: '.pdf,.doc,.docx',   hint: 'PDF o Word (.doc, .docx)' },
  alta_temprana_arca: { accept: '.pdf,image/*',      hint: 'PDF o imagen (JPG, PNG)' },
  preocupacional:     { accept: '.pdf,image/*',      hint: 'PDF o imagen (JPG, PNG)' },
  otro:               { accept: '',                  hint: 'Cualquier formato de archivo' },
}

const estadoStyle: Record<string, string> = {
  vigente:  'bg-emerald-50 text-emerald-700 border border-emerald-200',
  vencido:  'bg-red-50 text-red-600 border border-red-200',
  pendiente: 'bg-amber-50 text-amber-700 border border-amber-200',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getExpiryAlert(fecha: string | null): { label: string; urgent: boolean } | null {
  if (!fecha) return null
  const diff = Math.ceil((new Date(fecha).getTime() - Date.now()) / 86_400_000)
  if (diff < 0)   return { label: `Venció hace ${Math.abs(diff)}d`, urgent: true }
  if (diff === 0) return { label: 'Vence hoy', urgent: true }
  if (diff <= 30) return { label: `Vence en ${diff}d`, urgent: false }
  return null
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1_048_576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1_048_576).toFixed(1)} MB`
}

function FileIcon({ file }: { file: File }) {
  if (file.type.startsWith('image/'))
    return <Image size={18} className="text-teal-500 shrink-0" />
  if (file.type === 'application/pdf')
    return <FileText size={18} className="text-red-500 shrink-0" />
  return <File size={18} className="text-slate-400 shrink-0" />
}

// ── Componente FileInput ──────────────────────────────────────────────────────

function FileInput({ name, accept, hint }: { name: string; accept: string; hint: string }) {
  const [file, setFile]         = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const ref = useRef<HTMLInputElement>(null)

  function clear(e: React.MouseEvent) {
    e.stopPropagation()
    setFile(null)
    setFileError(null)
    if (ref.current) ref.current.value = ''
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null
    setFileError(null)
    if (selected) {
      // SECURITY: validate MIME type and size before allowing the file to be submitted.
      // This mirrors the constraints in pb_schema.json (documentos.archivo).
      const result = validateDocumento(selected)
      if (!result.valid) {
        setFileError(result.error ?? 'Archivo no válido')
        if (ref.current) ref.current.value = ''
        return
      }
    }
    setFile(selected)
  }

  return (
    <div>
      <input
        ref={ref}
        type="file"
        name={name}
        accept={accept || undefined}
        className="hidden"
        onChange={handleChange}
      />
      {/* SECURITY: show client-side file validation error immediately */}
      {fileError && (
        <p className="text-xs text-red-600 mb-2">{fileError}</p>
      )}

      {file ? (
        // Archivo seleccionado
        <div className="flex items-center gap-3 border border-teal-200 bg-teal-50 rounded-xl px-4 py-3">
          <FileIcon file={file} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">{file.name}</p>
            <p className="text-xs text-slate-400 mt-0.5">{formatSize(file.size)}</p>
          </div>
          <button
            type="button"
            onClick={clear}
            className="p-1 text-slate-400 hover:text-slate-600 shrink-0"
            aria-label="Quitar archivo"
          >
            <X size={15} />
          </button>
        </div>
      ) : (
        // Sin archivo
        <button
          type="button"
          onClick={() => ref.current?.click()}
          className="w-full flex flex-col items-center gap-2 border-2 border-dashed border-stone-200 rounded-xl px-4 py-5 text-slate-400 hover:border-teal-300 hover:text-teal-600 active:bg-teal-50 transition-colors"
        >
          <Upload size={20} strokeWidth={1.5} />
          <span className="text-sm font-medium">Seleccioná un archivo</span>
          <span className="text-xs text-slate-400">{hint}</span>
        </button>
      )}
    </div>
  )
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function DocumentosList({
  empleadoId,
  documentos,
}: {
  empleadoId: string
  documentos: Documento[]
}) {
  const [showForm, setShowForm]   = useState(false)
  const [tipo, setTipo]           = useState('dni')
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const create = useCreateDocumento(empleadoId)
  const remove = useDeleteDocumento(empleadoId)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    fd.append('empleado', empleadoId)
    create.mutate(fd, {
      onSuccess: () => {
        setShowForm(false)
        setTipo('dni')
      },
    })
  }

  function handleCancel() {
    setShowForm(false)
    setTipo('dni')
  }

  const vencidos = documentos.filter(d => getExpiryAlert(d.fecha_vencimiento)?.urgent)
  const proximos = documentos.filter(d => {
    const a = getExpiryAlert(d.fecha_vencimiento)
    return a && !a.urgent
  })

  return (
    <div className="space-y-3">

      {/* Alertas de vencimiento */}
      {vencidos.length > 0 && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <AlertTriangle size={15} className="text-red-500 shrink-0" />
          <p className="text-xs text-red-700 font-medium">
            {vencidos.length === 1 ? '1 documento vencido' : `${vencidos.length} documentos vencidos`}
          </p>
        </div>
      )}
      {proximos.length > 0 && (
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertTriangle size={15} className="text-amber-500 shrink-0" />
          <p className="text-xs text-amber-700 font-medium">
            {proximos.length === 1
              ? '1 documento vence en los próximos 30 días'
              : `${proximos.length} documentos vencen en los próximos 30 días`}
          </p>
        </div>
      )}

      {/* Lista de documentos */}
      {documentos.length === 0 && !showForm && (
        <p className="text-center text-slate-400 py-8 text-sm">Sin documentos cargados</p>
      )}

      {documentos.map(doc => {
        const url   = getArchivoUrl(doc)
        const alert = getExpiryAlert(doc.fecha_vencimiento)
        return (
          <div
            key={doc.id}
            className={`flex items-center gap-3 bg-white rounded-xl border px-4 py-3 ${
              alert?.urgent ? 'border-red-200' : 'border-stone-100'
            }`}
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800">{tipoLabel[doc.tipo] ?? doc.tipo}</p>
              <div className="mt-0.5">
                {alert ? (
                  <span className={`text-xs font-semibold ${alert.urgent ? 'text-red-600' : 'text-amber-600'}`}>
                    ⚠ {alert.label}
                  </span>
                ) : doc.fecha_vencimiento ? (
                  <span className="text-xs text-slate-400">
                    Vence: {new Date(doc.fecha_vencimiento).toLocaleDateString('es-AR')}
                  </span>
                ) : null}
              </div>
            </div>

            <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${estadoStyle[doc.estado]}`}>
              {doc.estado}
            </span>

            {url && (
              <a href={url} target="_blank" rel="noreferrer" className="text-teal-600 p-1" aria-label="Descargar">
                <Download size={15} />
              </a>
            )}

            {confirmId === doc.id ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => { remove.mutate(doc.id); setConfirmId(null) }}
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
                onClick={() => setConfirmId(doc.id)}
                className="text-red-400 p-1"
                aria-label="Eliminar"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        )
      })}

      {/* Formulario de carga */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Nuevo documento
          </p>

          <div className="p-4 space-y-4">
            {/* Tipo */}
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1.5 block">
                Tipo de documento
              </label>
              <select
                name="tipo"
                value={tipo}
                onChange={e => setTipo(e.target.value)}
                className={selectClass}
              >
                {Object.entries(tipoLabel).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>

            {/* Estado */}
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1.5 block">Estado</label>
              <select name="estado" required className={selectClass}>
                <option value="vigente">Vigente</option>
                <option value="pendiente">Pendiente</option>
                <option value="vencido">Vencido</option>
              </select>
            </div>

            {/* Fecha de vencimiento */}
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1.5 block">
                Fecha de vencimiento <span className="font-normal text-slate-400">(opcional)</span>
              </label>
              <input type="date" name="fecha_vencimiento" className={selectClass} />
            </div>

            {/* Archivo — key cambia con tipo para limpiar selección */}
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1.5 block">Archivo</label>
              <FileInput
                key={tipo}
                name="archivo"
                accept={tipoConfig[tipo]?.accept ?? ''}
                hint={tipoConfig[tipo]?.hint ?? 'Cualquier formato'}
              />
            </div>

            {/* Error */}
            {create.error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-600 font-medium">
                No se pudo guardar el documento. Verificá los datos e intentá de nuevo.
              </div>
            )}

            {/* Acciones */}
            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={create.isPending}
                className="flex-1 flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 transition-colors"
              >
                {create.isPending && <Loader2 size={14} className="animate-spin" />}
                {create.isPending ? 'Subiendo…' : 'Guardar documento'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium"
              >
                Cancelar
              </button>
            </div>
          </div>
        </form>
      )}

      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-stone-200 rounded-xl py-4 text-sm font-medium text-slate-500 hover:border-teal-300 hover:text-teal-600 active:bg-teal-50 transition-colors"
        >
          <Plus size={17} />
          Agregar documento
        </button>
      )}
    </div>
  )
}

const selectClass =
  'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm bg-white text-slate-800 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500'
