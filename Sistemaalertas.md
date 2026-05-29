Cómo funciona el sistema de alertas

  Las alertas no se guardan en ninguna base de datos. Se calculan en tiempo real cada vez que cargás la pantalla, cruzando datos de otras colecciones. No hay tabla alertas en  PocketBase — son 100% computadas en el frontend por useAlertas.

  Las alertas que genera y cuándo desaparecen:

  ┌────────────────────────┬───────────────────────────────────────────────┬──────────────────────────────────────┐
  │         Alerta         │               Se genera cuando…               │          Desaparece cuando…          │
  ├────────────────────────┼───────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Ausentismo             │ Empleados activos sin fichada de entrada ayer │ Registran fichada de entrada ese día │
  ├────────────────────────┼───────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Preocupacional vencida │ fecha_vencimiento_preocupacional < hoy        │ Se actualiza la fecha en el legajo   │
  ├────────────────────────┼───────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Preocupacional próxima │ Vence en los próximos 30 días                 │ Pasa la fecha o se actualiza         │
  ├────────────────────────┼───────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Fin período de prueba  │ Ingresó hace entre 60 y 90 días               │ Pasan los 90 días del ingreso        │
  ├────────────────────────┼───────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Pedido pendiente       │ Pedido con estado = 'pendiente'               │ Se aprueba o rechaza el pedido       │
  ├────────────────────────┼───────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Licencia pendiente     │ Licencia con estado pendiente                 │ Se aprueba o rechaza la licencia     │
  ├────────────────────────┼───────────────────────────────────────────────┼──────────────────────────────────────┤
  │ Stock bajo             │ stock_actual <= stock_minimo                  │ Se carga más stock                   │
  └────────────────────────┴───────────────────────────────────────────────┴──────────────────────────────────────┘

  ---
  Por qué la notificación no desaparece al entrar al módulo

  Es el comportamiento esperado — entrar al módulo no "marca como leída" la alerta porque no existe ese concepto. La alerta sigue ahí porque la condición que la genera sigue siendo
  verdadera.

  Por ejemplo, si es una alerta de ausentismo: los empleados siguen sin tener fichada de entrada de ayer. Cuando alguien registre su fichada, la alerta desaparece sola en el próximo
  recálculo.
