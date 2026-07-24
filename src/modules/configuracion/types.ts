import type { RecordModel } from 'pocketbase'

export interface ConfiguracionSistema extends RecordModel {
  ips_permitidas: string
}
