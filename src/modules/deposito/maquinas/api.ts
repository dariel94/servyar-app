import { pb } from '../../../lib/pocketbase'
import type { Maquina } from './types'

export const getMaquinas = () =>
  pb.collection('maquinas').getFullList<Maquina>({ sort: 'nombre' })

export const getMaquina = (id: string) =>
  pb.collection('maquinas').getOne<Maquina>(id)

export const createMaquina = (data: Partial<Maquina>) =>
  pb.collection('maquinas').create<Maquina>(data)

export const updateMaquina = (id: string, data: Partial<Maquina>) =>
  pb.collection('maquinas').update<Maquina>(id, data)

export const deleteMaquina = (id: string) =>
  pb.collection('maquinas').delete(id)
