export const PUESTOS_PERSONAL = [
  'Operario/a',
  'Supervisor/a',
  'Encargado/a',
  'Administrativo/a',
  'Gerencia',
] as const

export type PuestoPersonal = (typeof PUESTOS_PERSONAL)[number]
