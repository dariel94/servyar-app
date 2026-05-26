import { Link } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import type { Usuario } from '../types'
import { ROL_LABELS, ROL_COLORS } from '../types'

export default function UsuarioCard({ usuario }: { usuario: Usuario }) {
  const initials = usuario.name
    ? usuario.name.trim().split(' ').filter(Boolean).map(p => p[0]).slice(0, 2).join('').toUpperCase()
    : usuario.email[0].toUpperCase()

  const rol       = usuario.rol ?? 'operario'
  const rolLabel  = ROL_LABELS[rol]  ?? rol
  const rolColor  = ROL_COLORS[rol]  ?? 'bg-slate-100 text-slate-600'

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-stone-100">
      {/* Avatar */}
      <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold text-white shrink-0 select-none">
        {initials}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 truncate leading-tight">
          {usuario.name || <span className="text-slate-400 font-normal italic">Sin nombre</span>}
        </p>
        <p className="text-xs text-slate-400 truncate">{usuario.email}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full leading-none ${rolColor}`}>
            {rolLabel}
          </span>
        </div>
      </div>

      {/* Editar */}
      <Link
        to={`/usuarios/${usuario.id}/editar`}
        aria-label="Editar usuario"
        className="p-2 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-stone-100 transition-colors shrink-0"
      >
        <Pencil size={16} />
      </Link>
    </div>
  )
}
