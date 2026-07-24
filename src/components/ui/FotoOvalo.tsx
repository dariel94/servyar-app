import { useRef, useState } from 'react'
import { Camera, X } from 'lucide-react'

interface Props {
  onChange: (file: File | null) => void
}

export default function FotoOvalo({ onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)

  function handleFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setPreview(URL.createObjectURL(f))
    onChange(f)
  }

  function limpiar() {
    setPreview(null)
    onChange(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <input ref={fileRef} type="file" accept="image/*" capture="user" className="hidden" onChange={handleFoto} />
      {preview ? (
        <div className="relative">
          <div className="w-36 h-48 rounded-[50%] overflow-hidden bg-stone-100 border-2 border-teal-500">
            <img src={preview} alt="Foto de fichada" className="w-full h-full object-cover" />
          </div>
          <button
            type="button"
            onClick={limpiar}
            aria-label="Sacar de nuevo"
            className="absolute -top-1 -right-1 bg-black/60 rounded-full p-1.5"
          >
            <X size={14} className="text-white" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-36 h-48 rounded-[50%] border-2 border-dashed border-stone-300 flex flex-col items-center justify-center gap-2 text-slate-400 active:bg-stone-50 transition-colors"
        >
          <Camera size={22} />
          <span className="text-xs">Sacarte una foto</span>
        </button>
      )}
    </div>
  )
}
