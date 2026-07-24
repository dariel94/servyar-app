/// <reference path="../pb_data/types.d.ts" />

// Fase 5 — alerta de ausentismo en tiempo real. Todos los días a las 11:00,
// cruza los turnos activos de hoy (con horario configurado para el día
// de semana actual) contra las fichadas de entrada de hoy: si un empleado
// debía trabajar y no fichó entrada, crea una alerta persistida en
// `alertas_sistema` (primera vez que el sistema deja de ser 100% client-side
// — ver Sistemaalertas.md y docs/plan-requerimientos-16-7.md Fase 5).
//
// ⚠️ El cron corre en el huso horario del proceso de PocketBase, no
// necesariamente en horario de Argentina (en Fly.io suele ser UTC) —
// confirmar el TZ real del server antes de asumir que "0 11 * * *" dispara a
// las 11:00 hora Argentina, y ajustar la expresión si hace falta.
//
// Diseño "fail-open" igual que el resto de los hooks del proyecto: un error
// inesperado en un turno puntual se loguea y no interrumpe el resto
// del cron; un error buscando los turnos aborta esa corrida (se
// reintenta sola al otro día).
//
// Fase 9 (23/7): la colección PocketBase se renombró de "asignaciones" a
// "turnos" (mismo id, mismos campos) — este hook referencia el nombre de
// colección como string literal, así que tuvo que actualizarse en el mismo
// commit del reimport de schema o el cron empieza a fallar en silencio
// (fail-open: loguea y aborta la corrida, no tira la app abajo, pero deja de
// generar la alerta de ausentismo hasta que se corrija).

const DIAS_POR_GETDAY = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"]

function findFirstOrNull(collection, filter, params) {
  try {
    return $app.findFirstRecordByFilter(collection, filter, params || {})
  } catch (err) {
    return null
  }
}

function findByIdOrNull(collection, id) {
  try {
    return $app.findRecordById(collection, id)
  } catch (err) {
    return null
  }
}

cronAdd("ausentismo_11am", "0 11 * * *", () => {
  const hoy = new Date()
  const fechaHoy = hoy.toISOString().slice(0, 10)
  const diaSemana = DIAS_POR_GETDAY[hoy.getDay()]

  let turnos = []
  try {
    turnos = $app.findRecordsByFilter(
      "turnos",
      "activa = true && fecha_desde <= {:hoy} && (fecha_hasta = '' || fecha_hasta >= {:hoy})",
      "", 0, 0,
      { hoy: fechaHoy },
    )
  } catch (err) {
    console.log("[ausentismo] error buscando turnos, se aborta esta corrida: " + err)
    return
  }

  const collection = $app.findCollectionByNameOrId("alertas_sistema")

  for (const asig of turnos) {
    try {
      const horarioJson = asig.get("horario_json")
      const horarioHoy = horarioJson ? horarioJson[diaSemana] : null
      if (!horarioHoy) continue // no laboral hoy para este turno

      const empleadoId = asig.getString("empleado")
      if (!empleadoId) continue

      // Idempotencia: no duplicar si el cron ya corrió hoy para este empleado
      // (además hay un índice único en la colección como segunda barrera)
      const yaAlertado = findFirstOrNull(
        "alertas_sistema",
        "tipo = 'ausentismo' && empleado = {:emp} && fecha = {:hoy}",
        { emp: empleadoId, hoy: fechaHoy },
      )
      if (yaAlertado) continue

      const entradaHoy = findFirstOrNull(
        "asistencias",
        "empleado = {:emp} && tipo = 'entrada' && fecha_hora >= {:desde} && fecha_hora <= {:hasta}",
        { emp: empleadoId, desde: fechaHoy + " 00:00:00", hasta: fechaHoy + " 23:59:59" },
      )
      if (entradaHoy) continue // presente, no hay alerta

      const empleado = findByIdOrNull("empleados", empleadoId)
      const servicioId = asig.getString("servicio")
      const servicio = servicioId ? findByIdOrNull("servicios", servicioId) : null

      const nombreEmpleado = empleado
        ? empleado.getString("apellido") + ", " + empleado.getString("nombre")
        : "Empleado"
      const nombreServicio = servicio ? servicio.getString("nombre") : null

      const record = new Record(collection, {
        tipo: "ausentismo",
        severidad: "critica",
        titulo: "Sin fichada de entrada",
        descripcion: nombreEmpleado
          + (nombreServicio ? " — " + nombreServicio : "")
          + " — sin fichada de entrada hoy (esperada " + horarioHoy.entrada + ")",
        empleado: empleadoId,
        servicio: servicioId || "",
        fecha: fechaHoy,
      })
      $app.save(record)
    } catch (err) {
      console.log("[ausentismo] error procesando turno " + asig.id + ": " + err)
    }
  }
})
