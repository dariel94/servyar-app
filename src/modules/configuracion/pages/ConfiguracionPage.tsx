import { useState, type FormEvent } from 'react'
import { Loader2, ShieldCheck, Save } from 'lucide-react'
import { useConfiguracion, useUpdateConfiguracion } from '../hooks/useConfiguracion'

export default function ConfiguracionPage() {
  const { data: config, isLoading } = useConfiguracion()
  const update = useUpdateConfiguracion(config?.id ?? '')
  const [saved, setSaved] = useState(false)

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaved(false)
    const ips = (new FormData(e.currentTarget).get('ips_permitidas') as string) ?? ''
    update.mutate(ips, { onSuccess: () => setSaved(true) })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={24} className="animate-spin text-teal-500" />
      </div>
    )
  }

  return (
    <div className="px-4 lg:px-8 py-4 lg:py-6 max-w-2xl">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
          <ShieldCheck size={17} className="text-slate-600" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800">Restricción de acceso por IP</h1>
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-2 mb-5 leading-relaxed">
        Lista de IPs permitidas para iniciar sesión. Si la dejás vacía, no hay restricción — cualquiera
        puede intentar ingresar (sujeto igual a usuario/contraseña y captcha). Esto es una capa adicional
        a nivel app; no reemplaza un firewall o VPN. Los cambios se aplican de inmediato, sin reiniciar
        PocketBase.
      </p>

      <form
        key={config?.id ?? 'loading'}
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-stone-100 overflow-hidden"
      >
        <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
          IPs permitidas
        </p>
        <div className="px-4 py-3">
          <textarea
            name="ips_permitidas"
            defaultValue={config?.ips_permitidas ?? ''}
            onChange={() => setSaved(false)}
            rows={6}
            placeholder={'Una IP por línea, ej:\n181.23.45.67\n200.10.20.30'}
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white font-mono resize-none"
          />
        </div>
        <div className="px-4 pb-4 flex items-center gap-3">
          <button
            type="submit"
            disabled={update.isPending}
            className="flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 px-4 text-sm font-semibold disabled:opacity-60 active:bg-teal-700 transition-colors"
          >
            {update.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {update.isPending ? 'Guardando…' : 'Guardar'}
          </button>
          {saved && <p className="text-xs text-teal-600 font-medium">Guardado</p>}
          {update.error && <p className="text-xs text-red-600 font-medium">No se pudo guardar.</p>}
        </div>
      </form>
    </div>
  )
}
