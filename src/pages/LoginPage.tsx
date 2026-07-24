import { useState, type FormEvent } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { Loader2, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Turnstile from '../components/ui/Turnstile'

export default function LoginPage() {
  const { login, loading, error, isAuthenticated } = useAuth()
  const [showPwd, setShowPwd] = useState(false)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  if (isAuthenticated) return <Navigate to="/" replace />

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    login(fd.get('email') as string, fd.get('password') as string, captchaToken ?? undefined)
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
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">
                Email
              </label>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="usuario@servyar.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <input
                  name="password"
                  type={showPwd ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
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
              <Link to="/olvide-password" className="block text-right text-xs text-teal-600 font-medium mt-1.5">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            <Turnstile onVerify={setCaptchaToken} onExpire={() => setCaptchaToken(null)} />

            {error && (
              <p className="text-red-600 text-xs text-center bg-red-50 border border-red-100 rounded-lg py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !captchaToken}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60 active:bg-teal-700 transition-colors mt-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? 'Ingresando…' : 'Ingresar'}
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}

const inputClass =
  'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors'
