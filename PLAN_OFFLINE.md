# Plan futuro: Soporte offline

## Contexto

La app ya es una PWA (genera Service Worker + manifest en cada build via `vite-plugin-pwa`),
lo que significa que **el shell ya se cachea** y la app "abre" sin internet.
El problema es que **todos los datos viven en PocketBase**: sin conexión, las queries fallan
y el operario no puede hacer nada útil.

El escenario crítico es el fichaje: un operario en un edificio con mala señal
necesita poder fichar entrada/salida aunque no tenga internet en ese momento.

---

## Qué queremos lograr

1. **El operario puede fichar sin internet** — la fichada se guarda localmente y se sincroniza
   automáticamente cuando recupera conexión.
2. **El operario puede ver sus servicios asignados sin internet** — los datos se cachean
   la última vez que tuvo conexión.
3. **El supervisor puede consultar el estado de los servicios en modo lectura** — datos
   cacheados, con indicador de "última actualización".

---

## Capas de la solución

### Capa 1 — Caché de lectura (relativamente fácil)

Usar **IndexedDB** (vía [Dexie.js](https://dexie.org/)) para persistir localmente:

| Colección | TTL sugerido | Motivo |
|---|---|---|
| `asignaciones` del empleado | 24 h | Rara vez cambia en el día |
| `servicios` asignados | 24 h | Datos de referencia |
| `localizaciones` | 7 días | Prácticamente estáticos |
| `fichadas propias` del día | sesión | Se generan en la app |

Cuando la app arranca online → carga de PocketBase y guarda en IndexedDB.
Cuando arranca offline → levanta desde IndexedDB y muestra banner "Modo sin conexión".

### Capa 2 — Cola de escritura para fichadas (el núcleo)

Las fichadas son el único dato que el operario **genera** (no solo lee).

Flujo propuesto:

```
Operario toca "Fichar Entrada"
        ↓
¿Hay conexión?
   SÍ → POST a PocketBase como ahora
   NO → guarda en cola local (IndexedDB) con estado "pendiente"
        ↓
Service Worker escucha el evento "online"
        ↓
Procesa la cola en orden: POST cada fichada pendiente a PocketBase
        ↓
Marca cada una como "sincronizada" o registra el error
```

La UI mostraría un badge discreto "1 fichada pendiente de sincronizar" cuando hay items en cola.

### Capa 3 — Background Sync API (ideal, cuando el SO lo soporta)

Los navegadores modernos en Android exponen la
[Background Sync API](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API):
el Service Worker puede registrar una tarea de sync que el sistema operativo ejecuta
**incluso si el navegador está cerrado**, en cuanto recupera conexión.

Esto eliminaría el riesgo de que el operario cierre la app antes de que sincronice.

---

## Consideraciones de conflictos

| Caso | Resolución sugerida |
|---|---|
| Fichada offline con timestamp local vs. orden en servidor | Respetar el `fecha_hora` local (ya se guarda como campo explícito, no como `created`) |
| Dos fichadas del mismo tipo seguidas (doble entrada) | Validar en la cola antes de enviar; mostrar aviso al operario |
| El servicio ya no existe cuando se sincroniza | Registrar error, notificar al supervisor |

---

## Stack propuesto

| Necesidad | Librería |
|---|---|
| Storage local estructurado | **Dexie.js** (wrapper de IndexedDB, ~25 kB) |
| Detección de conectividad | `navigator.onLine` + eventos `online/offline` |
| Cola de sync en SW | **Background Sync API** (nativo) o polling al recuperar conexión |
| Estado de sync en UI | Zustand o un contexto React liviano |

Dexie.js encaja especialmente bien porque ya usamos TypeScript y su API es casi idéntica
a la de PocketBase (`db.table.where(...).toArray()`).

---

## Fases de implementación sugeridas

### Fase 1 — Caché de lectura
- Instalar Dexie.js
- Crear `src/lib/localDb.ts` con las tablas: `asignaciones`, `servicios`, `localizaciones`
- Modificar `getAsignacionesFichaje` para: intentar PocketBase → si falla → usar IndexedDB
- Banner "Sin conexión — mostrando datos del DD/MM HH:MM"

### Fase 2 — Cola de escritura para fichadas
- Agregar tabla `fichadasPendientes` en IndexedDB
- Modificar `createFichada`: si offline → enqueue en lugar de POST
- Hook `useSyncQueue`: procesa la cola cuando `navigator.onLine` cambia a `true`
- Badge en la UI con conteo de pendientes

### Fase 3 — Background Sync
- Registrar `SyncEvent` en el Service Worker al encolar una fichada
- El SW sincroniza aunque la app esté cerrada
- Notificación push opcional: "Tu fichada fue registrada"

---

## Lo que NO cambia

- El backend sigue siendo PocketBase (no hace falta CouchDB ni otro motor sync)
- La estructura de datos no cambia
- Los roles y permisos no cambian
- La UI cambia mínimamente (solo el banner y el badge de pendientes)

---

## Prioridad

El único flujo verdaderamente crítico offline es el **fichaje**.
Las demás funciones (supervisión, legajos, pedidos) pueden seguir requiriendo conexión
en una primera iteración.
