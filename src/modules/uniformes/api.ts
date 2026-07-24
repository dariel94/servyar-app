import { pb } from '../../lib/pocketbase'
import type { Uniforme } from './types'

export const getUniformesByEmpleado = (empleadoId: string) =>
  pb.collection('uniformes').getFullList<Uniforme>({
    filter: `empleado = '${empleadoId}'`,
    sort:   'tipo',
  })

// Todos los uniformes (todas las empresas/empleados) — usado por la página
// top-level /uniformes y por el cómputo de alertas de renovación (Fase 6).
export const getAllUniformes = () =>
  pb.collection('uniformes').getFullList<Uniforme>({
    sort:   '-fecha_entrega',
    expand: 'empleado,servicio',
  })

export const createUniforme = (data: Partial<Uniforme>) =>
  pb.collection('uniformes').create<Uniforme>(data)

export const updateUniforme = (id: string, data: Partial<Uniforme>) =>
  pb.collection('uniformes').update<Uniforme>(id, data)

export const deleteUniforme = (id: string) =>
  pb.collection('uniformes').delete(id)
