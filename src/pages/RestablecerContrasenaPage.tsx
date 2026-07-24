import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Loader2, Eye, EyeOff, CheckCircle2, ShieldAlert } from 'lucide-react'
import { pb } from '../lib/pocketbase'
import { logError } from '../utils/errorHandler'

export default function RestablecerContrasenaPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''

  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)
  const [listo, setListo]     = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const fd = new FormData(e.currentTarget)
    const password = fd.get('password') as string
    const passwordConfirm = fd.get('passwordConfirm') as string

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    if (password !== passwordConfirm) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setLoading(true)
    try {
      await pb.collection('users').confirmPasswordReset(token, password, passwordConfirm)
      setListo(true)
    } catch (err) {
      logError('RestablecerContrasenaPage', err)
      setError('El enlace no es válido o ya expiró. Solicitá uno nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-svh bg-black flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">

        <div className="mb-8 text-center">
          <div className="servyar-logo mx-auto h-20 w-72 max-w-full rounded-xl bg-white" role="img" aria-label="ServYar S.A." />
          <p className="mt-4 text-xs font-medium uppercase tracking-widest text-slate-400">
            Sistema de gestión
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-2xl shadow-black/20">
          {!token ? (
            <div className="text-center py-2">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
                <ShieldAlert size={22} className="text-red-500" />
              </div>
              <p className="text-sm font-semibold text-slate-800">Enlace inválido</p>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Este enlace de restablecimiento no es válido. Pedí uno nuevo.
              </p>
              <Link
                to="/olvide-password"
                className="inline-flex items-center gap-1.5 text-teal-600 text-sm font-medium mt-5"
              >
                <ArrowLeft size={14} /> Solicitar nuevo enlace
              </Link>
            </div>
          ) : listo ? (
            <div className="text-center py-2">
              <div className="w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 size={22} className="text-teal-600" />
              </div>
              <p className="text-sm font-semibold text-slate-800">Contraseña actualizada</p>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Ya podés ingresar con tu nueva contraseña.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-teal-600 text-sm font-medium mt-5"
              >
                <ArrowLeft size={14} /> Ir a iniciar sesión
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-slate-800 mb-1">Elegí una nueva contraseña</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Nueva contraseña</label>
                <div className="relative">
                  <input
                    name="password"
                    type={showPwd ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    placeholder="Mínimo 8 caracteres"
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(v => !v)}
                    tabIndex={-1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Confirmar contraseña</label>
                <input
                  name="passwordConfirm"
                  type={showPwd ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  placeholder="Repetir contraseña"
                  className={inputClass}
                />
              </div>

              {error && (
                <p className="text-red-600 text-xs text-center bg-red-50 border border-red-100 rounded-lg py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60 active:bg-teal-700 transition-colors mt-2"
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                {loading ? 'Guardando…' : 'Restablecer contraseña'}
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  )
}

const inputClass =
  'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors'
