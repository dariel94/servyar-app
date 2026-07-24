import type { RecordModel } from 'pocketbase'
import type { RolUsuario } from '../../hooks/useAuth'

export type { RolUsuario }

export const ROL_LABELS: Record<RolUsuario, string> = {
  admin:          'Administrador',
  gerencia:       'Gerencia',
  administracion: 'Administración',
  operaciones:    'Operaciones',
  supervisor:     'Supervisor',
  encargado:      'Encargado',
  operario:       'Operario',
}

export const ROL_COLORS: Record<RolUsuario, string> = {
  admin:          'bg-rose-100 text-rose-700',
  gerencia:       'bg-violet-100 text-violet-700',
  administracion: 'bg-blue-100 text-blue-700',
  operaciones:    'bg-teal-100 text-teal-700',
  supervisor:     'bg-amber-100 text-amber-700',
  encargado:      'bg-orange-100 text-orange-700',
  operario:       'bg-slate-100 text-slate-600',
}

export interface Usuario extends RecordModel {
  email: string
  emailVisibility: boolean
  name: string
  rol: RolUsuario
  verified: boolean
  avatar: string
}
