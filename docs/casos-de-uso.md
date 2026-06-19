# Casos de Uso — Servyar SA

> Basado en los módulos reales implementados en el código y las colecciones de PocketBase.

---

## Rol: Admin

### CU-01: Crear y vincular un usuario operario a su legajo
- **Actor:** Admin
- **Precondición:** Existe un empleado registrado en la colección `empleados` sin usuario vinculado.
- **Flujo principal:**
  1. El admin navega a `/personal`.
  2. Selecciona el empleado en la lista.
  3. En la tab **Información** del legajo, ve el bloque "Cuenta de acceso" (en desktop aparece en el header a la derecha).
  4. Presiona "Vincular cuenta" y selecciona el usuario del listado.
  5. El sistema llama a `useLinkUsuario` que actualiza el campo `usuario` en `empleados`.
  6. La tarjeta muestra el nombre, email y rol del usuario vinculado.
- **Flujo alternativo:** Si el usuario ya está vinculado a otro empleado, no aparece en el listado de opciones.
- **Postcondición:** El campo `empleados.usuario` apunta al `users.id` seleccionado. El operario puede autenticarse y usar la app.

### CU-02: Gestionar el alta de un empleado completo
- **Actor:** Admin
- **Precondición:** El admin está autenticado con `rol = admin`.
- **Flujo principal:**
  1. Navega a `/personal/nuevo`.
  2. Completa los campos obligatorios: Nombre, Apellido, DNI, Estado.
  3. Completa datos opcionales: legajo, CUIL, domicilio (con autocomplete), puesto, categoría, jornada, obra social, fecha de ingreso, preocupacional.
  4. Opcionalmente sube foto de perfil.
  5. Presiona **Crear empleado** — el sistema ejecuta `useCreateEmpleado`.
  6. Al éxito, redirige a `/personal/:id` (detalle del legajo recién creado).
- **Flujo alternativo:** Si el DNI ya existe en PocketBase, la mutación falla y se muestra el error por campo via `PbErrorDetail`.
- **Postcondición:** Nuevo registro en `empleados`. El admin puede proceder a vincularle cuenta (CU-01) y asignarlo a servicios.

### CU-03: Configurar usuarios del sistema
- **Actor:** Admin
- **Precondición:** El admin accede a `/usuarios` (ruta protegida por `AdminGuard`).
- **Flujo principal:**
  1. Ve la lista de usuarios con nombre, email y rol.
  2. Presiona **Nuevo usuario** y completa: nombre, email, contraseña, rol (admin / gerencia / supervisor / operario).
  3. El sistema crea el usuario en la colección `users` de PocketBase vía `useCreateUsuario`.
  4. El nuevo usuario puede autenticarse inmediatamente.
- **Flujo alternativo:** Si el email ya existe, PocketBase retorna error 400 y se muestra en pantalla.
- **Postcondición:** Usuario creado en `users`. Si es operario, el admin debe vincularlo a un legajo (CU-01).

---

## Rol: Gerencia

### CU-04: Aprobar o rechazar un pedido de materiales
- **Actor:** Gerencia
- **Precondición:** Existe al menos un pedido en estado `pendiente` en `pedidos_materiales`.
- **Flujo principal:**
  1. Navega a `/deposito` → **Pedidos**.
  2. Ve la lista de pedidos con badge de estado. Los pendientes aparecen destacados.
  3. Selecciona un pedido para ver el detalle: solicitante, servicio, ítems y observaciones.
  4. Cambia el estado a `aprobado` o `rechazado`.
  5. El sistema actualiza `pedidos_materiales.estado`.
- **Flujo alternativo:** Si el pedido fue cancelado por el operario, aparece en estado `rechazado` y no requiere acción.
- **Postcondición:** El pedido queda en `aprobado` o `rechazado`. El operario solicitante puede ver el nuevo estado.

### CU-05: Crear y enviar un presupuesto a un cliente
- **Actor:** Gerencia
- **Precondición:** El cliente existe en la colección `clientes`.
- **Flujo principal:**
  1. Navega a `/presupuestos/nuevo`.
  2. Selecciona el cliente, ingresa nombre del presupuesto, fecha y validez.
  3. Agrega ítems con descripción, cantidad y precio unitario; el total se calcula automáticamente.
  4. Guarda en estado `borrador`.
  5. Cuando está listo, cambia el estado a `enviado`.
- **Flujo alternativo:** Si el cliente rechaza, cambia el estado a `rechazado`. Si acepta, a `aprobado` — esto puede derivar en la creación de un servicio.
- **Postcondición:** Registro en `presupuestos`. El historial queda auditable por estado.

### CU-06: Revisar las alertas operativas del día
- **Actor:** Gerencia
- **Precondición:** El sistema procesó las alertas automáticas (vencimientos preocupacionales, períodos de prueba, stock bajo).
- **Flujo principal:**
  1. Al ingresar a la app, el ícono de campana en el header muestra el conteo de alertas críticas.
  2. Navega a `/alertas`.
  3. Ve las alertas agrupadas por severidad: Críticas (rojo), Advertencias (ámbar), Informativas (gris).
  4. Cada alerta tiene un enlace directo al recurso afectado (legajo del empleado, material en depósito, etc.).
  5. Puede descartar alertas individuales con el botón X (se ocultan hasta el día siguiente).
- **Flujo alternativo:** Para alertas de ausentismo, puede enviar un mail pre-redactado con la lista de ausentes usando el botón "Notificar por mail".
- **Postcondición:** Alertas revisadas. Las descartadas se filtran de la vista hasta la próxima recarga del día.

---

## Rol: Supervisor

### CU-07: Registrar una visita de supervisión a un cliente
- **Actor:** Supervisor
- **Precondición:** El supervisor está autenticado. Existe al menos un servicio activo.
- **Flujo principal:**
  1. Navega a `/supervision` → tab **Visitas**.
  2. Presiona el FAB (+) para nueva visita.
  3. Selecciona el servicio (opcional), escribe observaciones (campo obligatorio).
  4. El sistema captura automáticamente la geolocalización del dispositivo.
  5. Opcionalmente toma una foto con la cámara del dispositivo.
  6. Presiona **Registrar visita** — se crea el registro en `visitas` con lat/lng, fecha_hora y foto.
  7. Aparece la pantalla de confirmación con ícono de check.
- **Flujo alternativo:** Si el GPS falla, la visita se guarda sin coordenadas (latitud/longitud = 0) y se muestra advertencia "se guardará sin coordenadas".
- **Postcondición:** Registro en `visitas` con supervisor, servicio, observaciones, geolocalización y foto. Visible en la lista del tab.

### CU-08: Registrar una capacitación con listado de asistentes
- **Actor:** Supervisor
- **Precondición:** Existen empleados en la colección `empleados`.
- **Flujo principal:**
  1. Navega a `/supervision` → tab **Capacitaciones**.
  2. Presiona el FAB (+) para nueva capacitación.
  3. Completa: tema (obligatorio), fecha, servicio asociado (opcional).
  4. Si selecciona un servicio, el listado de asistentes se filtra a los empleados asignados a ese servicio vía `useAllAsignacionesActivas`.
  5. Tilda los empleados presentes en la capacitación.
  6. Completa resultado y observaciones (opcionales).
  7. Presiona **Registrar capacitación** — se guarda en `capacitaciones` con `empleados_presentes` como JSON array.
- **Flujo alternativo:** Si no selecciona servicio, el listado muestra todos los empleados del sistema.
- **Postcondición:** Registro en `capacitaciones`. Aparece en el legajo individual de cada empleado presente (tab Capacitaciones de `LegajoPage`).

### CU-09: Monitorear la dotación en tiempo real desde el panel de supervisión
- **Actor:** Supervisor
- **Precondición:** Hay servicios activos y operarios con fichadas del día.
- **Flujo principal:**
  1. Navega a `/supervision` → tab **Panel**.
  2. Ve los stats: servicios activos, asignados hoy, alertas del día.
  3. En la sección "Servicios activos", cada tarjeta muestra: dotación asignada vs. requerida, cantidad de operarios que ficharon hoy, horas acumuladas.
  4. Si hay licencias activas que afectan operarios asignados, se muestran alertas ámbar con nombre y servicio.
  5. Puede hacer click en cualquier servicio para ir a su detalle.
- **Flujo alternativo:** Si un operario tiene licencia activa ese día Y está asignado a un servicio activo, aparece en la sección "Alertas del día" con el nombre y el servicio afectado.
- **Postcondición:** El supervisor tiene visibilidad completa del estado operativo en tiempo real.

---

## Rol: Operario

### CU-10: Registrar fichada de entrada con geolocalización
- **Actor:** Operario
- **Precondición:** El operario está autenticado, tiene un empleado vinculado a su cuenta (`empleados.usuario`), y tiene al menos una asignación activa y vigente.
- **Flujo principal:**
  1. Abre la app en su celular, navega a `/asistencia` (tab Fichar).
  2. Ve su nombre, puesto, y el estado actual ("Fuera de servicio").
  3. Si tiene más de un servicio asignado activo, selecciona en cuál está trabajando.
  4. Presiona **Fichar Entrada** — el sistema solicita permiso de GPS.
  5. Obtiene las coordenadas y crea el registro en `asistencias` con tipo=entrada, lat/lng, fecha_hora actual, y la distancia al punto del servicio.
  6. Aparece la confirmación con ícono de check verde, hora registrada y distancia al servicio.
- **Flujo alternativo A:** Si el GPS está denegado, muestra error específico ("Permiso de ubicación denegado") sin registrar la fichada.
- **Flujo alternativo B:** Si no tiene asignaciones activas vigentes hoy, muestra advertencia y deshabilita el botón.
- **Postcondición:** Registro en `asistencias` con tipo=entrada. El estado del operario cambia a "En servicio". La próxima acción disponible será Fichar Salida.

### CU-11: Solicitar materiales desde el servicio
- **Actor:** Operario
- **Precondición:** El operario está en `/pedidos`.
- **Flujo principal:**
  1. Navega a `/pedidos/nuevo`.
  2. Completa los ítems: selecciona material, cantidad y unidad.
  3. Agrega observaciones opcionales.
  4. Envía el pedido en estado `pendiente`.
  5. En la lista `/pedidos` ve el historial de sus pedidos propios con el estado actualizado.
- **Flujo alternativo:** Si el pedido es rechazado por gerencia, aparece con badge rojo "Rechazado".
- **Postcondición:** Registro en `pedidos_materiales` vinculado al usuario operario. Gerencia lo verá en su lista de pendientes.

### CU-12: Consultar y corregir sus fichadas del mes
- **Actor:** Operario
- **Precondición:** El operario tiene fichadas registradas en el período.
- **Flujo principal:**
  1. Navega a `/asistencia` → tab **Mis fichajes**.
  2. Selecciona el rango de fechas (por defecto: primer día del mes hasta hoy).
  3. Ve sus fichadas agrupadas por día con tipo (Entrada/Salida), hora y servicio.
  4. Si detecta un error, presiona el ícono de lápiz en la fila.
  5. Edita tipo, fecha/hora y servicio. Presiona **Guardar**.
- **Flujo alternativo:** Puede eliminar una fichada errónea presionando el ícono de papelera y confirmando.
- **Postcondición:** La fichada queda actualizada en `asistencias` vía `useUpdateFichada`.

---

## Reglas transversales detectadas

- **Autenticación:** Todas las rutas (excepto `/login`) están protegidas por `AuthGuard`. Las rutas de admin por `AdminGuard`. Las de operario por `OperarioGuard`.
- **Idempotencia de mutaciones:** Los formularios usan `FormData` sin duplicar registros — se basan en ID de PocketBase.
- **Estado de empleado:** Los campos `estado`, `estado_civil`, `jornada` son texto libre en PocketBase (no Select) para evitar bugs de multi-select con FormData.
- **Preocupacional:** Las alertas se calculan client-side en `useAlertas` comparando `fecha_vencimiento_preocupacional` con la fecha actual.
- **Período de prueba:** Se detecta automáticamente si el empleado fue ingresado hace menos de 90 días y el vencimiento cae en los próximos 30 días.
