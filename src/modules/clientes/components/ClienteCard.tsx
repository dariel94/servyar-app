import { Link } from 'react-router-dom'
import { Building2, ChevronRight, MapPin } from 'lucide-react'
import type { Cliente } from '../types'

export default function ClienteCard({ cliente: c }: { cliente: Cliente }) {
  return (
    <Link
      to={`/clientes/${c.id}`}
      className="flex items-center gap-3.5 bg-white px-4 py-4 border-b border-stone-100 active:bg-stone-50 transition-colors"
    >
      <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
        <Building2 size={20} strokeWidth={1.5} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-slate-800 truncate text-[15px] leading-snug">
          {c.razon_social}
        </p>
        {c.nombre_fantasia && c.nombre_fantasia !== c.razon_social && (
          <p className="text-xs text-slate-500 truncate mt-0.5">{c.nombre_fantasia}</p>
        )}
        {c.contactos?.length > 0 && (
          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
            <MapPin size={11} />
            {c.contactos.length === 1
              ? '1 contacto'
              : `${c.contactos.length} contactos`}
          </p>
        )}
      </div>

      <ChevronRight size={15} className="text-slate-300 shrink-0" />
    </Link>
  )
}
