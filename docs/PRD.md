# PRD — Servyar SA

> Documento de Requisitos de Producto. Basado en el código real del repositorio y las colecciones de PocketBase inspeccionadas.
> Versión: 0.1 — Junio 2026

---

## 1. Visión del producto

Servyar SA es una PWA (Progressive Web App) de gestión operativa para una empresa de limpieza y mantenimiento. Permite administrar el ciclo completo del negocio: desde la captación de clientes y la confección de presupuestos, hasta la gestión del personal, los servicios contratados, la supervisión en campo y el control de depósito.

El producto está optimizado para uso **mobile-first** (operarios en campo) con soporte completo de **desktop** para roles administrativos. Funciona como PWA instalable con soporte offline básico via Service Worker.

**Stack:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + PocketBase 0.26 (self-hosted) + React Query v5 + React Router v7.

---

## 2. Usuarios y roles

| Rol | Acceso | Descripción |
|-----|--------|-------------|
| `admin` | Total | Gestión de usuarios, configuración del sistema, acceso a todos los módulos. |
| `gerencia` | Total excepto usuarios | Aprobaciones, presupuestos, operativos, reportes. |
| `supervisor` | Supervisión + Personal + Servicios | Supervisión en campo, visitas, capacitaciones, panel de control operativo. |
| `operario` | Asistencia + Pedidos + Servicios propios + Perfil | Fichadas de entrada/salida con GPS, pedidos de materiales, consulta de servicios asignados. |

**Autenticación:** PocketBase Auth (`pb.authStore`), persistida en `localStorage` bajo la clave `pocketbase_auth`. Protegida por `AuthGuard`, `AdminGuard` y `OperarioGuard` a nivel de rutas.

---

## 3. Módulos del sistema

### 3.1 Personal / Legajos
Gestión del ciclo de vida del empleado: alta, modificación, baja. Cada empleado tiene un legajo digital con múltiples tabs:

- **Información:** datos personales, identificación, situación laboral, cuenta de acceso vinculada.
- **Notas:** observaciones, antecedentes, referencias (campos rich-text).
- **Documentos:** archivos adjuntos con tipo, estado y fecha de vencimiento.
- **Licencias:** períodos de ausencia por tipo con estado de aprobación.
- **Asistencia:** historial de fichadas filtrado por empleado.
- **Uniformes:** entrega y devolución de ropa de trabajo.
- **HHEE:** registro de horas extras con monto.
- **Novedades:** descuentos, adelantos, embargos.
- **Capacitaciones:** historial de capacitaciones en las que participó.
- **Desempeño:** evaluaciones periódicas con puntajes por dimensión.
- **Liquidación:** liquidaciones mensuales con conceptos y montos.

**Colecciones involucradas:** `empleados`, `documentos`, `licencias`, `uniformes`, `hhee`, `novedades`, `evaluaciones`, `liquidaciones`, `capacitaciones`.

### 3.2 Clientes
ABM de empresas clientes con datos comerciales, CUIT, condición de pago, contactos (JSON array) y geolocalización. Cada cliente puede tener múltiples **localizaciones** (sucursales, pisos, depósitos).

**Colecciones:** `clientes`, `localizaciones`.

### 3.3 Servicios
Servicios contratados que relacionan un cliente con una localización. Define el tipo (recurrente / una vez), dotación por turno (mañana/tarde/noche), supervisor asignado, intendente del cliente, vigencia y estado.

Los servicios activos son el eje central del sistema: de ellos dependen asignaciones, asistencias, supervisión y costos.

**Colecciones:** `servicios`, `costos_servicio`.

### 3.4 Asignaciones
Relación muchos-a-muchos entre `empleados` y `servicios` con turno, vigencia y estado activo. Es la fuente de verdad para saber qué operarios trabajan en qué servicio.

Se usa para filtrar asistentes en capacitaciones, calcular dotación en el panel de supervisión, y determinar qué servicios ofrece el selector de fichada al operario.

**Colección:** `asignaciones`.

### 3.5 Asistencia / Fichadas
Sistema de control de presencia con geolocalización obligatoria. El operario registra entrada/salida desde su celular; el sistema captura lat/lng y calcula la distancia al punto del servicio.

La vista admin (`/asistencia`) permite navegar por fecha y ver todas las fichadas agrupadas por empleado, con minimap embebido de cada ubicación.

**Colección:** `asistencias`.

### 3.6 Supervisión / Control
Panel centralizado para supervisores con tres secciones:

- **Panel:** stats en tiempo real (servicios activos, dotación, alertas), lista de servicios con estado de fichadas del día.
- **Visitas:** registro georeferenciado de visitas a clientes con foto opcional.
- **Capacitaciones:** registro de capacitaciones con lista de asistentes.

**Colecciones:** `visitas`, `capacitaciones`.

### 3.7 Alertas
Sistema de alertas automáticas calculadas client-side al cargar la app. Tipos implementados:

| Tipo | Severidad | Lógica |
|------|-----------|--------|
| `preocupacional_vencida` | Crítica | `fecha_vencimiento_preocupacional` < hoy |
| `preocupacional_proxima` | Advertencia | vence en ≤ 30 días |
| `periodo_prueba` | Advertencia | ingreso hace < 90 días, vence en ≤ 30 días |
| `pedido_pendiente` | Info | hay pedidos en estado `pendiente` |
| `licencia_pendiente` | Info | hay licencias en estado `pendiente` |
| `stock_bajo` | Advertencia | `stock_actual ≤ stock_minimo` |
| `ausentismo` | Advertencia | empleados sin fichada de entrada el día anterior |

Las alertas se pueden descartar individualmente (sessionStorage). El conteo de críticas + advertencias se muestra en el header.

### 3.8 Depósito
Gestión de activos físicos:

- **Máquinas:** ABM con estado (operativa / en reparación / baja), número de serie, historial de mantenimientos.
- **Materiales:** inventario con stock actual y mínimo, unidad de medida, foto, pedido habitual.
- **Pedidos:** solicitud de materiales por operarios, flujo de aprobación por gerencia (borrador → pendiente → aprobado/rechazado → despachado → entregado).
- **Uniformes:** ver módulo Personal.

**Colecciones:** `maquinas`, `materiales`, `pedidos_materiales`, `mantenimientos_maquinas`, `uniformes`.

### 3.9 Operativos
Trabajos eventuales (eventos, obras, reemplazos, extras) que no son servicios recurrentes. Tienen cliente, fechas, dotación, monto y estado (planificado → en_curso → finalizado/cancelado). Cada operativo puede tener asignaciones individuales de empleados con horas y monto.

**Colecciones:** `operativos`, `asignaciones_operativo`.

### 3.10 Presupuestos
Confección y seguimiento de propuestas comerciales. Items en JSON con descripción, cantidad y precio unitario. Flujo de estados: borrador → enviado → aprobado/rechazado/vencido.

**Colección:** `presupuestos`.

### 3.11 Perfil
Vista personal del operario/supervisor: datos del empleado vinculado a su cuenta. Acceso desde `/perfil`.

---

## 4. Flujos críticos

### F1: Alta de operario hasta primera fichada
```
Admin crea empleado → Admin crea usuario → Admin vincula usuario a empleado
→ Operario se loguea → App detecta empleado vinculado vía useEmpleadoByUsuario
→ App lista asignaciones activas vía useAsignacionesFichaje
→ Operario presiona Fichar Entrada → GPS captura coords → Registro en asistencias
```

### F2: Ciclo de un servicio recurrente
```
Gerencia crea cliente + localización → Gerencia crea servicio
→ Admin asigna operarios (asignaciones) → Operarios fichan entrada/salida diariamente
→ Supervisor realiza visitas y capacitaciones → Sistema genera alertas automáticas
→ Gerencia revisa costos y liquida personal mensualmente
```

### F3: Detección y resolución de alerta de preocupacional
```
useAlertas detecta fecha_vencimiento_preocupacional próxima
→ Badge en campana del header → Admin navega a /alertas
→ Click en alerta → Redirige al legajo del empleado
→ Admin coordina nuevo examen → Actualiza fecha en EmpleadoFormPage
→ Alerta desaparece automáticamente
```

### F4: Pedido de materiales
```
Operario detecta falta de insumos → Navega a /pedidos/nuevo
→ Selecciona ítems (nombre, cantidad, unidad) → Envía pedido (estado: pendiente)
→ Gerencia ve pedido en /deposito/pedidos → Aprueba o rechaza
→ Operario ve estado actualizado en /pedidos
→ Depósito despacha → Estado: despachado → entregado
```

### F5: Confección y cierre de presupuesto
```
Cliente solicita propuesta → Gerencia navega a /presupuestos/nuevo
→ Selecciona cliente, agrega ítems, calcula total
→ Guarda en borrador → Revisa con dirección → Cambia a enviado
→ Cliente responde: aprobado → Gerencia crea servicio vinculado
  o rechazado/vencido → Cierre del presupuesto
```

---

## 5. Reglas de negocio detectadas en el código

1. **Período de prueba:** 90 días desde `fecha_ingreso`. Alerta cuando restan ≤ 30 días.
2. **Dotación faltante:** `Math.max(0, cantidad_personal - asignados)`. Se muestra en rojo en el panel de supervisión.
3. **Fichada en servicio:** El operario solo puede fichar si tiene asignaciones vigentes hoy (estado activo + fecha_inicio ≤ hoy ≤ fecha_fin, o `presente_fin_anio = true`).
4. **Próximo tipo de fichada:** Si la última fichada fue `entrada`, la próxima debe ser `salida`, y viceversa. Determinado por `useUltimaFichada`.
5. **Licencia vs asignación:** Si un empleado tiene licencia activa hoy (`isHoy(fecha_desde, fecha_hasta)`) y está asignado a un servicio activo, aparece como alerta en el panel de supervisión.
6. **Ausentismo:** Se detecta si el empleado no tiene ninguna fichada de tipo `entrada` el día anterior.
7. **Stock bajo:** `stock_actual ≤ stock_minimo` (solo cuando `stock_minimo > 0`).
8. **FormData y PocketBase:** Los campos de tipo Select en PocketBase deben ser `Text` en el schema para evitar bugs con multi-select y FormData. Archivos vacíos y strings vacíos se eliminan del FormData antes de enviar.
9. **Filtro de usuarios para vincular:** Al vincular un usuario a un empleado, solo se muestran usuarios que no están vinculados a otro empleado (o el ya vinculado al actual).
10. **Servicios en asignaciones:** La relación `asignaciones.activa = true` determina la dotación real del servicio, independientemente de `servicios.cantidad_personal`.

---

## 6. Estado actual de implementación

### Implementado y funcional ✅

| Módulo | Estado |
|--------|--------|
| Autenticación + roles + guards | ✅ Completo |
| Layout desktop (sidebar) + mobile (nav horizontal) | ✅ Completo |
| Personal / Legajos (CRUD completo + todas las tabs) | ✅ Completo |
| Clientes (CRUD + localizaciones) | ✅ Completo |
| Servicios (CRUD + detalle con tabs) | ✅ Completo |
| Asignaciones (gestión dentro del servicio) | ✅ Completo |
| Asistencia / Fichadas (operario + vista admin) | ✅ Completo |
| Supervisión (panel + visitas + capacitaciones) | ✅ Completo |
| Alertas (7 tipos automáticos + dismiss) | ✅ Completo |
| Depósito — Máquinas | ✅ Completo |
| Depósito — Materiales | ✅ Completo |
| Depósito — Pedidos (flujo completo) | ✅ Completo |
| Operativos | ✅ Completo |
| Presupuestos | ✅ Completo |
| Uniformes (dentro del legajo) | ✅ Completo |
| HHEE + Novedades + Evaluaciones + Liquidaciones | ✅ Completo |
| Usuarios (solo admin) | ✅ Completo |
| PWA (Service Worker + manifest) | ✅ Completo |
| Design system responsive (mobile + desktop) | ✅ Completo |
| Costos por servicio (tab en ServicioDetailPage) | ✅ Completo |

### Detectado pero pendiente / mejorable 🔶

| Área | Observación |
|------|-------------|
| ~~Costos por servicio~~ | ✅ Implementado: tab "Costos" en `ServicioDetailPage` con CRUD completo, selector de período, resumen total y desglose por tipo. |
| Mantenimientos de máquinas | La colección `mantenimientos_maquinas` existe pero no tiene UI. |
| Reportes / exportación | No hay exportación a PDF/Excel de ningún módulo. |
| Notificaciones push | PWA sin push notifications (Service Worker solo para cache offline). |
| Paginación en listas | Las listas usan `perPage=200` o similar; sin paginación real para volúmenes grandes. |
| Auditoría | No hay log de cambios (quién modificó qué y cuándo). |
| Multi-localización por servicio | Un servicio apunta a una sola localización; sin soporte para servicios multi-sede. |
| Offline mutations | El SW cachea assets; las mutaciones (fichadas) requieren conexión. |

---

## 7. Próximos pasos sugeridos

### Prioridad alta
1. ~~**UI para Costos por servicio:**~~ ✅ Implementado.
2. **UI para Mantenimientos de máquinas:** agregar historial de mantenimientos en `MaquinaDetailPage`.
3. **Paginación real:** reemplazar los listados con scroll infinito o paginación server-side para soportar crecimiento de datos.

### Prioridad media
4. **Exportación de reportes:** PDF de legajos, Excel de asistencia mensual, resumen de costos por servicio.
5. **Notificaciones push:** alertas de preocupacional vencido y período de prueba enviadas al admin via Web Push.
6. **Offline-first para fichadas:** queue de fichadas cuando no hay conexión, sincronización automática al reconectar.

### Prioridad baja
7. **Dashboard ejecutivo:** homepage con KPIs consolidados (facturación estimada, % de asistencia, alertas críticas) para el rol gerencia.
8. **Integración calendarios:** exportar turnos y operativos a Google Calendar / iCal.
9. **Historial de cambios:** log de auditoría por registro (quién creó/modificó, cuándo).
