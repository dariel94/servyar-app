import { pb } from '../../../lib/pocketbase'
import type { Herramienta } from './types'

export const getHerramientasByServicio = (servicioId: string) =>
  pb.collection('herramientas').getFullList<Herramienta>({
    filter: `servicio = "${servicioId}"`,
    sort: 'nombre,codigo',
    expand: 'servicio',
  })

export const createHerramienta = (data: Partial<Herramienta>) =>
  pb.collection('herramientas').create<Herramienta>(data)

export const updateHerramienta = (id: string, data: Partial<Herramienta>) =>
  pb.collection('herramientas').update<Herramienta>(id, data)

export const deleteHerramienta = (id: string) =>
  pb.collection('herramientas').delete(id)
