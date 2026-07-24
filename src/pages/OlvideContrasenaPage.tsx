import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Loader2, MailCheck } from 'lucide-react'
import { pb } from '../lib/pocketbase'
import { getUserFacingMessage, logError } from '../utils/errorHandler'

export default function OlvideContrasenaPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)
  const [enviado, setEnviado] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const email = (new FormData(e.currentTarget).get('email') as string).trim()
    try {
      await pb.collection('users').requestPasswordReset(email)
    } catch (err) {
      // SECURITY: PocketBase ya no revela si el email existe (siempre resuelve
      // en éxito salvo error de red/servidor) — mantenemos el mismo mensaje
      // genérico que el login para no habilitar enumeración de usuarios.
      logError('OlvideContrasenaPage', err)
      setError(getUserFacingMessage(err))
      setLoading(false)
      return
    }
    setLoading(false)
    setEnviado(true)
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
          {enviado ? (
            <div className="text-center py-2">
              <div className="w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center mx-auto mb-3">
                <MailCheck size={22} className="text-teal-600" />
              </div>
              <p className="text-sm font-semibold text-slate-800">Revisá tu email</p>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Si existe una cuenta con ese email, vas a recibir un enlace para restablecer tu contraseña.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-teal-600 text-sm font-medium mt-5"
              >
                <ArrowLeft size={14} /> Volver a ingresar
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-slate-800 mb-1">¿Olvidaste tu contraseña?</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Ingresá tu email y te enviamos un enlace para restablecerla.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Email</label>
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="usuario@servyar.com"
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
                {loading ? 'Enviando…' : 'Enviar enlace'}
              </button>

              <Link
                to="/login"
                className="flex items-center justify-center gap-1.5 text-slate-500 text-sm font-medium"
              >
                <ArrowLeft size={14} /> Volver a ingresar
              </Link>
            </form>
          )}
        </div>

      </div>
    </div>
  )
}

const inputClass =
  'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors'
