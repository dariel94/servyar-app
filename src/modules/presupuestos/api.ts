import { pb } from '../../lib/pocketbase'
import type { Presupuesto } from './types'

export function getPresupuestos() {
  return pb.collection('presupuestos').getFullList<Presupuesto>({
    sort:       '-fecha',
    expand:     'cliente',
    requestKey: 'presupuestos-list',
  })
}

export function getPresupuesto(id: string) {
  return pb.collection('presupuestos').getOne<Presupuesto>(id, {
    expand: 'cliente',
  })
}

export function createPresupuesto(data: Partial<Presupuesto>) {
  return pb.collection('presupuestos').create<Presupuesto>(data)
}

export function updatePresupuesto(id: string, data: Partial<Presupuesto>) {
  return pb.collection('presupuestos').update<Presupuesto>(id, data)
}

export function deletePresupuesto(id: string) {
  return pb.collection('presupuestos').delete(id)
}
