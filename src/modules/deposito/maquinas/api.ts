import { pb } from '../../../lib/pocketbase'
import type { Maquina, Mantenimiento, NuevoMantenimiento } from './types'

// ── Máquinas ──────────────────────────────────────────────────────────────────

export const getMaquinas = () =>
  pb.collection('maquinas').getFullList<Maquina>({ sort: 'nombre', expand: 'servicio_actual' })

export const getMaquinasByServicio = (servicioId: string) =>
  pb.collection('maquinas').getFullList<Maquina>({
    filter: `servicio_actual = "${servicioId}"`,
    sort: 'nombre',
    expand: 'servicio_actual',
  })

export const getMaquina = (id: string) =>
  pb.collection('maquinas').getOne<Maquina>(id)

export async function createMaquina(data: Partial<Maquina>, foto?: File | null) {
  const record = await pb.collection('maquinas').create<Maquina>(data)
  if (foto?.size) {
    const fd = new FormData(); fd.append('foto', foto)
    return pb.collection('maquinas').update<Maquina>(record.id, fd)
  }
  return record
}

export async function updateMaquina(id: string, data: Partial<Maquina>, foto?: File | null) {
  const record = await pb.collection('maquinas').update<Maquina>(id, data)
  if (foto?.size) {
    const fd = new FormData(); fd.append('foto', foto)
    return pb.collection('maquinas').update<Maquina>(id, fd)
  }
  return record
}

export const deleteMaquina = (id: string) =>
  pb.collection('maquinas').delete(id)

export const getFotoUrl = (m: Maquina) =>
  m.foto ? pb.files.getURL(m, m.foto, { thumb: '80x80' }) : null

// ── Mantenimientos (también modela traslados entre servicios, Fase 7) ─────────

export const getMantenimientosByMaquina = (maquinaId: string) =>
  pb.collection('mantenimientos_maquinas').getFullList<Mantenimiento>({
    filter:     `maquina = "${maquinaId}"`,
    sort:       '-fecha',
    expand:     'servicio',
    requestKey: null,
  })

// Todos los registros tipo "traslado" (todas las máquinas) — usado para
// derivar "en qué servicio está hoy cada máquina" en MaquinasPage.
export const getUltimosTraslados = () =>
  pb.collection('mantenimientos_maquinas').getFullList<Mantenimiento>({
    filter:     `tipo = "traslado"`,
    sort:       '-fecha',
    expand:     'servicio',
    requestKey: null,
  })

export async function createMantenimiento(data: NuevoMantenimiento) {
  const record = await pb.collection('mantenimientos_maquinas').create<Mantenimiento>(data)
  if (data.tipo === 'traslado' && data.servicio) {
    await pb.collection('maquinas').update(data.maquina, {
      servicio_actual: data.servicio,
      ultimo_servicio: data.servicio,
    })
  }
  return record
}

export const updateMantenimiento = (id: string, data: Partial<NuevoMantenimiento>) =>
  pb.collection('mantenimientos_maquinas').update<Mantenimiento>(id, data)

export const deleteMantenimiento = (id: string) =>
  pb.collection('mantenimientos_maquinas').delete(id)
