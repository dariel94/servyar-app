Cómo funciona el Centro de Costos
  Concepto general
  El centro de costos es una pestaña dentro del detalle de cada Servicio (ServicioDetailPage → tab "costos"). Permite registrar los gastos mensuales asociados a ese contrato,
  organizados por tipo y período.

  No es un módulo independiente con su propia ruta — vivs adentro del servicio.

  ---
  Modelo de datos

  Cada registro en costos_servicio tiene:

  ┌───────────────┬──────────────────────────────────────────────────────────┐
  │     Campo     │                       Descripción                        │
  ├───────────────┼──────────────────────────────────────────────────────────┤
  │ servicio      │ ID del servicio al que pertenece                         │
  ├───────────────┼──────────────────────────────────────────────────────────┤
  │ periodo       │ Mes en formato "YYYY-MM" (ej: "2026-05")                 │
  ├───────────────┼──────────────────────────────────────────────────────────┤
  │ tipo          │ Categoría del gasto                                      │
  ├───────────────┼──────────────────────────────────────────────────────────┤
  │ concepto      │ Descripción libre (ej: "Salario operarios turno mañana") │
  ├───────────────┼──────────────────────────────────────────────────────────┤
  │ monto         │ Importe en pesos (número)                                │
  ├───────────────┼──────────────────────────────────────────────────────────┤
  │ observaciones │ Nota adicional opcional                                  │
  └───────────────┴──────────────────────────────────────────────────────────┘

  Tipos de costo disponibles:
  - personal — Personal (azul)
  - cargas_sociales — Cargas sociales (violeta)
  - materiales — Materiales (ámbar)
  - equipamiento — Equipamiento (teal)
  - otros — Otros (gris)

  ---
  Lo que ve el usuario

  1. Selector de período — flechas < > para navegar mes a mes. Por defecto muestra el mes actual.
  2. Total del período — tarjeta oscura con el total sumado (solo aparece si hay datos).
  3. Desglose por tipo — grilla 2×2 con subtotal y % de cada categoría que tenga ítems.
  4. Lista agrupada — ítems ordenados por tipo, con subtotal por grupo. Cada ítem muestra concepto, observación y monto.
  5. Formulario inline — "Agregar ítem" despliega un form con tipo, monto, concepto y observaciones.
  6. Editar / Eliminar — iconos lápiz y papelera con confirmación en dos pasos (solo canManage).

  ---
  Cómo probarlo

  Paso 1 — Verificar la colección en PocketBase

  Abrí el admin de PocketBase (http://127.0.0.1:8090/_/) y confirmá que existe la colección costos_servicio con los campos: servicio (Relation), periodo (Text), tipo (Text), concepto
  (Text), monto (Number), observaciones (Text).

  Paso 2 — Entrar al detalle de un servicio

  1. Login con usuario admin.
  2. Ir a /servicios → tocar cualquier servicio.
  3. En las pestañas del detalle, seleccionar Costos.

  Paso 3 — Registrar costos de prueba

  Tocá "Agregar ítem" y cargá por ejemplo:

  ┌─────────────────┬────────────────────────────────┬────────┐
  │      Tipo       │            Concepto            │ Monto  │
  ├─────────────────┼────────────────────────────────┼────────┤
  │ Personal        │ Salario operarios turno mañana │ 250000 │
  ├─────────────────┼────────────────────────────────┼────────┤
  │ Personal        │ Salario operarios turno noche  │ 180000 │
  ├─────────────────┼────────────────────────────────┼────────┤
  │ Cargas sociales │ AFIP mayo 2026                 │ 95000  │
  ├─────────────────┼────────────────────────────────┼────────┤
  │ Materiales      │ Productos de limpieza          │ 32000  │
  └─────────────────┴────────────────────────────────┴────────┘

  Después de agregar varios ítems deberías ver el total general en la tarjeta oscura y el desglose por categoría en la grilla.

  Paso 4 — Navegar entre meses

  Usá las flechas < > para ir a abril o junio — los ítems son por período, así que cada mes es independiente. Mayo tendrá los ítems que cargaste; otros meses aparecerán vacíos.

  Paso 5 — Verificar permisos

  Con un usuario con rol operario, la pestaña Costos debería ser visible pero sin botón "Agregar ítem" ni iconos de editar/eliminar (los controla canManage).

  ---
  Punto de atención

  El módulo asume que la colección costos_servicio ya existe en PocketBase con esos campos exactos. Si la tenés que crear, los campos clave son monto como Number (no Text) y servicio
  como Relation a servicios.
