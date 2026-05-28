import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Loader2, Eye, EyeOff } from 'lucide-react'
import { useUsuario, useCreateUsuario, useUpdateUsuario } from '../hooks/useUsuarios'

const ROLES = [
  { value: 'admin',      label: 'Administrador' },
  { value: 'gerencia',   label: 'Gerencia' },
  { value: 'supervisor', label: 'Supervisor' },
  { value: 'operario',   label: 'Operario' },
] as const

export default function UsuarioFormPage() {
  const { id }     = useParams<{ id: string }>()
  const isEdit     = !!id
  const navigate   = useNavigate()

  const { data: usuario, isLoading } = useUsuario(id ?? '')
  const create  = useCreateUsuario()
  const update  = useUpdateUsuario(id ?? '')

  const [password,        setPassword]        = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [showPwd,         setShowPwd]         = useState(false)
  const [pwdError,        setPwdError]        = useState<string | null>(null)

  const isPending    = create.isPending || update.isPending
  const mutationError = create.error   || update.error

  function validatePassword(): boolean {
    if (!isEdit && !password)               { setPwdError('La contraseña es requerida'); return false }
    if (password && password.length < 8)    { setPwdError('Mínimo 8 caracteres'); return false }
    if (password && password !== passwordConfirm) { setPwdError('Las contraseñas no coinciden'); return false }
    return true
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPwdError(null)

    if (!validatePassword()) return

    const fd    = new FormData(e.currentTarget)
    const name  = (fd.get('name')  as string).trim()
    const email = (fd.get('email') as string).trim()
    const rol   = fd.get('rol') as string

    if (!isEdit) {
      create.mutate(
        { email, name, rol, password, passwordConfirm },
        { onSuccess: () => navigate('/usuarios') },
      )
    } else {
      update.mutate(
        { name, email, rol, ...(password ? { password, passwordConfirm } : {}) },
        { onSuccess: () => navigate('/usuarios') },
      )
    }
  }

  if (isEdit && isLoading) {
    return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-stone-100 sticky top-[var(--header-h)] z-10">
        <Link to="/usuarios" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">
          {isEdit ? 'Editar usuario' : 'Nuevo usuario'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="px-4 py-4 space-y-4">

        {/* Datos del usuario */}
        <Section title="Datos del usuario">
          <Field label="Nombre completo *">
            <input
              name="name"
              required
              defaultValue={usuario?.name}
              className={inputClass}
              placeholder="Ej: Juan García"
            />
          </Field>
          <Field label="Email *">
            <input
              name="email"
              type="email"
              required
              defaultValue={usuario?.email}
              className={inputClass}
              placeholder="Ej: juan@servyar.com"
              autoComplete="off"
            />
          </Field>
          <Field label="Rol *">
            <select
              name="rol"
              required
              defaultValue={usuario?.rol ?? ''}
              className={inputClass}
            >
              <option value="">Seleccionar…</option>
              {ROLES.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </Field>
        </Section>

        {/* Contraseña */}
        <Section title={isEdit ? 'Cambiar contraseña (opcional)' : 'Contraseña'}>
          <Field label={isEdit ? 'Nueva contraseña' : 'Contraseña *'}>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required={!isEdit}
                className={`${inputClass} pr-10`}
                placeholder={isEdit ? 'Dejar vacío para no cambiar' : 'Mínimo 8 caracteres'}
                autoComplete="new-password"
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
          </Field>
          <Field label="Confirmar contraseña">
            <input
              type={showPwd ? 'text' : 'password'}
              value={passwordConfirm}
              onChange={e => setPasswordConfirm(e.target.value)}
              required={!isEdit}
              className={inputClass}
              placeholder="Repetir contraseña"
              autoComplete="new-password"
            />
          </Field>
          {pwdError && (
            <p className="px-4 pb-3 text-xs text-red-500">{pwdError}</p>
          )}
        </Section>

        {/* Error de mutación */}
        {mutationError && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
            <p className="font-medium mb-1">No se pudo guardar</p>
            <PbErrorDetail error={mutationError} />
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60 active:bg-slate-900 transition-colors"
        >
          {isPending && <Loader2 size={16} className="animate-spin" />}
          {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear usuario'}
        </button>
      </form>
    </div>
  )
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function PbErrorDetail({ error }: { error: unknown }) {
  const e           = error as { message?: string; data?: { data?: Record<string, { message?: string }> } }
  const fieldErrors = Object.entries(e?.data?.data ?? {})
  return (
    <>
      <p className="text-xs text-red-500">{e?.message ?? 'Error desconocido'}</p>
      {fieldErrors.length > 0 && (
        <ul className="mt-1 space-y-0.5">
          {fieldErrors.map(([field, err]) => (
            <li key={field} className="text-xs text-red-500">
              <span className="font-medium">{field}:</span> {err?.message}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

const inputClass =
  'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
      <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
        {title}
      </p>
      <div className="divide-y divide-stone-100">{children}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3">
      <label className="block text-xs text-slate-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
