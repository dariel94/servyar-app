import { pb } from '../../lib/pocketbase'
import type { Cliente, Localizacion } from './types'

// ── Clientes ─────────────────────────────────────────────────────────────────

export async function getClientes(search = '') {
  const filter = search
    ? `razon_social ~ "${search}" || nombre_fantasia ~ "${search}"`
    : ''
  return pb.collection('clientes').getFullList<Cliente>({
    sort: 'razon_social',
    filter,
  })
}

export async function getCliente(id: string) {
  return pb.collection('clientes').getOne<Cliente>(id)
}

export async function createCliente(data: Partial<Cliente>) {
  return pb.collection('clientes').create<Cliente>(data)
}

export async function updateCliente(id: string, data: Partial<Cliente>) {
  return pb.collection('clientes').update<Cliente>(id, data)
}

export async function deleteCliente(id: string) {
  return pb.collection('clientes').delete(id)
}

// ── Localizaciones ────────────────────────────────────────────────────────────

export async function getLocalizaciones(clienteId: string) {
  return pb.collection('localizaciones').getFullList<Localizacion>({
    filter: `cliente = "${clienteId}"`,
    sort: 'nombre',
  })
}

export async function createLocalizacion(data: Partial<Localizacion>) {
  return pb.collection('localizaciones').create<Localizacion>(data)
}

export async function updateLocalizacion(id: string, data: Partial<Localizacion>) {
  return pb.collection('localizaciones').update<Localizacion>(id, data)
}

export async function deleteLocalizacion(id: string) {
  return pb.collection('localizaciones').delete(id)
}
