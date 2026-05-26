import { pb } from '../../../lib/pocketbase'
import type { Material, PedidoMaterial } from './types'

/* ── Materiales ── */
export const getMateriales = () =>
  pb.collection('materiales').getFullList<Material>({ sort: 'nombre' })

export const getMaterial = (id: string) =>
  pb.collection('materiales').getOne<Material>(id)

export async function createMaterial(data: Partial<Material>, foto?: File | null) {
  const record = await pb.collection('materiales').create<Material>(data)
  if (foto?.size) {
    const fd = new FormData(); fd.append('foto', foto)
    return pb.collection('materiales').update<Material>(record.id, fd)
  }
  return record
}

export async function updateMaterial(id: string, data: Partial<Material>, foto?: File | null) {
  const record = await pb.collection('materiales').update<Material>(id, data)
  if (foto?.size) {
    const fd = new FormData(); fd.append('foto', foto)
    return pb.collection('materiales').update<Material>(id, fd)
  }
  return record
}

export const deleteMaterial = (id: string) =>
  pb.collection('materiales').delete(id)

export const getFotoUrl = (m: Material) =>
  m.foto ? pb.files.getURL(m, m.foto, { thumb: '80x80' }) : null

/* ── Pedidos ── */
export const getPedidos = () =>
  pb.collection('pedidos_materiales').getFullList<PedidoMaterial>({ sort: '-created' })

export const getPedidosPropios = (userId: string) =>
  pb.collection('pedidos_materiales').getFullList<PedidoMaterial>({
    sort: '-created',
    filter: `solicitante_id = "${userId}"`,
  })

export const getPedido = (id: string) =>
  pb.collection('pedidos_materiales').getOne<PedidoMaterial>(id)

export const createPedido = (data: Partial<PedidoMaterial>) =>
  pb.collection('pedidos_materiales').create<PedidoMaterial>(data)

export const updatePedido = (id: string, data: Partial<PedidoMaterial>) =>
  pb.collection('pedidos_materiales').update<PedidoMaterial>(id, data)

export const deletePedido = (id: string) =>
  pb.collection('pedidos_materiales').delete(id)
