import { pb } from '../../../lib/pocketbase'
import type { Uniforme } from './types'

export const getUniformesByEmpleado = (empleadoId: string) =>
  pb.collection('uniformes').getFullList<Uniforme>({
    filter: `empleado = '${empleadoId}'`,
    sort:   'tipo',
  })

export const createUniforme = (data: Partial<Uniforme>) =>
  pb.collection('uniformes').create<Uniforme>(data)

export const updateUniforme = (id: string, data: Partial<Uniforme>) =>
  pb.collection('uniformes').update<Uniforme>(id, data)

export const deleteUniforme = (id: string) =>
  pb.collection('uniformes').delete(id)
