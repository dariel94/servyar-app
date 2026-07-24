import type { RolUsuario } from '../hooks/useAuth'

// ── Matriz de permisos declarativa ──────────────────────────────────────────
//
// Reemplaza el antiguo `canManage` binario (admin/supervisor/gerencia = true,
// resto = false) por una matriz módulo × acción, para reflejar la matriz de
// roles pedida por el cliente (docs/plan-requerimientos-16-7.md, Fase 1).
// Refinada tras reunión del 21/7:
// - Gerencia = full power.
// - Administración/Personal pierde lo gerencial (costos, control/evaluación
//   de supervisión).
// - Operaciones ve TODO en modo lectura por defecto; la única edición
//   habilitada es servicios, depósito, clientes y los "subitems" de un
//   servicio (uniformes, capacitaciones, visitas, reclamos). No edita
//   horas trabajadas (asistencia/hhee) ni perfiles de empleados (personal).
// - Supervisor ve servicios/asistencia pero no los edita; solo puede crear
//   visitas (opcionalmente asociadas a un reclamo) y pedidos de insumos —
//   sin editar/eliminar nada. Pendiente: módulo mobile dedicado con exactamente
//   esas 2 acciones, y tracking de GPS de los lugares visitados (fuera del
//   alcance de esta matriz de permisos, ver docs/plan-requerimientos-16-7.md).
// - Encargado solo ve/gestiona fichadas de su equipo — rol PROVISORIO: aún no
//   está definido si Encargado tendrá login de escritorio o solo app mobile;
//   si cambia el alcance, puede que este rol se reduzca o se elimine.

export type Modulo =
  | 'personal'
  | 'clientes'
  | 'servicios'
  | 'turnos'
  | 'asistencia'
  | 'alertas'
  | 'licencias'
  | 'evaluaciones'
  | 'hhee'
  | 'novedades'
  | 'liquidaciones'
  | 'costos'
  | 'presupuestos'
  | 'operativos'
  | 'supervision'
  | 'deposito_maquinas'
  | 'deposito_materiales'
  | 'deposito_pedidos'
  | 'deposito_uniformes'
  | 'reclamos'
  | 'usuarios'

export type Accion = 'ver' | 'crear' | 'editar' | 'eliminar' | 'aprobar'

// Grupos de roles reutilizados en la matriz
const GESTION: RolUsuario[] = ['admin', 'gerencia', 'administracion', 'operaciones', 'supervisor']
const GESTION_SIN_SUPERVISOR: RolUsuario[] = ['admin', 'gerencia', 'administracion', 'operaciones']
const ADMINISTRATIVO: RolUsuario[] = ['admin', 'gerencia', 'administracion']
const GERENCIAL: RolUsuario[] = ['admin', 'gerencia']

export const PERMISOS: Record<Modulo, Partial<Record<Accion, RolUsuario[]>>> = {
  // Operaciones no edita perfiles de empleados
  personal: {
    ver: GESTION,
    crear: ADMINISTRATIVO,
    editar: ADMINISTRATIVO,
    eliminar: ADMINISTRATIVO,
  },
  clientes: {
    ver: GESTION_SIN_SUPERVISOR,
    crear: GESTION_SIN_SUPERVISOR,
    editar: GESTION_SIN_SUPERVISOR,
    eliminar: GESTION_SIN_SUPERVISOR,
  },
  // Supervisor ve el detalle pero no puede modificarlo
  servicios: {
    ver: GESTION,
    crear: GESTION_SIN_SUPERVISOR,
    editar: GESTION_SIN_SUPERVISOR,
    eliminar: GESTION_SIN_SUPERVISOR,
  },
  turnos: {
    ver: GESTION,
    crear: GESTION_SIN_SUPERVISOR,
    editar: GESTION_SIN_SUPERVISOR,
    eliminar: GESTION_SIN_SUPERVISOR,
  },
  // Operaciones y Supervisor ven horas fichadas pero no las editan;
  // Encargado y Operario fichan (crear) — Encargado por su equipo, Operario para sí mismo
  asistencia: {
    ver: [...GESTION, 'encargado'],
    crear: ['admin', 'gerencia', 'administracion', 'encargado', 'operario'],
    editar: ADMINISTRATIVO,
    eliminar: ADMINISTRATIVO,
  },
  alertas: {
    ver: GESTION,
  },
  licencias: {
    ver: GESTION,
    crear: ADMINISTRATIVO,
    editar: ADMINISTRATIVO,
    eliminar: ADMINISTRATIVO,
  },
  // "Evaluación de supervisión" es parte gerencial — Administración queda afuera
  evaluaciones: {
    ver: GERENCIAL,
    crear: GERENCIAL,
    editar: GERENCIAL,
    eliminar: GERENCIAL,
  },
  // Fase 8: de registro retrospectivo a solicitud/aprobación. Crear queda
  // abierto a quien puede generar la solicitud (empleado desde la fichada,
  // encargado por su equipo, supervisor a futuro) — aprobar/editar/eliminar
  // se mantiene administrativo, para que quien solicita no se autoapruebe.
  hhee: {
    ver: GESTION,
    crear: [...ADMINISTRATIVO, 'supervisor', 'encargado', 'operario'],
    editar: ADMINISTRATIVO,
    eliminar: ADMINISTRATIVO,
    aprobar: ADMINISTRATIVO,
  },
  novedades: {
    ver: ADMINISTRATIVO,
    crear: ADMINISTRATIVO,
    editar: ADMINISTRATIVO,
    eliminar: ADMINISTRATIVO,
  },
  liquidaciones: {
    ver: ADMINISTRATIVO,
    crear: ADMINISTRATIVO,
    editar: ADMINISTRATIVO,
    eliminar: GERENCIAL,
  },
  // Costos es parte gerencial explícita — Administración queda afuera
  costos: {
    ver: GERENCIAL,
    crear: GERENCIAL,
    editar: GERENCIAL,
    eliminar: GERENCIAL,
  },
  presupuestos: {
    ver: ADMINISTRATIVO,
    crear: ADMINISTRATIVO,
    editar: ADMINISTRATIVO,
    eliminar: GERENCIAL,
    aprobar: GERENCIAL,
  },
  // Operativos no está en la lista explícita de "puede modificar" de
  // Operaciones (servicios/depósito/clientes/subitems) — queda solo lectura
  operativos: {
    ver: GESTION,
    crear: ADMINISTRATIVO,
    editar: ADMINISTRATIVO,
    eliminar: GERENCIAL,
  },
  // Visitas y capacitaciones son "subitems de servicio": Operaciones puede
  // modificarlos. Administración queda afuera ("control y evaluación de
  // supervisión" es parte gerencial). Supervisor solo puede crear (agregar
  // visita/capacitación), nunca editar/eliminar las de otros.
  supervision: {
    ver: ['admin', 'gerencia', 'operaciones', 'supervisor'],
    crear: ['admin', 'gerencia', 'operaciones', 'supervisor'],
    editar: ['admin', 'gerencia', 'operaciones'],
    eliminar: ['admin', 'gerencia', 'operaciones'],
  },
  deposito_maquinas: {
    ver: GESTION,
    crear: GESTION_SIN_SUPERVISOR,
    editar: GESTION_SIN_SUPERVISOR,
    eliminar: GESTION_SIN_SUPERVISOR,
  },
  deposito_materiales: {
    ver: GESTION,
    crear: GESTION_SIN_SUPERVISOR,
    editar: GESTION_SIN_SUPERVISOR,
    eliminar: GESTION_SIN_SUPERVISOR,
  },
  // Supervisor puede crear pedidos de insumos, pero no aprobarlos
  deposito_pedidos: {
    ver: GESTION,
    crear: GESTION,
    aprobar: ADMINISTRATIVO,
  },
  deposito_uniformes: {
    ver: GESTION,
    crear: GESTION_SIN_SUPERVISOR,
    editar: GESTION_SIN_SUPERVISOR,
    eliminar: GESTION_SIN_SUPERVISOR,
  },
  // Módulo todavía no construido (Fase 6) — permiso ya decidido en reunión
  // 21/7: es un "subitem de servicio" (Operaciones puede modificarlo) y el
  // Supervisor puede crearlo al registrar una visita ("relacionarla con un
  // reclamo").
  reclamos: {
    ver: GESTION,
    crear: ['admin', 'gerencia', 'administracion', 'operaciones', 'supervisor'],
    editar: GESTION_SIN_SUPERVISOR,
    eliminar: GESTION_SIN_SUPERVISOR,
  },
  usuarios: {
    ver: ['admin'],
    crear: ['admin'],
    editar: ['admin'],
    eliminar: ['admin'],
  },
}

export function can(rol: RolUsuario, modulo: Modulo, accion: Accion): boolean {
  return PERMISOS[modulo]?.[accion]?.includes(rol) ?? false
}
