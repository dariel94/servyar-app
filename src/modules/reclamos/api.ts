import { pb } from '../../lib/pocketbase'
// SECURITY: escape caller-controlled values interpolated into PocketBase filter strings
import { escapePbString } from '../../utils/sanitize'
import type { Reclamo, NuevoReclamo } from './types'

export async function getReclamos(): Promise<Reclamo[]> {
  return pb.collection('reclamos').getFullList<Reclamo>({
    sort:       '-fecha',
    expand:     'cliente,servicio',
    requestKey: null,
  })
}

export async function getReclamosByServicio(servicioId: string): Promise<Reclamo[]> {
  return pb.collection('reclamos').getFullList<Reclamo>({
    filter:     `servicio = "${escapePbString(servicioId)}"`,
    sort:       '-fecha',
    expand:     'cliente,servicio',
    requestKey: null,
  })
}

export async function createReclamo(data: NuevoReclamo): Promise<Reclamo> {
  return pb.collection('reclamos').create<Reclamo>(data)
}

export async function updateReclamo(id: string, data: Partial<NuevoReclamo>): Promise<Reclamo> {
  return pb.collection('reclamos').update<Reclamo>(id, data)
}

export async function deleteReclamo(id: string): Promise<void> {
  await pb.collection('reclamos').delete(id)
}
