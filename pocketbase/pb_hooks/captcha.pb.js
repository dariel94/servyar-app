/// <reference path="../pb_data/types.d.ts" />

// Verificación server-side de Cloudflare Turnstile (Fase 2 — seguridad de
// login). Ver docs/plan-requerimientos-16-7.md.
//
// ⚠️ PRIMER HOOK JS DE ESTE PROYECTO — probar arrancando PocketBase local y
// revisando la consola antes de deployar a producción. Si PocketBase no
// arranca después de agregar este archivo, hay un error de sintaxis acá:
// borrar/renombrar el archivo, avisar, y lo revisamos.
//
// Diseño "fail-open": si la secret key no está configurada, o si la llamada a
// Cloudflare falla por cualquier motivo que no sea "token inválido", NO se
// bloquea el login — para no dejar a todo el mundo afuera por un problema de
// infraestructura. Solo se rechaza cuando Cloudflare responde explícitamente
// que el token es inválido.
//
// Configuración necesaria (variable de entorno del proceso de PocketBase, no
// del frontend): TURNSTILE_SECRET_KEY — Cloudflare dashboard → Turnstile →
// tu widget → Secret Key. En fly.io: `fly secrets set TURNSTILE_SECRET_KEY=...`
// dentro de fly-pocketbase/. En local: definirla antes de arrancar PocketBase
// (ej. en Windows: `set TURNSTILE_SECRET_KEY=...` antes de `pocketbase serve`).

routerAdd("POST", "/api/verify-captcha", (e) => {
  const secret = $os.getenv("TURNSTILE_SECRET_KEY")

  if (!secret) {
    console.log("[verify-captcha] TURNSTILE_SECRET_KEY no configurada — dejando pasar")
    return e.json(200, { success: true, warning: "captcha not configured" })
  }

  const data = new DynamicModel({ token: "" })
  e.bindBody(data)

  if (!data.token) {
    return e.json(400, { success: false, error: "missing token" })
  }

  try {
    const res = $http.send({
      url: "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      method: "POST",
      body: JSON.stringify({ secret: secret, response: data.token }),
      headers: { "Content-Type": "application/json" },
    })

    const result = JSON.parse(res.raw)
    if (!result.success) {
      return e.json(400, { success: false, error: "invalid captcha" })
    }

    return e.json(200, { success: true })
  } catch (err) {
    // Cloudflare inalcanzable u otro error de infraestructura: no bloqueamos.
    console.log("[verify-captcha] error verificando contra Cloudflare: " + err)
    return e.json(200, { success: true, warning: "verification unavailable" })
  }
})
