import { pb } from '../../lib/pocketbase'
import type { Usuario } from './types'
// SECURITY: sanitize free-text inputs before embedding in PocketBase filter strings
import { escapePbString, sanitizeSearchTerm } from '../../utils/sanitize'

export async function getUsuarios(search?: string): Promise<Usuario[]> {
  // SECURITY: escape user-supplied search term to prevent PocketBase filter injection
  const safe   = search ? escapePbString(sanitizeSearchTerm(search)) : ''
  const filter = safe
    ? `name ~ "${safe}" || email ~ "${safe}"`
    : undefined
  return pb.collection('users').getFullList<Usuario>({
    sort: 'name',
    filter,
    requestKey: null,
  })
}

export async function getUsuario(id: string): Promise<Usuario> {
  return pb.collection('users').getOne<Usuario>(id)
}

export interface CreateUsuarioData {
  email: string
  name: string
  rol: string
  password: string
  passwordConfirm: string
}

export async function createUsuario(data: CreateUsuarioData): Promise<Usuario> {
  return pb.collection('users').create<Usuario>({
    ...data,
    emailVisibility: true,
    verified: true,   // admin crea cuentas directamente, no hay flujo de verificación por email
  })
}

export interface UpdateUsuarioData {
  name?: string
  email?: string
  rol?: string
  password?: string
  passwordConfirm?: string
}

export async function updateUsuario(id: string, data: UpdateUsuarioData): Promise<Usuario> {
  const payload: Record<string, unknown> = {}
  if (data.name    !== undefined) payload.name  = data.name
  if (data.email   !== undefined) payload.email = data.email
  if (data.rol     !== undefined) payload.rol   = data.rol
  if (data.password) {
    payload.password        = data.password
    payload.passwordConfirm = data.passwordConfirm
  }
  return pb.collection('users').update<Usuario>(id, payload)
}
