import type { RecordModel } from 'pocketbase'

export type RolUsuario = 'admin' | 'supervisor' | 'gerencia' | 'operario'

export const ROL_LABELS: Record<RolUsuario, string> = {
  admin:      'Administrador',
  gerencia:   'Gerencia',
  supervisor: 'Supervisor',
  operario:   'Operario',
}

export const ROL_COLORS: Record<RolUsuario, string> = {
  admin:      'bg-rose-100 text-rose-700',
  gerencia:   'bg-violet-100 text-violet-700',
  supervisor: 'bg-amber-100 text-amber-700',
  operario:   'bg-slate-100 text-slate-600',
}

export interface Usuario extends RecordModel {
  email: string
  emailVisibility: boolean
  name: string
  rol: RolUsuario
  verified: boolean
  avatar: string
}
