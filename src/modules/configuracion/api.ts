import { pb } from '../../lib/pocketbase'
import type { ConfiguracionSistema } from './types'

// `configuracion_sistema` es una colección "singleton": siempre hay a lo sumo
// un registro. Si todavía no existe, se crea vacío la primera vez que se pide.
export async function getConfiguracion(): Promise<ConfiguracionSistema> {
  try {
    return await pb.collection('configuracion_sistema').getFirstListItem<ConfiguracionSistema>('')
  } catch {
    return pb.collection('configuracion_sistema').create<ConfiguracionSistema>({ ips_permitidas: '' })
  }
}

export async function updateConfiguracion(id: string, ips_permitidas: string) {
  return pb.collection('configuracion_sistema').update<ConfiguracionSistema>(id, { ips_permitidas })
}
