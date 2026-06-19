 Módulo Servicios — Documentación técnica

  1. Descripción general

  El módulo Servicios gestiona los contratos de prestación de servicios que Servyar SA mantiene con sus clientes. Cada "Servicio" representa un contrato operativo: puede ser una tarea   puntual (una vez) o un acuerdo recurrente de largo plazo (limpieza, vigilancia, etc.). Centraliza toda la información operativa: cliente, localización física, dotación de personal
  por turno, fechas de vigencia, supervisor responsable, contacto del sitio y restricciones de ingreso de empleados.

  Desde el detalle de un servicio se accede a submódulos: asignaciones de empleados, fichadas (asistencia), visitas de supervisión y costos.

  ---
  2. Modelo de datos

  Tipo Servicio (TypeScript)

  ┌────────────────────────────────────────┬─────────────────────┬───────────────────────────────────────────────────────────┐
  │                 Campo                  │        Tipo         │                        Descripción                        │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ nombre                                 │ string              │ Nombre descriptivo. Requerido.                            │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ cliente                                │ string              │ ID de la colección clientes (relación).                   │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ localizacion                           │ string              │ ID de la colección localizaciones (relación).             │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ nombre_cliente                         │ string              │ Desnormalización de razon_social al guardar.              │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ nombre_localizacion                    │ string              │ Desnormalización de nombre de la localización al guardar. │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ tipo                                   │ TipoServicio        │ 'una_vez' | 'recurrente'                                  │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ estado                                 │ EstadoServicio      │ 'activo' | 'suspendido' | 'finalizado'                    │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ turnos_vendidos                        │ number              │ Cantidad de turnos contratados.                           │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ cantidad_personal                      │ number              │ Total de personas planificadas.                           │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ personal_manana/tarde/noche            │ number              │ Desglose de personal por turno.                           │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ fecha_inicio / fecha_fin               │ string              │ Vigencia del contrato (ISO date).                         │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ presente_fin_anio                      │ boolean             │ Si incluye presente de fin de año.                        │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ supervisor                             │ string              │ ID de empleado con puesto Supervisor/a activo.            │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ supervisor_nombre                      │ string              │ Desnormalización del nombre del supervisor.               │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ intendente                             │ string              │ Nombre del encargado del sitio físico.                    │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ intendente_telefono / intendente_email │ string              │ Contacto del encargado.                                   │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ empleados_prohibidos                   │ EmpleadoProhibido[] │ Lista JSON de empleados con ingreso restringido.          │
  ├────────────────────────────────────────┼─────────────────────┼───────────────────────────────────────────────────────────┤
  │ observaciones                          │ string              │ Notas libres.                                             │
  └────────────────────────────────────────┴─────────────────────┴───────────────────────────────────────────────────────────┘

  EmpleadoProhibido: { empleado_id, nombre, motivo }

  Conformidad (visitas): 'conforme' | 'observaciones' | 'no_conforme'

  ---
  3. Capa de API (api.ts)

  ┌───────────────────────┬─────────────────────────┬──────────────────────────────────────────────────────────────────────────────────────────────────┐
  │        Función        │       Parámetros        │                                             Qué hace                                             │
  ├───────────────────────┼─────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ getServicios          │ search?: string         │ Lista todos los servicios. Filtra por nombre o nombre_cliente si se pasa search. Orden -created. │
  ├───────────────────────┼─────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ getServicio           │ id: string              │ Trae un servicio por ID.                                                                         │
  ├───────────────────────┼─────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ getServiciosByCliente │ clienteId: string       │ Lista los servicios de un cliente.                                                               │
  ├───────────────────────┼─────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ createServicio        │ data: Partial<Servicio> │ Crea un servicio nuevo (JSON, sin FormData).                                                     │
  ├───────────────────────┼─────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ updateServicio        │ id, data                │ Actualiza un servicio.                                                                           │
  ├───────────────────────┼─────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ deleteServicio        │ id: string              │ Elimina un servicio.                                                                             │
  └───────────────────────┴─────────────────────────┴──────────────────────────────────────────────────────────────────────────────────────────────────┘

  ---
  4. Hooks de React Query (useServicios.ts)

  ┌──────────────────────────────────┬────────────────────────────────────────────────┬───────────────────────────────┐
  │               Hook               │                   Propósito                    │           Invalida            │
  ├──────────────────────────────────┼────────────────────────────────────────────────┼───────────────────────────────┤
  │ useServicios(search?)            │ Lista todos los servicios con filtro opcional. │ —                             │
  ├──────────────────────────────────┼────────────────────────────────────────────────┼───────────────────────────────┤
  │ useServicio(id)                  │ Trae un servicio por ID.                       │ —                             │
  ├──────────────────────────────────┼────────────────────────────────────────────────┼───────────────────────────────┤
  │ useServiciosByCliente(clienteId) │ Lista servicios de un cliente.                 │ —                             │
  ├──────────────────────────────────┼────────────────────────────────────────────────┼───────────────────────────────┤
  │ useCreateServicio()              │ Mutación de creación.                          │ ['servicios'] (toda la caché) │
  ├──────────────────────────────────┼────────────────────────────────────────────────┼───────────────────────────────┤
  │ useUpdateServicio(id)            │ Mutación de actualización.                     │ ['servicios']                 │
  ├──────────────────────────────────┼────────────────────────────────────────────────┼───────────────────────────────┤
  │ useDeleteServicio()              │ Mutación de eliminación.                       │ ['servicios']                 │
  └──────────────────────────────────┴────────────────────────────────────────────────┴───────────────────────────────┘

  ---
  5. Páginas

  ServiciosPage — /servicios

  Vista bifurcada por rol:

  - Operario: solo ve sus servicios asignados (filtrados por asignaciones activas del empleado vinculado a su cuenta). Sin buscador, sin botón de crear.
  - Admin / Supervisor / Gerencia: barra de búsqueda sticky, filtros de estado (chips con contadores), lista de ServicioCard con datos de dotación, FAB + para crear.

  ---
  ServicioFormPage — /servicios/nuevo y /servicios/:id/editar

  Formulario completo de alta/edición. Secciones:

  1. Identificación: nombre.
  2. Cliente y localización: selects encadenados (al cambiar el cliente, la localización se resetea y recarga filtrada).
  3. Tipo y estado: recurrente/una vez, activo/suspendido/finalizado.
  4. Dotación: turnos vendidos, total personal, desglose por turno.
  5. Vigencia: fecha de inicio/fin + checkbox "Presente de fin de año".
  6. Equipo: select de supervisor (empleados con puesto Supervisor/a activos).
  7. Contacto del sitio: intendente, teléfono, email.
  8. Ingreso prohibido: lista dinámica de empleados restringidos con motivo (agregar/eliminar).
  9. Observaciones.
  10. Eliminar (solo en edición): con confirmación en dos pasos.

  Al crear, navega al detalle del nuevo servicio. Al editar, regresa al detalle.

  ---
  ServicioDetailPage — /servicios/:id

  Cabecera fija con botón volver, nombre del servicio y lápiz de editar (oculto para operarios). Header con métricas rápidas (tipo, personal, turnos). Cinco pestañas:

  ┌──────────────┬──────────────────────────────────────────────────────────────────────────────┐
  │     Tab      │                                  Contenido                                   │
  ├──────────────┼──────────────────────────────────────────────────────────────────────────────┤
  │ asignaciones │ AsignacionesTab                                                              │
  ├──────────────┼──────────────────────────────────────────────────────────────────────────────┤
  │ costos       │ CostosTab                                                                    │
  ├──────────────┼──────────────────────────────────────────────────────────────────────────────┤
  │ fichadas     │ FichadasServicioTab — rango de fechas configurable, listado agrupado por día │
  ├──────────────┼──────────────────────────────────────────────────────────────────────────────┤
  │ info         │ Todos los datos del servicio + acciones de estado (solo no-operarios)        │
  ├──────────────┼──────────────────────────────────────────────────────────────────────────────┤
  │ visitas      │ VisitasTab                                                                   │
  └──────────────┴──────────────────────────────────────────────────────────────────────────────┘

  Transiciones de estado disponibles desde la pestaña Info:

  ┌───────────────┬──────────────────────┐
  │ Estado actual │       Acciones       │
  ├───────────────┼──────────────────────┤
  │ activo        │ Suspender, Finalizar │
  ├───────────────┼──────────────────────┤
  │ suspendido    │ Reactivar, Finalizar │
  ├───────────────┼──────────────────────┤
  │ finalizado    │ Reactivar            │
  └───────────────┴──────────────────────┘

  ---
  6. Componentes

  ServicioCard

  Props: servicio, operarios?: string[], asignados?: number.

  Muestra nombre, cliente, localización, tipo, fechas, badge de estado y sub-componente PersonalBadge. El badge de personal muestra en verde si la dotación está completa (asignados >=   cantidad_personal), en teal si hay asignados pero incompletos, en gris si nadie está asignado. Si hay 1 o 2 asignados, muestra sus nombres; de lo contrario, "N asignados". Toda la
  tarjeta es un link a /servicios/:id.

  ---
  VisitasTab

  Props: servicioId: string.

  - Solo canManage: botón "Registrar visita", formulario desplegable (fecha, conformidad, responsable, observaciones) y botón de eliminar con confirmación inline.
  - Todos: lista de visitas ordenada por fecha descendente, con dot de color por conformidad, badge, responsable y observaciones.
  - Usa requestKey: 'visitas-${servicioId}' en la query de PocketBase para cancelar requests duplicados en StrictMode.

  ---
  7. Flujo completo de usuario (admin)

  1. Entra a /servicios → ve la lista con buscador y filtros de estado.
  2. Toca una tarjeta → llega al detalle (ServicioDetailPage), pestaña Asignaciones por defecto.
  3. Pestaña Información → puede cambiar el estado (suspender/finalizar/reactivar) con confirmación.
  4. Toca el lápiz → ServicioFormPage en modo edición → guarda → regresa al detalle.
  5. Pestaña Visitas → registra una visita con conformidad y observaciones.
  6. Vuelve a la lista → FAB + → crea un nuevo servicio → queda en el detalle del nuevo servicio.

  ---
  8. Notas técnicas relevantes

  Desnormalización de nombres: El formulario calcula nombre_cliente, nombre_localizacion y supervisor_nombre en el cliente al momento del submit y los guarda como texto. Evita joins
  en las queries de lista, pero los datos quedan "congelados" al momento del guardado — si cambia el nombre del cliente o el supervisor, los servicios existentes no se actualizan.

  Campos fuera del schema de PocketBase: personal_manana/tarde/noche, supervisor, supervisor_nombre, intendente* y empleados_prohibidos existen en el tipo TypeScript y el formulario
  pero no están declarados como campos en pb_schema.json. PocketBase los acepta y almacena igualmente (sin validación de tipo en el backend).

  Encadenamiento cliente → localización: El select de localización se maneja con estado controlado y se deshabilita hasta elegir cliente. En modo edición, un useEffect que escucha
  servicio?.id sincroniza los selects sin sobrescribir cambios del usuario.

  Conteo de asignados en la lista: Se calculan dos estructuras separadas via useMemo: una con conteos exactos (desde asignaciones) y otra con nombres de empleados (cruzando con
  useEmpleados). ServicioCard usa la primera para lógica de estado y la segunda solo para mostrar nombres cuando hay 1 o 2 asignados.

  Confirmaciones en dos pasos: Cambio de estado del servicio, eliminación del servicio y eliminación de visitas usan el mismo patrón: un estado local que muestra un banner de
  confirmación inline (sin modales nativos), consistente con el diseño mobile-first.
