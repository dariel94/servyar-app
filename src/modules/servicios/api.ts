import { pb } from '../../lib/pocketbase'
import type { Servicio } from './types'

export async function getServicios(search = '') {
  const filter = search
    ? `nombre ~ "${search}" || nombre_cliente ~ "${search}"`
    : ''
  return pb.collection('servicios').getFullList<Servicio>({
    sort: '-created',
    filter,
  })
}

export async function getServicio(id: string) {
  return pb.collection('servicios').getOne<Servicio>(id)
}

export async function getServiciosByCliente(clienteId: string) {
  return pb.collection('servicios').getFullList<Servicio>({
    filter: `cliente = "${clienteId}"`,
    sort:   '-created',
  })
}

export async function createServicio(data: Partial<Servicio>) {
  return pb.collection('servicios').create<Servicio>(data)
}

export async function updateServicio(id: string, data: Partial<Servicio>) {
  return pb.collection('servicios').update<Servicio>(id, data)
}

export async function deleteServicio(id: string) {
  return pb.collection('servicios').delete(id)
}
