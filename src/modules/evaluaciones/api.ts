import { pb } from '../../lib/pocketbase'
import type { Evaluacion } from './types'

export function getEvaluacionesByEmpleado(empleadoId: string) {
  return pb.collection('evaluaciones').getFullList<Evaluacion>({
    filter: `empleado = "${empleadoId}"`,
    sort:   '-fecha',
    requestKey: `eval-${empleadoId}`,
  })
}

export function createEvaluacion(data: Partial<Evaluacion>) {
  return pb.collection('evaluaciones').create<Evaluacion>(data)
}

export function updateEvaluacion(id: string, data: Partial<Evaluacion>) {
  return pb.collection('evaluaciones').update<Evaluacion>(id, data)
}

export function deleteEvaluacion(id: string) {
  return pb.collection('evaluaciones').delete(id)
}
