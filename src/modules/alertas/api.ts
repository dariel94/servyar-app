import { pb } from '../../lib/pocketbase'
import { sanitizeDate } from '../../utils/sanitize'
import type { RecordModel } from 'pocketbase'
import type { TipoAlerta, SeveridadAlerta } from './types'

// Alertas generadas server-side por pocketbase/pb_hooks/ausentismo.pb.js
// (Fase 5) — únicas persistidas hoy; el resto de las alertas del módulo
// siguen siendo 100% computadas en el frontend (ver Sistemaalertas.md).
export interface AlertaSistema extends RecordModel {
  tipo:        TipoAlerta
  severidad:   SeveridadAlerta
  titulo:      string
  descripcion: string
  empleado:    string
  servicio:    string
  fecha:       string
}

export function getAlertasSistemaHoy(): Promise<AlertaSistema[]> {
  const hoy = sanitizeDate(new Date().toISOString().slice(0, 10))
  return pb.collection('alertas_sistema').getFullList<AlertaSistema>({
    filter: `fecha = "${hoy}"`,
    sort: '-created',
    requestKey: null,
  })
}
