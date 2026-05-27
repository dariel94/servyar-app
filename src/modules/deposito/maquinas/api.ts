import { pb } from '../../../lib/pocketbase'
import type { Maquina, Mantenimiento, NuevoMantenimiento } from './types'

// ── Máquinas ──────────────────────────────────────────────────────────────────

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

// ── Mantenimientos ────────────────────────────────────────────────────────────

export const getMantenimientosByMaquina = (maquinaId: string) =>
  pb.collection('mantenimientos_maquinas').getFullList<Mantenimiento>({
    filter:     `maquina = "${maquinaId}"`,
    sort:       '-fecha',
    requestKey: null,
  })

export const createMantenimiento = (data: NuevoMantenimiento) =>
  pb.collection('mantenimientos_maquinas').create<Mantenimiento>(data)

export const updateMantenimiento = (id: string, data: Partial<NuevoMantenimiento>) =>
  pb.collection('mantenimientos_maquinas').update<Mantenimiento>(id, data)

export const deleteMantenimiento = (id: string) =>
  pb.collection('mantenimientos_maquinas').delete(id)
