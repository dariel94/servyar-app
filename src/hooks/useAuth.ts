import { useEffect, useState, useCallback } from 'react'
import { pb } from '../lib/pocketbase'
import type { AuthModel } from 'pocketbase'
import { can as canPermiso, type Modulo, type Accion } from '../lib/permissions'

export type RolUsuario =
  | 'admin'
  | 'gerencia'
  | 'administracion'
  | 'operaciones'
  | 'supervisor'
  | 'encargado'
  | 'operario'

export function useAuth() {
  const [user, setUser] = useState<AuthModel | null>(pb.authStore.record)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return pb.authStore.onChange((_, record) => {
      setUser(record)
    })
  }, [])

  const login = useCallback(async (email: string, password: string, captchaToken?: string) => {
    setLoading(true)
    setError(null)

    // Verificación server-side del captcha (Fase 2 — pocketbase/pb_hooks/captcha.pb.js).
    // Si el hook todavía no está desplegado (404/network error) no bloqueamos el
    // login por eso — solo si el hook responde explícitamente que el captcha es
    // inválido. Ver docs/plan-requerimientos-16-7.md Fase 2.
    if (captchaToken) {
      try {
        await pb.send('/api/verify-captcha', { method: 'POST', body: { token: captchaToken } })
      } catch (err) {
        const status = (err as { status?: number })?.status
        if (status === 400 || status === 403) {
          setError('No pudimos verificar que sos una persona. Recargá la página e intentá de nuevo.')
          setLoading(false)
          return
        }
        // 404 u otro error de red: el hook no está desplegado todavía — seguimos.
      }
    }

    try {
      await pb.collection('users').authWithPassword(email, password)
    } catch {
      // SECURITY: return a generic message — do not reveal whether the email
      // exists or the password is wrong, which would help credential-enumeration.
      setError('Credenciales incorrectas')
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    pb.authStore.clear()
    // SECURITY: clear React Query cache on logout so PII stored in memory
    // is not accessible to a subsequent user on the same device/tab.
    import('../lib/queryClient').then(({ queryClient }) => queryClient.clear())
  }, [])

  const rol = ((user as (AuthModel & { rol?: string }) | null)?.rol ?? 'operario') as RolUsuario
  const can = useCallback((modulo: Modulo, accion: Accion) => canPermiso(rol, modulo, accion), [rol])

  return { user, loading, error, login, logout, isAuthenticated: pb.authStore.isValid, rol, can }
}
