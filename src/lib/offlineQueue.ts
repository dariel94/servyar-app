import Dexie, { type Table } from 'dexie'
import type { CreateFichadaData } from '../modules/asistencia/api'

export interface FichadaPendiente extends CreateFichadaData {
  localId: string
  encoladaEn: string // ISO — solo informativo, no se envía a PocketBase
}

class OfflineDB extends Dexie {
  fichadasPendientes!: Table<FichadaPendiente, string>

  constructor() {
    super('servyar-offline')
    this.version(1).stores({
      fichadasPendientes: 'localId',
    })
  }
}

export const offlineDb = new OfflineDB()

export async function encolarFichada(data: CreateFichadaData): Promise<void> {
  await offlineDb.fichadasPendientes.add({
    ...data,
    localId: crypto.randomUUID(),
    encoladaEn: new Date().toISOString(),
  })
}

export function getFichadasPendientes(): Promise<FichadaPendiente[]> {
  return offlineDb.fichadasPendientes.toArray()
}

export function eliminarFichadaPendiente(localId: string): Promise<void> {
  return offlineDb.fichadasPendientes.delete(localId)
}

export function contarFichadasPendientes(): Promise<number> {
  return offlineDb.fichadasPendientes.count()
}
