import { pb } from '../../../lib/pocketbase'
import type { Material, MovimientoMaterial, PedidoMaterial } from './types'

/* ── Materiales ── */
export const getMateriales = () =>
  pb.collection('materiales').getFullList<Material>({ sort: 'nombre', expand: 'servicio' })

export const getMaterialesByServicio = (servicioId: string) =>
  pb.collection('materiales').getFullList<Material>({
    filter: `servicio = "${servicioId}"`,
    sort: 'nombre',
    expand: 'servicio',
  })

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

export async function createPedido(data: Partial<PedidoMaterial>, foto?: File | null) {
  const record = await pb.collection('pedidos_materiales').create<PedidoMaterial>(data)
  if (foto?.size) {
    const fd = new FormData(); fd.append('foto', foto)
    return pb.collection('pedidos_materiales').update<PedidoMaterial>(record.id, fd)
  }
  return record
}

export const updatePedido = (id: string, data: Partial<PedidoMaterial>) =>
  pb.collection('pedidos_materiales').update<PedidoMaterial>(id, data)

export const deletePedido = (id: string) =>
  pb.collection('pedidos_materiales').delete(id)

export const getPedidoFotoUrl = (p: PedidoMaterial) =>
  p.foto ? pb.files.getURL(p, p.foto) : null

/* ── Movimientos de stock ── */
export const getMovimientosMateriales = (servicioId: string) =>
  pb.collection('movimientos_materiales').getFullList<MovimientoMaterial>({
    filter: `servicio = "${servicioId}"`,
    sort: '-fecha,-created',
    expand: 'material,servicio',
  })

export async function createMovimientoMaterial(data: Partial<MovimientoMaterial>) {
  const material = await pb.collection('materiales').getOne<Material>(String(data.material))
  const cantidad = Number(data.cantidad ?? 0)
  if (!Number.isFinite(cantidad) || cantidad <= 0) {
    throw new Error('La cantidad debe ser mayor a cero.')
  }
  const suma = data.tipo === 'entrada' || data.tipo === 'devolucion'
  const stockAnterior = Number(material.stock_actual ?? 0)
  if (!suma && cantidad > stockAnterior) {
    throw new Error(`Stock insuficiente. Disponible: ${stockAnterior}.`)
  }
  const movimiento = await pb.collection('movimientos_materiales').create<MovimientoMaterial>(data)
  const stock_actual = stockAnterior + (suma ? cantidad : -cantidad)
  await pb.collection('materiales').update(material.id, { stock_actual })
  return movimiento
}
