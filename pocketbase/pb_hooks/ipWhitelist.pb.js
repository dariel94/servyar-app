/// <reference path="../pb_data/types.d.ts" />

// Restricción de acceso por IP a nivel app (Fase 2 — seguridad de login). Ver
// docs/plan-requerimientos-16-7.md. Esto NO reemplaza un firewall/VPN real —
// es una capa adicional pedida explícitamente por el cliente.
//
// ⚠️ Probar arrancando PocketBase local y revisando la consola antes de
// deployar. Si PocketBase no arranca después de agregar este archivo, hay un
// error de sintaxis acá: borrar/renombrar el archivo y avisar.
//
// Diseño "fail-open": mientras la colección `configuracion_sistema` no exista
// o el campo `ips_permitidas` esté vacío, NO se bloquea ningún login — la
// restricción solo empieza a aplicar una vez que un admin carga al menos una
// IP desde /configuracion. Cualquier error inesperado (colección faltante,
// hook con un typo, etc.) también deja pasar el login en vez de bloquear a
// todo el mundo — más vale un feature que no frena a nadie por error, que uno
// que deja a todo el equipo sin poder entrar.

onRecordAuthWithPasswordRequest((e) => {
  try {
    const config = $app.findFirstRecordByFilter("configuracion_sistema", "id != ''")
    const raw = config ? config.getString("ips_permitidas") : ""
    const permitidas = raw
      .split(/[\n,]/)
      .map((ip) => ip.trim())
      .filter((ip) => ip.length > 0)

    if (permitidas.length > 0) {
      const headers = e.requestInfo().headers
      const ip = headers.fly_client_ip || (headers.x_forwarded_for || "").split(",")[0].trim()

      if (ip && !permitidas.includes(ip)) {
        throw new ForbiddenError("Acceso no permitido desde esta red.")
      }
    }
  } catch (err) {
    if (err instanceof ForbiddenError) throw err
    // Colección todavía no creada, hook con un error, etc. — no bloqueamos.
    console.log("[ipWhitelist] error inesperado, dejando pasar: " + err)
  }

  e.next()
}, "users")
