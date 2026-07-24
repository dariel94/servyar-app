Cómo funciona el sistema de alertas

  Casi todas las alertas se calculan en tiempo real cada vez que cargás la pantalla, cruzando datos de otras colecciones — no hay tabla propia en PocketBase, son 100% computadas en el frontend por useAlertas.

  **Excepción (Fase 5, 23/7)**: "Ausentismo (11 AM)" es la primera alerta que deja de ser 100% client-side. Un cron server-side (`pocketbase/pb_hooks/ausentismo.pb.js`, corre todos los días a las 11:00) cruza asignaciones activas de hoy contra fichadas de entrada de hoy y persiste un registro por empleado ausente en la colección `alertas_sistema`. `useAlertas` la lee (`useAlertasSistemaHoy`) y la mezcla con el resto del feed. Sigue conviviendo con la alerta "Ausentismo (ayer)" de abajo, que es aparte y sigue siendo 100% client-side (agregada, no por empleado).

  Las alertas que genera y cuándo desaparecen:

  ┌──────────────────────────┬─────────────────────────────────────────────────┬──────────────────────────────────────┐
  │          Alerta          │                Se genera cuando…                │          Desaparece cuando…          │
  ├──────────────────────────┼─────────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Ausentismo (ayer)        │ Empleados activos sin fichada de entrada ayer   │ Registran fichada de entrada ese día │
  ├──────────────────────────┼─────────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Ausentismo (11 AM)       │ Empleado con horario hoy, sin fichada de entrada │ Se recalcula al otro día (persistida, │
  │                          │ a las 11:00 — cron server-side                  │ 1 registro/empleado/día)             │
  ├──────────────────────────┼─────────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Fichada fuera de rango   │ Fichada de hoy con distancia_metros > 500m       │ No se recalcula retroactivo, es del  │
  │ (geo_incorrecta)         │ del punto del servicio                          │ día — desaparece al otro día         │
  ├──────────────────────────┼─────────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Llegada tarde            │ Primera entrada de hoy pasado el umbral del      │ No se recalcula retroactivo, es del  │
  │ (horario_incumplido)     │ horario asignado (horario_json + 15min gracia)  │ día — desaparece al otro día         │
  ├──────────────────────────┼─────────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Preocupacional vencida   │ fecha_vencimiento_preocupacional < hoy          │ Se actualiza la fecha en el legajo   │
  ├──────────────────────────┼─────────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Preocupacional próxima   │ Vence en los próximos 30 días                   │ Pasa la fecha o se actualiza         │
  ├──────────────────────────┼─────────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Fin período de prueba    │ Ingresó hace entre 60 y 90 días                 │ Pasan los 90 días del ingreso        │
  ├──────────────────────────┼─────────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Pedido pendiente         │ Pedido con estado = 'pendiente'                 │ Se aprueba o rechaza el pedido       │
  ├──────────────────────────┼─────────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Licencia pendiente       │ Licencia con estado pendiente                   │ Se aprueba o rechaza la licencia     │
  ├──────────────────────────┼─────────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Stock bajo               │ stock_actual <= stock_minimo                    │ Se carga más stock                   │
  └──────────────────────────┴─────────────────────────────────────────────────┴──────────────────────────────────────┘

  "Fichada fuera de rango" y "Llegada tarde" son severidad `critica` (a diferencia del resto, que son `advertencia`/`info`) — ver Fase 5 en `docs/plan-requerimientos-16-7.md`.

  ---
  Por qué la notificación no desaparece al entrar al módulo

  Es el comportamiento esperado — entrar al módulo no "marca como leída" la alerta porque no existe ese concepto. La alerta sigue ahí porque la condición que la genera sigue siendo
  verdadera.

  Por ejemplo, si es una alerta de ausentismo: los empleados siguen sin tener fichada de entrada de ayer. Cuando alguien registre su fichada, la alerta desaparece sola en el próximo
  recálculo.
