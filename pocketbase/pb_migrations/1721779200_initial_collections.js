// Baseline inmutable creado durante el corte inicial de entornos.
// Importa en modo extend para poder aplicarse tanto sobre una base vacía
// como sobre las bases de desarrollo existentes sin eliminar datos.
migrate((app) => {
  let snapshot
  try {
    snapshot = $os.readFile("pb_migrations/snapshots/1721779200_collections.json")
  } catch {
    snapshot = $os.readFile("pocketbase/pb_migrations/snapshots/1721779200_collections.json")
  }
  app.importCollectionsByMarshaledJSON(snapshot, false)
}, () => {
  // El baseline no elimina colecciones al revertir: una bajada destructiva
  // podría borrar datos válidos de un entorno ya inicializado.
})
