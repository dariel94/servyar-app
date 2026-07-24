import { pb } from '../../lib/pocketbase'
import type { Empleado, Documento } from './types'
// SECURITY: sanitize free-text inputs before embedding in PocketBase filter strings
import { escapePbString, sanitizeSearchTerm } from '../../utils/sanitize'

// ── Empleados ────────────────────────────────────────────────────────────────

export async function getEmpleados(search = '') {
  // SECURITY: strip filter-operator characters from user-supplied search, then
  // escape any remaining special characters to prevent PocketBase filter injection.
  const safe   = escapePbString(sanitizeSearchTerm(search))
  const filter = safe
    ? `nombre ~ "${safe}" || apellido ~ "${safe}" || dni ~ "${safe}"`
    : ''
  return pb.collection('empleados').getFullList<Empleado>({
    sort: 'apellido,nombre',
    filter,
  })
}

export async function getEmpleado(id: string) {
  return pb.collection('empleados').getOne<Empleado>(id)
}

function splitFormData(data: FormData) {
  const foto = data.get('foto') as File | null
  const body: Record<string, unknown> = {}
  for (const [key, value] of data.entries()) {
    if (key !== 'foto') body[key] = value
  }
  return { body, foto: foto?.size ? foto : null }
}

export async function createEmpleado(data: FormData) {
  const { body, foto } = splitFormData(data)
  let record = await pb.collection('empleados').create<Empleado>(body)
  if (foto) {
    const fd = new FormData()
    fd.append('foto', foto)
    record = await pb.collection('empleados').update<Empleado>(record.id, fd)
  }
  return record
}

export async function updateEmpleado(id: string, data: FormData) {
  const { body, foto } = splitFormData(data)
  let record = await pb.collection('empleados').update<Empleado>(id, body)
  if (foto) {
    const fd = new FormData()
    fd.append('foto', foto)
    record = await pb.collection('empleados').update<Empleado>(id, fd)
  }
  return record
}

export async function deleteEmpleado(id: string) {
  return pb.collection('empleados').delete(id)
}

export async function linkUsuarioEmpleado(empleadoId: string, usuarioId: string | null) {
  return pb.collection('empleados').update<Empleado>(empleadoId, {
    usuario: usuarioId ?? '',
  })
}

export async function getEmpleadoByUsuario(usuarioId: string): Promise<Empleado | null> {
  try {
    return await pb.collection('empleados').getFirstListItem<Empleado>(
      `usuario = "${usuarioId}"`,
    )
  } catch {
    return null
  }
}

/**
 * Empleados a cargo de un Encargado: los que tienen un turno activo en
 * algún servicio cuyo Servicio.encargado es este empleado (Fase 4 — fichar
 * por otro). El encargado de un empleado se deriva siempre del servicio, no
 * se guarda en el propio Empleado (ver docs/plan-requerimientos-16-7.md Fase 3/4).
 */
export async function getEmpleadosACargo(encargadoEmpleadoId: string): Promise<Empleado[]> {
  const servicios = await pb.collection('servicios').getFullList<{ id: string }>({
    filter: `encargado = "${escapePbString(encargadoEmpleadoId)}"`,
    fields: 'id',
  })
  if (servicios.length === 0) return []

  const filtroServicios = servicios.map(s => `servicio = "${s.id}"`).join(' || ')
  const turnos = await pb.collection('turnos').getFullList<{ empleado: string }>({
    filter: `activa = true && (${filtroServicios})`,
    fields: 'empleado',
  })
  const empleadoIds = [...new Set(turnos.map(a => a.empleado))]
  if (empleadoIds.length === 0) return []

  const filtroEmpleados = empleadoIds.map(id => `id = "${id}"`).join(' || ')
  return pb.collection('empleados').getFullList<Empleado>({
    filter: filtroEmpleados,
    sort: 'apellido,nombre',
  })
}

export function getFotoUrl(empleado: Empleado) {
  if (!empleado.foto) return null
  return pb.files.getURL(empleado, empleado.foto, { thumb: '100x100' })
}

// ── Documentos ───────────────────────────────────────────────────────────────

export async function getDocumentos(empleadoId: string) {
  return pb.collection('documentos').getFullList<Documento>({
    filter: `empleado = "${empleadoId}"`,
    sort: '-created',
  })
}

export async function createDocumento(data: FormData) {
  for (const [key, value] of [...data.entries()]) {
    if (value instanceof File && value.size === 0) data.delete(key)
    else if (value === '') data.delete(key)
  }
  return pb.collection('documentos').create<Documento>(data)
}

export async function deleteDocumento(id: string) {
  return pb.collection('documentos').delete(id)
}

export function getArchivoUrl(doc: Documento) {
  if (!doc.archivo) return null
  return pb.files.getURL(doc, doc.archivo)
}
