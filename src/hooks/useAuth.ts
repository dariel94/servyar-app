import { useEffect, useState, useCallback } from 'react'
import { pb } from '../lib/pocketbase'
import type { AuthModel } from 'pocketbase'

export type RolUsuario = 'admin' | 'supervisor' | 'gerencia' | 'operario'
const ROLES_GESTION: RolUsuario[] = ['admin', 'supervisor', 'gerencia']

export function useAuth() {
  const [user, setUser] = useState<AuthModel | null>(pb.authStore.record)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return pb.authStore.onChange((_, record) => {
      setUser(record)
    })
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true)
    setError(null)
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
  const canManage = ROLES_GESTION.includes(rol)

  return { user, loading, error, login, logout, isAuthenticated: pb.authStore.isValid, rol, canManage }
}
