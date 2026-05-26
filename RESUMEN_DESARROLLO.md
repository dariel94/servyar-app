# Servyar SA — Resumen de desarrollo

**Rama:** `nacho-dev`  
**Último commit:** `899ffec`  
**Fecha:** Mayo 2026

---

## Stack técnico

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + TypeScript + Vite |
| Estilos | Tailwind CSS v4 |
| Backend | PocketBase 0.26 (self-hosted) |
| Estado servidor | React Query v5 |
| Routing | React Router v7 |
| Íconos | lucide-react |
| PWA | vite-plugin-pwa (SW + manifest) |
| Mapas | Google Maps JS API v2 |

---

## Módulos implementados

### 1. Personal y Legajos (`/personal`)
Gestión completa del plantel de empleados.

**Legajo de empleado — 5 tabs:**
- **Información:** datos personales, laborales, contacto, situación de baja
- **Notas:** observaciones internas, antecedentes, referencias (edición inline)
- **Documentos:** carga de archivos por tipo (DNI, CUIL, CV, Alta ARCA, preocupacional, etc.) con alertas de vencimiento
- **Licencias:** registro de licencias por tipo, fechas, estado de aprobación y días calculados automáticamente
- **Uniformes:** inventario de prendas por empleado con talle, estado y fechas de entrega/devolución

**Tipos de licencia:** Vacaciones, Enfermedad, Maternidad, Paternidad, Estudio, Sin goce, Días personales, Otro  
**Estados de licencia:** Pendiente · Aprobada · Rechazada

---

### 2. Clientes (`/clientes`)
ABM completo de clientes con toda la información comercial.

**Datos del cliente:**
- Identificación: razón social, nombre de fantasía, CUIT, tipo de IVA, tipo de empresa
- Domicilio: dirección, localidad, código postal
- Contrato: fecha de inicio, última venta, condición de pago
- Contactos: lista de contactos por área (nombre, teléfono, email)

**Tabs del cliente:**
- **Información:** todos los datos comerciales
- **Localizaciones:** ABM de sedes con dirección, coordenadas (Google Maps autocomplete), referencia y toggle activa/inactiva
- **Servicios:** servicios activos del cliente con operarios asignados

---

### 3. Servicios (`/servicios`)
Gestión de contratos de servicio.

**Datos del servicio:**
- Identificación: nombre, cliente, localización
- Tipo y estado: Recurrente / Una vez · Activo / Suspendido / Finalizado
- Dotación: turnos vendidos, total personal, personal por turno (mañana / tarde / noche)
- Vigencia: fecha inicio, fecha fin, presente de fin de año
- Equipo: supervisor asignado (selector de empleados)
- Contacto del sitio: intendente/encargado con teléfono y email
- Ingreso prohibido: lista de empleados con restricción de ingreso + motivo

**Tabs del servicio:**
- **Información:** todos los datos + acciones de cambio de estado (Suspender / Finalizar / Reactivar con confirmación inline)
- **Asignaciones:** operarios asignados con turno, fechas y toggle activo/inactivo

**En la lista de servicios:** muestra operarios asignados activos en tiempo real (o cantidad planeada si no hay asignaciones).

---

### 4. Asignaciones
Pivote entre empleados y servicios. Accesible desde el tab **Asignaciones** dentro de cada servicio.

- Asignar operario a un servicio con turno (mañana/tarde/noche/completo) y fechas
- Toggle activa/inactiva con optimistic update
- La fecha de inicio se prellenan con la fecha de inicio del servicio
- Control de acceso: solo admin/supervisor/gerencia puede gestionar

---

### 5. Supervisión (`/supervision`)
Dashboard operativo diario.

- **Alertas del día:** detecta operarios con licencia aprobada que hoy coincide con una asignación activa
- **Stats:** servicios activos · operarios asignados · alertas
- **Lista de servicios activos:** dotación real vs. planeada, supervisor, indicador de faltantes y licencias activas

---

### 6. Depósito (`/deposito`)

#### Máquinas
ABM completo de maquinaria.
- Datos: nombre, tipo, N° de serie, estado, fecha de último mantenimiento, servicio asociado
- Estados: Operativa (verde) · En reparación (ámbar) · Baja (gris)
- Filtros y búsqueda por nombre/tipo/serie

#### Materiales
Catálogo de insumos con foto.
- Datos: nombre, descripción, unidad de medida, cantidad de pedido habitual
- Upload de foto con preview

#### Pedidos de materiales
Flujo de aprobación completo.

```
Borrador → Pendiente (enviado a gerencia) → Aprobado / Rechazado → Entregado
```

- Supervisor crea el pedido seleccionando ítems del catálogo con cantidades
- Puede guardar como borrador o enviar directamente a gerencia
- Gerencia aprueba o rechaza
- Admin marca como entregado

#### Uniformes
Tab dentro del legajo de cada empleado (ver módulo Personal).

---

## Sistema de roles

| Rol | Acceso |
|---|---|
| `admin` | Todo |
| `gerencia` | Todo — aprueba pedidos y licencias |
| `supervisor` | Gestión operativa completa |
| `operario` | Solo lectura |

El campo `rol` se configura en PocketBase sobre la colección `users`.

---

## Colecciones PocketBase

| Colección | Descripción |
|---|---|
| `users` | Usuarios del sistema (campo `rol` agregado) |
| `empleados` | Plantel de la empresa |
| `documentos` | Documentos adjuntos por empleado |
| `licencias` | Licencias por empleado |
| `uniformes` | Prendas entregadas por empleado |
| `clientes` | Clientes de la empresa |
| `localizaciones` | Sedes de los clientes |
| `servicios` | Contratos de servicio |
| `asignaciones` | Operarios asignados a servicios |
| `maquinas` | Inventario de maquinaria |
| `materiales` | Catálogo de insumos |
| `pedidos_materiales` | Pedidos con flujo de aprobación |

**API Rules generales:**
- List/View: `@request.auth.id != ""`
- Create/Update/Delete (asignaciones, licencias): `@request.auth.rol = 'admin' || @request.auth.rol = 'supervisor' || @request.auth.rol = 'gerencia'`

---

## Pendiente / Próximas sesiones

- **Visitas al cliente** — log de visitas con conformidad y observaciones (tab en servicio)
- **Trabajos extra / operativos / obras** — pedidos con componente de facturación y abono a empleados
- **Fichadas** — check-in/out con geolocalización (mobile-first, requiere app nativa o PWA con Geolocation API)
- **Gerencia / Presupuestos** — módulo financiero
- **Sistema de alertas** — notificaciones push, vencimientos, documentación a renovar
