# Plan de modificaciones — Requerimientos Servyar G&C (16/7)

Comparación entre el documento "Servyar G&C - requerimientos.docx" (definiciones y cambios pedidos por el cliente el 16/7) y el estado actual de la app, con un plan de implementación por fases.

Decisiones de alcance ya acordadas:
- **Biometría en fichada**: se implementa solo foto óvalo (cámara) en esta etapa. Huella dactilar queda documentada como fase futura que requeriría una app nativa (no es viable de forma confiable en una PWA).
- **Restricción de IP/host**: se agrega un chequeo a nivel app (además de la recomendación de reforzarlo con infraestructura/firewall, que queda fuera del código).
- **Reclamos**: se construye primero el formulario manual dentro de la app. La automatización por email → ticket queda fuera de este plan.
- **Alcance**: plan completo, cubre los 6 bloques del documento del cliente, organizado por fases con dependencias técnicas (no en el orden literal del documento, ver justificación abajo).
- **Sin datos legacy**: la app nunca pasó a producción con datos reales (solo demo/pruebas). Esto habilita cambios directos y limpios en todo el plan — renombrar/reestructurar colecciones y campos de PocketBase, cambiar enums, renombrar módulos y carpetas — sin capas de compatibilidad hacia atrás ni fallback para datos con la forma vieja. Donde versiones anteriores de este plan mencionaban "migración incremental" o "fallback legacy", se reemplazó por el cambio directo.

---

## Assets de referencia recibidos (`docs/`)

El usuario agregó 4 archivos a `docs/` que resuelven (parcialmente) los puntos marcados como "Ver pendientes para Agos" en el documento original del cliente.

### Planilla de presentismo real (`Modelo Planilla presentismo Servyar*.jpeg`, `Planilla Presentismo - BGH Central.xlsx`)
Es la planilla que usa hoy Servyar en papel/Excel para un servicio real (BGH Central, Av. Brasil 731 - Constitución, CABA). El Excel confirma exactamente el mismo layout que las fotos (misma plantilla, en blanco). Da el diseño concreto de lo que el documento de requerimientos llamaba "modelo de asistencia semanal":
- **Período de 26 días, no mes calendario**: cada planilla cubre del día 26 del mes anterior al día 25 del mes en curso (nota impresa: "los certificados médicos deberán presentarse antes del 25 de cada mes"). Ej.: la planilla "JULIO 2026" cubre del 26/06 al 25/07; la "JUNIO 2026" del 26/05 al 25/06.
- Columnas: `Leg.` (legajo), `Nombre`, luego una columna por día del período (hasta 31 columnas — hay que contemplar meses con menos días), y al final **`PASO A`** / **`VIENE DE`** / `OBSERVACIONES` — para anotar cuando un empleado se trasladó a otro servicio a mitad de período. Esto no está contemplado hoy en el modelo de `Asignacion`/`Turno` más que como fechas de vigencia.
- Leyenda de esquema de turno en el encabezado: **"5x8hs / 5x4hs"** — confirma los dos presets que ya contemplaba la Fase 3.
- Trae una **segunda tabla "HORAS EXTRAS"** con la misma estructura de columnas (día por día, Paso a/Viene de/Observaciones), dentro de la misma hoja — hoy el HHEE (Fase 8) no está pensado para mostrarse junto al presentismo del servicio.
- En el ejemplo completado (planilla "JUNIO 2026"), las celdas se llenan con la **cantidad de horas trabajadas ese día** (no solo presente/ausente), consistente con el modelo de horario configurable de la Fase 3.
- **Pregunta abierta, no resuelta en este plan**: `Liquidacion.periodo` hoy usa mes calendario (`'YYYY-MM-01'`). Puede ser intencional (el corte administrativo de presentismo del día 26 es distinto del período de liquidación de sueldo) o puede ser algo a alinear — validar con el cliente antes de tocar Liquidaciones.

Impacto concreto: ver ajustes en **Fase 9** más abajo (tablero + planilla exportable con este mismo formato).

### Formulario de Capacitación (`Capacitacion S&H Torre San Martin 344 02.06.2026.pdf`)
Formulario real ya usado en obra, con base legal (Ley Nacional N° 19.587 de Higiene y Seguridad en el Trabajo, Decreto 351/79, Anexo I Título VII Cap. 21, Dec. 911/96). Trae campos que **no existen hoy** en `Capacitacion` (`src/modules/supervision/types.ts`):
- `lugar` (dirección del sitio donde se dictó — hoy solo hay `servicio`, no un campo libre de lugar)
- Lista de **varios temas** tratados en una misma capacitación (hoy `tema` es un único string)
- Datos del **capacitador**: nombre, título profesional y matrícula — es una persona externa (no necesariamente un usuario de Servyar), distinto del campo `supervisor` que hoy referencia un usuario interno
- Confirma que "adjuntar registro fotográfico como comprobante" (ya contemplado en Fase 6) significa subir la foto/escaneo de esta planilla firmada, no una foto de la capacitación en curso

También muestra el **logo real de ServYar S.A.** (isotipo + wordmark), aunque en baja resolución por ser la foto de un papel impreso.

**Decisiones del usuario sobre estos assets**:
- El **formulario de "visita de supervisor"** sigue pendiente — este PDF es de Capacitaciones, no de Visitas de Servicios. `VisitasTab.tsx` queda sin cambios hasta recibir ese modelo específico.
- El logo escaneado **no se usa como placeholder** — se mantiene el texto "Servyar SA" en el header/login hasta recibir el archivo oficial en alta resolución.

---

## 0. Validaciones sobre el repo actual

- No existe `pocketbase/pb_hooks/` — cualquier automatización server-side (cron de las 11 AM, validación de IP) requiere crearla desde cero. Hoy PocketBase corre sin hooks custom.
- El sistema de alertas (`src/modules/alertas`) es 100% client-side: se recalcula en cada carga de página cruzando colecciones vía React Query. No hay tabla `alertas` persistida.
- `uniformes` ya es un submódulo separado en `src/modules/deposito/uniformes/`, embebido en el legajo de personal vía `UniformesTab`.
- `capacitaciones` vive dentro de `src/modules/supervision/`, con vistas tanto por servicio como por empleado.
- Ya existe el patrón de foto vía `<input type="file" accept="image/*" capture="...">` en `VisitasTab.tsx` — se reutiliza para "foto óvalo", en vez de implementar captura de video en vivo con `getUserMedia`.
- Roles actuales: `admin | supervisor | gerencia | operario` (4), definidos en `src/hooks/useAuth.ts` y `src/modules/usuarios/types.ts`. `ROLES_GESTION = ['admin','supervisor','gerencia']` — hoy casi sin diferenciación real entre esos tres.
- El umbral de tardanza/salida anticipada está hardcodeado (`ENTRADA_LIMITE_MIN`, `SALIDA_FT_MIN`, `SALIDA_PT_MIN`, `GEO_METROS`) en `AsistenciaEmpleadoTab.tsx`, no en el modelo de datos.

---

## Orden de fases (no literal al documento del cliente)

El documento numera 1→6, pero **roles (punto 2)** y el **modelo de Turno (parte del punto 6)** son prerequisitos estructurales de casi todo lo demás. Orden recomendado:

```
Fase 0  Base técnica compartida (branding parametrizable, cola offline, infra de cron)
Fase 1  Roles y matriz de permisos            ← bloquea Fases 2, 4, 5, 6, 8, 9
Fase 2  Seguridad de acceso (login: captcha, recuperar contraseña, IP)
Fase 3  Modelo de Turno/horario configurable  ← bloquea Fase 9 (tablero semanal)
Fase 4  Fichadas: selector de persona, foto óvalo, cola offline, geo/horario
Fase 5  Alertas: ausentismo 11 AM (cron), alertas críticas de geo/horario
Fase 6  Sidebar en 2 bloques + módulos nuevos top-level (Uniformes, Capacitaciones, Reclamos)
Fase 7  Depósito: fotos obligatorias, historial de máquinas, filtro por servicio, costos en pedidos
Fase 8  Horas Extra: modelo de solicitud/aprobación + botón en fichada
Fase 9  Control de Asistencia: tablero semanal por servicio + feriados por servicio
```

Por qué este orden y no el del documento:
- **Fase 1 antes que 4/6/8/9**: el rol "Encargado" fichando por otra persona, el nuevo sidebar por rol, y quién aprueba horas extra necesitan la matriz de roles ya definida. Hacerlo después implica reescribir permisos dos veces.
- **Fase 3 antes que 9**: el tablero semanal necesita sumar horas contra un horario esperado. Si ese horario sigue siendo el enum `full_time/part_time` con constantes globales, el tablero no puede calcular tardanza/faltante correctamente.
- **Fase 0 (cola offline) antes de Fase 4**: conviene definir la interfaz de "encolar fichada" antes de sumarle foto + selector de persona al mismo formulario.

---

## Fase 0 — Base técnica compartida

**0.1 Branding parametrizable** (bloqueado por assets pendientes de "Agos")
- Hoy el logo es texto hardcodeado ("Servyar SA") en `AppShell.tsx` y `LoginPage.tsx`; la paleta es Tailwind genérica (`teal-600`/`slate-900`), sin confirmar que sea la de marca.
- Crear `src/components/ui/Logo.tsx` con fallback al texto actual, para que el día que llegue el logo en alta resolución sea solo soltar el archivo en `public/`.
- Documentar en `branding.ts` que la paleta está pendiente de confirmación de marca.

**0.2 Cola offline con reintento horario (fichadas)**
- Agregar `dexie` como dependencia.
- `src/lib/offlineQueue.ts`: tabla Dexie de fichadas pendientes.
- `src/hooks/useOfflineSync.ts`: reintenta al reconectar y cada 60 min mientras la app esté abierta. **Limitación a documentar**: sin Background Sync API, el reintento horario solo corre con la app/PWA abierta.

**0.3 Infraestructura de cron server-side**
- Crear `pocketbase/pb_hooks/main.pb.js` (prerequisito de Fase 5). Validar primero cómo se hace el deploy de PocketBase (carpeta `fly-pocketbase/`) para confirmar que los hooks se sirven igual en producción.

---

## Fase 1 — Matriz de roles y permisos (mayor riesgo del plan) — ✅ implementada (21/7)

- `RolUsuario` ampliado de 4 a 7 valores: `admin | gerencia | administracion | operaciones | supervisor | encargado | operario`. `admin` se mantiene como rol técnico separado de `gerencia` para no perder el gate actual de `/usuarios` (sigue sin confirmar si Gerencia también debe entrar ahí — constante `PERMISOS.usuarios` fácil de ampliar).
- Campo `encargado` (relation a `empleados`) agregado en la colección `empleados`, con selector en el alta/edición de empleado.
- `src/lib/permissions.ts`: matriz declarativa `PERMISOS[modulo][accion] = roles[]` + función `can(rol, modulo, accion)`, expuesta desde `useAuth()` como `can(modulo, accion)`. Se migraron de una sola vez los ~31 archivos que consultaban `rol`/`canManage` — sin capa de compatibilidad, ya que la app no tiene datos de producción que proteger.
- Guards: `OperarioGuard` ahora bloquea `operario` **y** `encargado` de las rutas de gestión; `AdminGuard` usa `can('usuarios','ver')` en vez de comparar `rol` directo.
- PocketBase: se reescribieron las reglas de rol (`createRule`/`updateRule`/`deleteRule`) de 12 colecciones que ya las tenían hardcodeadas a los 3 roles viejos (`asignaciones`, `licencias`, `asistencias`, `liquidaciones`, `novedades`, `hhee`, `operativos`, `asignaciones_operativo`, `presupuestos`, `uniformes`, `evaluaciones`, `costos_servicio`) — sin este cambio, los roles nuevos (`administracion`, `operaciones`) recibían 403 de la API aunque el frontend los dejara pasar. Aplicado en PocketBase local vía Import collections.

**Matriz final** (afinada en la reunión del 21/7, ver más abajo): Gerencia = full power. Administración pierde lo gerencial (costos, control/evaluación de supervisión). **Operaciones ve todo en modo lectura por defecto**, con edición habilitada solo en: servicios, depósito, clientes, y los "subitems de servicio" (uniformes, capacitaciones, visitas, reclamos) — nunca horas trabajadas (asistencia/hhee) ni perfiles de empleados (personal), y tampoco `operativos` (no está en la lista explícita). Supervisor ve servicios/asistencia sin editar, y solo puede crear visitas y pedidos de insumos. Encargado solo gestiona fichadas de su equipo — **rol provisional**: en la reunión del 21/7 el cliente aclaró que todavía no está definido si Encargado va a tener login de escritorio o va a ser solo app mobile; si cambia el alcance, este rol puede reducirse o eliminarse.

**Pendiente de Fase 1** (no bloquea, pero quedó fuera de esta pasada): 9 colecciones que ya eran de acceso abierto (`clientes`, `servicios`, `visitas`, `capacitaciones`, `maquinas`, `materiales`, `mantenimientos_maquinas`, `documentos`, `localizaciones`) siguen con reglas `@request.auth.id != ""` en PocketBase — el nuevo control de acceso por rol solo se aplica en el frontend para esas 9, no a nivel de API.

---

## Aclaraciones de la reunión del 21/7 (afectan fases futuras)

- **Supervisor — módulo mobile dedicado: FUERA DE ALCANCE de este equipo.** El cliente pidió una pantalla propia en una app mobile, por servicio, con solo 2 acciones ("Agregar visita" —asociable a un reclamo— y "Agregar pedido"). El usuario confirmó (21/7) que el desarrollo mobile no lo hace este equipo — no construir esta pantalla acá. El permiso ya quedó resuelto en `permissions.ts` por si ese otro equipo consume la misma API de PocketBase (`supervision.crear` incluye a `operaciones` y `supervisor`; `reclamos.crear` incluye a `supervisor`), pero la UI no es tarea de este repo.
- **Supervisor — GPS tracking de lugares visitados: también FUERA DE ALCANCE**, mismo motivo que el módulo mobile (lo desarrolla el otro equipo). Queda anotado acá solo como contexto de producto, no como tarea pendiente de este repo.
- **Reclamos ↔ Visitas**: cuando se construya el módulo Reclamos (Fase 6), la `Visita` debería poder asociarse opcionalmente a un `Reclamo` (campo `reclamo?: string` relation). Anotado para no perderlo al llegar a esa fase.
- **Operativos, corregido**: en la primera pasada de Fase 1 había dejado a `operaciones` con permiso de editar `operativos` (lo agrupé junto con servicios/depósito). La aclaración del 21/7 deja claro que el alcance de Operaciones es una lista cerrada (servicios, depósito, clientes, subitems de servicio) — `operativos` no está ahí, así que quedó en modo solo-lectura para Operaciones. Ya corregido en `permissions.ts` y en las reglas de PocketBase (`operativos`, `asignaciones_operativo`).

---

## Fase 2 — Seguridad y acceso (Login) — ✅ implementada (21/7), pb_hooks sin probar todavía

- **Recuperar contraseña**: `src/pages/OlvideContrasenaPage.tsx` (`requestPasswordReset`) + `src/pages/RestablecerContrasenaPage.tsx` (`confirmPasswordReset`, lee `?token=` de la URL), rutas públicas `/olvide-password` y `/restablecer-password`, link agregado en `LoginPage.tsx`. Sin dependencias de servidor nuevas — pero el email solo sale si PocketBase tiene SMTP configurado (no verificado, es infraestructura, no código).
- **Captcha**: `src/components/ui/Turnstile.tsx` (widget de Cloudflare Turnstile) en `LoginPage.tsx`, con site key de prueba (`1x00000000000000000000AA`, siempre aprueba, funciona sin cuenta de Cloudflare) hasta que se configure `VITE_TURNSTILE_SITE_KEY` con la real. El botón de login queda deshabilitado hasta resolver el challenge. Verificación server-side en `pocketbase/pb_hooks/captcha.pb.js` (nuevo endpoint `POST /api/verify-captcha`, llama a la API de Cloudflare) — **diseño fail-open**: si `TURNSTILE_SECRET_KEY` no está configurada o Cloudflare no responde, no bloquea el login; solo bloquea si Cloudflare confirma explícitamente que el token es inválido.
- **IP/host a nivel app**: `pocketbase/pb_hooks/ipWhitelist.pb.js`, hook `onRecordAuthWithPasswordRequest` sobre `users` — mismo diseño fail-open (sin `configuracion_sistema` o sin IPs cargadas → no restringe). Colección nueva `configuracion_sistema` (campo `ips_permitidas`, admin-only) + pantalla `src/modules/configuracion/pages/ConfiguracionPage.tsx` en `/configuracion` (sidebar → Sistema, solo admin).

**🔴 Sin probar contra una instancia real de PocketBase** — es el primer hook JS de este proyecto y no hay forma de validar la sintaxis de la JSVM sin arrancar PocketBase. Antes de confiar en esto (y antes de cualquier deploy a producción):
1. Copiar/enlazar `pocketbase/pb_hooks/` junto al binario de PocketBase local y reiniciarlo — si no arranca, hay un error de sintaxis en uno de los dos archivos.
2. Sin `TURNSTILE_SECRET_KEY` configurada, `/api/verify-captcha` debe responder `{success:true, warning:"captcha not configured"}` — probar con curl/Postman.
3. Cargar una IP en `/configuracion` que NO sea la propia y confirmar que el login rechaza; vaciar el campo y confirmar que vuelve a andar.
4. `fly-pocketbase/Dockerfile` ahora hace `COPY pocketbase/pb_hooks ./pb_hooks` — esto requiere que el build context de `fly deploy` sea la raíz del repo, no `fly-pocketbase/` (ver comentario en el Dockerfile con el comando exacto). No se probó un deploy real.
5. Falta configurar `TURNSTILE_SECRET_KEY` como secret en Fly.io y crear el widget real en el dashboard de Cloudflare (hoy usa la site key de test, que aprueba siempre).
6. Import collections en PocketBase local con el `pb_schema.json` actualizado (agrega `configuracion_sistema`).

---

## Fase 3 — Modelo de Turno/horario configurable (segundo mayor riesgo) — ✅ implementada (21/7)

- Colección `asignaciones`: el campo `turno` (era `text`, sin enum real server-side) fue reemplazado por `horario_json` (`type: "json"`, mismo patrón que `pedidos_materiales.items`) con horario por día de semana (`lunes`...`domingo`, cada uno opcional → un día ausente del objeto = no laboral esa semana para esa asignación). Sin datos legacy que migrar, se borró `turno` directamente.
- `src/modules/asignaciones/types.ts`: nuevos tipos `DiaSemana`, `HorarioDia` (`{entrada, salida}` en `"HH:MM"`), `HorarioSemana` (`Partial<Record<DiaSemana, HorarioDia>>`).
- `src/modules/asignaciones/utils.ts` (nuevo): `horarioEsperadoDia(asignacion, fecha)` (devuelve el `HorarioDia` del día de semana correspondiente o `null` si no es laboral), `umbralesDia(horario)` (aplica 15 min de gracia sobre entrada/salida — mismo criterio que las constantes viejas `ENTRADA_LIMITE_MIN`/`SALIDA_FT_MIN`/`SALIDA_PT_MIN`, ahora eliminadas), `resumenHorario()` para mostrar el horario en badges, y presets `PRESET_FULL_TIME`/`PRESET_PART_TIME` (L-V 09-17 / L-V 09-13, "5x8hs / 5x4hs" de la planilla real). Cubierto por `utils.test.ts` (9 casos: mapeo de día de semana, horario esperado, umbrales, resumen).
- `AsistenciaEmpleadoTab.tsx`: `analizarDia()` ahora usa `horarioEsperadoDia`/`umbralesDia` en vez de las constantes globales. Cambio de comportamiento importante (mejora, no regresión): antes `ausente`/`tieneAsignacion` no distinguían días de semana, así que un sábado dentro del rango de vigencia de una asignación Lunes-Viernes podía marcarse incorrectamente como "ausente". Ahora hay un campo nuevo `esDiaLaboral` (¿el horario configurado incluye ese día de semana?) que gatea `ausente` y las métricas de "laborables" — los días no configurados se muestran neutros, no en rojo.
- `AsignacionesTab.tsx`: el `<select>` de Turno se reemplazó por un toggle **Simple** (dropdown con los 2 presets) / **Combinado** (7 filas día + checkbox + hora entrada/salida, `<input type="time">` uncontrolled con `defaultValue`, checkboxes controlados para mostrar/ocultar cada fila). El modo "Simple" solo aplica un preset de UI — sigue escribiendo `horario_json` como cualquier otro caso, no es un modo de datos aparte.
- Nueva colección `feriados_servicio` (`servicio` relation, `fecha`, `descripcion`, índice único `servicio+fecha`) + módulo mínimo `src/modules/feriados/` (`types.ts`/`api.ts`/`hooks/useFeriados.ts`, sin UI todavía — se consume recién en Fase 9, por ahora se cargan feriados vía el admin UI de PocketBase si hace falta antes de esa fase).

**Verificación**: `pnpm build`/`tsc -b`, `pnpm lint`, `pnpm test` (217 tests, incluye los 9 nuevos de `utils.test.ts`) todos verdes. **Falta probar manualmente contra datos reales** (crear una asignación con preset simple y otra combinada con sábado distinto, y confirmar que `AsistenciaEmpleadoTab` calcula tardanza/ausencia correctamente) — recomendado antes de dar la fase por cerrada del todo. **Cambio de schema pendiente de importar en PocketBase local**: `pocketbase/pb_schema.json` tiene `asignaciones.horario_json` (reemplaza a `turno`) y la colección nueva `feriados_servicio` — avisar al usuario para que reimporte el schema (Configuración → Import collections) antes de crear/editar asignaciones, si no las escrituras van a fallar contra el schema viejo.

---

## Fase 4 — Fichadas: selector de persona, foto óvalo, cola offline, geo/horario — ✅ implementada (21/7)

- **Modelo de Encargado corregido antes de esta fase** (surgió al testear Fase 3, con impacto directo en Fase 4): el cliente aclaró que cada *servicio* tiene su propio Encargado además del Supervisor — no es una relación 1:1 fija por empleado como se había modelado en Fase 1. Se reemplazó `Empleado.encargado` (self-relation, nunca llegó a consumirse) por `Servicio.encargado`/`encargado_nombre` (mismo patrón que `supervisor`/`supervisor_nombre`, campo Text con el id del empleado — no relation nativa, igual que `supervisor`). El "encargado de un empleado" ahora se **deriva** siempre desde el servicio donde tiene una asignación activa, nunca se guarda en el propio Empleado. Nueva función `getEmpleadosACargo(encargadoEmpleadoId)` en `src/modules/personal/api.ts`: busca servicios con ese encargado → asignaciones activas en esos servicios → empleados distintos. El campo "Intendente / encargado" de Contacto del sitio (el contacto del cliente en el edificio, no un empleado de Servyar) se renombró a "Intendente del edificio" para no confundir los dos conceptos.
- **Fichar por otro (Encargado → Empleado)**: `src/components/ui/BuscadorPersona.tsx` (nuevo, primer combobox buscable del repo — hoy todo lo demás es `<select>` plano) — cuando `rol === 'encargado'`, `FichadaPage.tsx` muestra este selector con `getEmpleadosACargo()` antes de la pestaña de fichar; si solo hay una persona a cargo se preselecciona sola. Para `operario` el flujo no cambió (sigue fichando para sí mismo vía `useEmpleadoByUsuario`).
- **`registrado_por`**: campo nuevo en `asistencias` (relation a `users`), se completa con el id del usuario Encargado solo cuando ficha por otro — para operario fichando para sí mismo queda vacío. **Sigue sin resolver** el punto legal/auditoría que señalaba el plan (¿alcanza este registro o hace falta confirmación biométrica del empleado real?) — no bloqueante, documentado como pendiente de validar con el cliente.
- **Foto óvalo**: `src/components/ui/FotoOvalo.tsx` (nuevo) — mismo patrón de `<input type="file" accept="image/*">` que `VisitasTab.tsx` pero con `capture="user"` (cámara frontal) y una guía ovalada vía `border-radius: 50%` sobre un contenedor alto/angosto. Campo `foto` nuevo en `asistencias` (file, igual convención que `visitas.foto`). Es obligatoria: el botón de fichar queda deshabilitado sin foto.
- **Cola offline (Fase 0 + Fase 4 combinadas)**: se agregó la dependencia `dexie` (primera vez en el repo). `src/lib/offlineQueue.ts` (tabla Dexie `fichadasPendientes`) + `src/hooks/useOfflineSync.ts` (reintenta al reconectar vía evento `online` y cada 1h mientras la app esté abierta — **limitación documentada**: sin Background Sync API, no reintenta con la app cerrada). `handleFichar()` en `FichadaPage.tsx` detecta fallo de red (`status === 0` o `!navigator.onLine`, no cualquier error — un 400/403 real se sigue mostrando como error, no se encola indefinidamente) y encola en vez de fallar. Badge de pendientes nuevo en `AppShell.tsx` (`FichadasPendientesBadge`, ícono `CloudOff` junto a las alertas). `useOfflineSync` está implementado con `useQuery`/`useMutation` de React Query en vez de `useEffect`+`useState` manual — la variante manual violaba el lint `react-hooks/set-state-in-effect` del repo.
- **Geo/horario incorrecto**: sigue sin bloquear el guardado, como pedía el cliente — la alerta real (comparar `distancia_metros` contra `horario_json`) queda para Fase 5, sin duplicar lógica.

Archivos de mayor cambio: `src/modules/asistencia/pages/FichadaPage.tsx`, `src/modules/personal/api.ts`, `src/modules/servicios/{types.ts,pages/ServicioFormPage.tsx,pages/ServicioDetailPage.tsx}`.

**🔴 Pendiente en PocketBase local**: además del cambio de Fase 3, el schema ahora también tiene `servicios.encargado`/`encargado_nombre`, `asistencias.foto`/`registrado_por`, y ya no tiene `empleados.encargado` — reimportar `pocketbase/pb_schema.json` de nuevo antes de seguir probando.

**Verificación**: `tsc -b`, `pnpm lint` (0 errores nuevos — los 7 preexistentes del repo siguen igual) y `pnpm test` (217 tests) verdes. `pnpm build` (Vite) **falla**, pero por un motivo no relacionado a esta fase: `public/logoIcon.png` y `public/favicon.png` (agregados directamente por el usuario, el logo real de la marca) pesan 4.48MB y 3.69MB, superan el límite de precacheo de `vite-plugin-pwa` (2MB por archivo) y rompen el paso final del build. Falta decidir: comprimir esos assets, o excluirlos del precache de la PWA en `vite.config.ts`.

---

## Fase 5 — Alertas: ausentismo 11 AM + alertas críticas ✅ implementada (23/7)

- **Ausentismo en tiempo real**: `pocketbase/pb_hooks/ausentismo.pb.js`, `cronAdd("ausentismo_11am", "0 11 * * *", ...)`. Cruza `asignaciones` activas vigentes hoy (día de semana presente en `horario_json`) contra `asistencias` de tipo entrada de hoy; por cada empleado ausente crea un registro en la nueva colección persistida `alertas_sistema` (primera vez que el sistema deja de ser 100% client-side — `Sistemaalertas.md` actualizado). Idempotente: `findFirstRecordByFilter` antes de crear + índice único `(tipo, empleado, fecha)` como segunda barrera. Escrito "fail-open" igual que los otros hooks: error buscando asignaciones aborta esa corrida (se reintenta sola al otro día), error en una asignación puntual se loguea y sigue con el resto. Envío de mail (extensión opcional sujeta a SMTP) **no implementado** — quedó fuera de esta pasada, no estaba bloqueando nada más.
  - ⚠️ **Pendiente de confirmar**: el cron corre en el huso horario del proceso de PocketBase, no necesariamente horario de Argentina (Fly.io suele correr en UTC) — falta confirmar el TZ real del server en producción antes de asumir que dispara a las 11:00 hora Argentina.
- **Alertas críticas de geo/horario**: resueltas 100% client-side en `useAlertas.ts`, sin cron. Nuevos tipos `geo_incorrecta` (fichada de hoy con `distancia_metros > GEO_METROS`) y `horario_incumplido` (primera entrada de hoy pasado el umbral de `horario_json`), ambos severidad `critica`. Reusan `horarioEsperadoDia`/`umbralesDia` de `asignaciones/utils.ts` — sin duplicar lógica con `AsistenciaEmpleadoTab.tsx`. Nueva query `useAsignacionesActivasConHorario()` (variante de `useAllAsignacionesActivas()` con `horario_json`/`fecha_desde`/`fecha_hasta` incluidos, para no engordar el payload de los consumidores existentes de la query original). `GEO_METROS` se movió de `AsistenciaEmpleadoTab.tsx` a `src/modules/asistencia/constants.ts`, compartido entre ambos.
- Nuevo `src/modules/alertas/api.ts` (antes el módulo no tenía uno — todo era 100% cómputo) con `getAlertasSistemaHoy()`, y `hooks/useAlertasSistema.ts` (`useAlertasSistemaHoy`) que `useAlertas.ts` mezcla con el resto del feed (id `sistema-{record.id}`).

**🔴 Pendiente en PocketBase local**: además de lo ya pendiente de Fase 3/4, ahora también hay que reimportar el schema por la nueva colección `alertas_sistema`, **y reiniciar el proceso de PocketBase** para que registre el cron de `ausentismo.pb.js` (los `pb_hooks/*.pb.js` se cargan al boot).

**Verificación**: `tsc -b`, `npm run lint` (0 errores nuevos — los 7 preexistentes siguen igual) y `npm test` (217 tests) verdes. `npm run build` verde.

---

## Fase 6 — Sidebar en 2 bloques + módulos nuevos top-level ✅ implementada (23/7)

- `AppShell.tsx`: sidebar reestructurado a **Bloque "Operación"** (Inicio, Personal, Asistencia, Control) y **Bloque "Gestión"** (Clientes, Servicios, Operativos, Depósito, Presupuestos, Uniformes, Capacitaciones, Reclamos), + **Sistema** (Alertas, Usuarios/Configuración) sin cambios. Implementado como `buildGruposGestion(can)`: cada entrada de nav declara `visible: (can) => boolean` contra la matriz de `permissions.ts`, en vez de un array fijo por rol — un link solo aparece si `can(modulo,'ver')` es true, y un grupo entero desaparece si queda sin items. `operario`/`encargado` siguen con sus arrays curados aparte (no derivados de la matriz, son flujos deliberadamente reducidos). Esto corrigió una desincronización real preexistente: la sidebar vieja mostraba "Control"/Presupuestos a roles que la matriz ya decía que no debían verlos (ej. `administracion` en Control) — quedó documentado que la ruta en sí (`/supervision`, `/presupuestos`) todavía no tiene guard por rol más allá de `OperarioGuard`, solo el link desapareció.
  - Se agregó **Operativos** al Bloque "Gestión" aunque el texto original del plan no lo listaba explícitamente — es un módulo ya construido y con nav propio desde antes; omitirlo hubiera sido una regresión no pedida, no una limpieza.
- **Uniformes**: promovido de `src/modules/deposito/uniformes/` a `src/modules/uniformes/` (movido con `git mv`, no duplicado). `LegajoPage.tsx` sigue reusando `UniformesTab` embebido (con un nuevo selector de servicio opcional en el form). Nueva página top-level `/uniformes` (`UniformesPage.tsx`) — lista todos los uniformes de todos los empleados, filtro por servicio, alta vía `BuscadorPersona`. Tipo `ambo` agregado a `TipoUniforme`. Campo `servicio` (relation opcional) agregado a la colección. Alertas nuevas en `useAlertas.ts`: `uniforme_renovacion` (10 meses desde `fecha_entrega`, ventana de aviso de 30 días igual que preocupacional, severidad advertencia) y `uniforme_estacional` (recordatorio fijo cada abril, severidad info, no depende de datos — no se creó un tipo de prenda "campera" separado, la alerta es un recordatorio genérico).
- **Capacitaciones**: promovido de `src/modules/supervision/` a `src/modules/capacitaciones/` (types/api/hooks/components movidos, `SupervisionPage.tsx` perdió la tab "Capacitaciones"). Extendido según el PDF de referencia: `tema` (único) → `temas` (Text multilínea), + `lugar`, `capacitador_nombre`, `capacitador_matricula`, `foto` (comprobante — mismo patrón de 2 requests que `visitas.foto`). Nueva página top-level `/capacitaciones`. De paso se corrigió un bug real encontrado al mover el código: `createCapacitacion`/`updateCapacitacion` hacían `JSON.stringify(empleados_presentes)` antes de mandarlo a un campo PocketBase `type: "json"` — quedaba doble-serializado (string en vez de array), rompiendo silenciosamente `Array.isArray(...)` en la UI de "asistentes". Se sacó el `JSON.stringify` manual.
- **Reclamos** (módulo nuevo): colección `reclamos` (`cliente` relation requerida, `servicio` relation opcional, `titulo`, `descripcion`, `estado` texto abierto/en_progreso/resuelto/cerrado, `prioridad` texto baja/media/alta, `fecha`, `responsable` texto libre, `resolucion`, `creado_por` relation a users — siguiendo el patrón de auditoría de `Visita.supervisor`/`Capacitacion.supervisor`, no estaba pedido explícitamente pero es el patrón establecido en cada colección similar del repo). Módulo completo (`types.ts`/`api.ts`/`hooks`/`components/ReclamosTab.tsx`/`pages/ReclamosPage.tsx`). Sin automatización de mail, como estaba decidido. `Visita` ganó un campo `reclamo` (relation opcional) y el form de "Nueva visita" ahora ofrece asociarla a un reclamo abierto/en progreso del mismo servicio.
- **Unificación de `VisitasTab`**: se eliminó `servicios/components/VisitasTab.tsx` (versión "conformidad": fecha/responsable/conformidad, sin geo/foto — y sin ningún chequeo de permisos, cualquiera podía borrar cualquier visita). Quedó una sola implementación en `supervision/components/VisitasTab.tsx`, ahora con un prop `servicioId?: string` opcional: sin el prop se comporta como la vista global de `/supervision` (con selector de servicio en el form), con el prop se usa embebida en `ServicioDetailPage.tsx` (oculta el selector, ya viene fijado por contexto). Se le agregaron los chequeos de permiso que le faltaban (`can('supervision','crear')` para el FAB, `can('supervision','editar')` para poder borrar) — antes no existían en ninguna de las dos versiones originales.

**🔴 Pendiente en PocketBase local**: reimportar `pocketbase/pb_schema.json` de nuevo — se suma la colección nueva `reclamos`, el campo `uniformes.servicio`, el rename `capacitaciones.tema`→`temas` + los 3 campos nuevos (`lugar`/`capacitador_nombre`/`capacitador_matricula`/`foto`), y `visitas.reclamo`. No requiere reiniciar PocketBase (a diferencia de Fase 5) — son solo cambios de schema, no hooks nuevos.

**Verificación**: `tsc -b`, `npm run lint` (0 errores nuevos — los 7 preexistentes siguen igual) y `npm test` (217 tests) verdes. `npm run build` verde.

---

## Fase 7 — Depósito: fotos obligatorias, historial de máquinas, filtro por servicio, costos ✅ implementada (23/7)

- **`pedidos_materiales`**: campo `foto` nuevo (obligatoria en el frontend — botón "Tomar foto" antes de poder enviar/guardar el pedido, igual patrón que visitas/capacitaciones; el campo en sí es opcional a nivel de schema, como todos los `foto` del repo, porque el flujo real es "crear JSON → subir archivo en un segundo request"). Campo `costo_total` (number) — editable solo al momento de aprobar (`PedidoDetailPage.tsx`), y solo visible/editable para roles con `can('costos', 'ver'/'editar')` — se reusó el mismo permiso `costos` (gerencial) que ya gatea `CostosTab.tsx`, en vez de crear un permiso nuevo.
- **`maquinas`**: campo `foto` nuevo (opcional, con preview en el form). Se reusó `mantenimientos_maquinas` agregando `tipo` (`mantenimiento` | `traslado`) y `servicio` (relation opcional) para modelar el historial real de "por qué servicios pasó la máquina", sin crear una colección nueva. El formulario de "nuevo registro" en `MaquinaDetailPage.tsx` cambia de campos según el tipo elegido: `traslado` pide servicio (obligatorio) y genera automáticamente una descripción ("Traslado a {servicio}") si no se completa; oculta técnico/costo/resultado, que no aplican.
  - **Bug preexistente encontrado y corregido de paso**: `ultimo_servicio_nombre` se usaba en todo el frontend (`types.ts`, `MaquinaFormPage.tsx`, `MaquinaDetailPage.tsx`) pero el campo no existía en `pocketbase/pb_schema.json` — nunca se había agregado. No relacionado con lo pedido en Fase 7, pero se tocó esa colección igual así que se agregó el campo faltante ahí mismo.
- **`MaquinasPage.tsx`**: nuevo filtro por servicio (dropdown, solo aparece si hay al menos una máquina con traslado registrado). El "servicio actual" de cada máquina se deriva del registro `tipo = traslado` más reciente (`getUltimosTraslados()` — trae todos los traslados de todas las máquinas ordenados por fecha, se toma el primero por máquina), no de un campo propio en `Maquina` — evita mantener dos fuentes de verdad. Se muestra también como columna nueva en la tabla desktop y como línea extra en las cards mobile.

**🔴 Pendiente en PocketBase local**: reimportar `pocketbase/pb_schema.json` — se agregan `pedidos_materiales.foto`/`costo_total`, `maquinas.foto`/`ultimo_servicio_nombre` (el segundo es el fix del bug preexistente), y `mantenimientos_maquinas.tipo`/`servicio`. No se tocaron hooks — no hace falta reiniciar PocketBase.

**Verificación**: `tsc -b`, `npm run lint` (0 errores nuevos — los 7 preexistentes siguen igual), `npm test` (217 tests) y `npm run build` verdes.

---

## Fase 8 — Horas Extra: modelo de solicitud/aprobación ✅ implementada (23/7)

- Cambio de modelo: de "registro retrospectivo directo" a "solicitud con flujo de estados". Se agregó a `hhee`: `estado` (pendiente/aprobada/rechazada), `servicio` (relation opcional a servicios), `creado_por`/`aprobado_por` (relation a `users`), `fecha_aprobacion`. `createRule` de la colección se amplió (antes solo admin/gerencia/administracion) para permitir que supervisor/encargado/operario también puedan crear solicitudes — `updateRule`/`deleteRule` se mantienen administrativos, así quien solicita no se autoaprueba.
- `src/lib/permissions.ts`: `hhee.crear` pasa de `ADMINISTRATIVO` a `[...ADMINISTRATIVO, 'supervisor', 'encargado', 'operario']`; se agregó la acción `hhee.aprobar` (`ADMINISTRATIVO`) para gatear los botones Aprobar/Rechazar, separada de `editar` (que sigue habilitando la edición completa del registro desde el legajo).
- `FichadaPage.tsx`: botón "Cargar Extra" debajo del botón principal de fichada — abre un formulario inline (tipo, horas, observaciones) y crea un `hhee` en estado `pendiente`, con `fecha` de hoy, `servicio` tomado del servicio seleccionado para fichar (si hay), y `creado_por` = usuario logueado (empleado para sí mismo, o encargado fichando por su equipo).
- Nueva página `src/modules/hhee/pages/AprobacionHHEEPage.tsx` (ruta `/hhee`, bloqueada para operario/encargado por `OperarioGuard`, ítem nuevo "Horas Extra" en el sidebar bloque Operación): lista las solicitudes `pendiente` de todos los empleados con acciones Aprobar/Rechazar (gateadas por `can('hhee','aprobar')`), más un formulario para cargar una solicitud a futuro para cualquier empleado (gateado por `can('hhee','crear')`, pensado para que un supervisor la cargue de antemano).
- `HHEETab.tsx` (legajo): se agregó un selector de Estado al formulario (mismo patrón que `LicenciasTab`) y un badge de estado en cada registro; si se guarda con un estado distinto de `pendiente`, se estampa `aprobado_por`/`fecha_aprobacion` con el mismo criterio que el panel dedicado.
- Nueva alerta `hhee_pendiente` (severidad `info`) en `useAlertas.ts`, alimentada por `useHHEEPendientes()`, enlaza a `/hhee`.

---

## Fase 9 — Control de Asistencia: tablero semanal + naming + colores ✅ implementada (23/7)

- **Renombrar "Asignaciones" → "Turnos"**: rename completo — colección PocketBase `asignaciones` → `turnos` (mismo id, solo cambió `name`; `createRule`/`updateRule`/`deleteRule` no se tocaron), carpeta `src/modules/asignaciones/` → `src/modules/turnos/`, `AsignacionesTab.tsx` → `TurnosTab.tsx`, tipos (`Asignacion`→`Turno`, `NuevaAsignacion`→`NuevoTurno`), hooks/funciones de API (`useAsignaciones`→`useTurnos`, `getAsignacionesActivasConHorario`→`getTurnosActivosConHorario`, etc.), la entrada `Modulo`/`PERMISOS` de `permissions.ts`, y los labels visibles en toda la app (12 archivos consumidores actualizados). También se actualizó `pocketbase/pb_hooks/ausentismo.pb.js`, que referenciaba `"asignaciones"` como string literal — sin este cambio el cron de las 11 AM habría empezado a fallar en silencio. Se aprovechó para eliminar el alias `AsignacionServicioExpand` (ya redundante, era literalmente `= Servicio`) y usar `Servicio` directo. **Colisión de nombres detectada y corregida de paso**: `Servicio.turnos_vendidos` (campo preexistente, "turnos vendidos al cliente", concepto no relacionado) se mostraba con el label corto "Turnos" en `ServicioDetailPage.tsx` — ahora dice "Turnos vendidos" para no confundirse con la nueva tab "Turnos" de asignación de personal.
- **Período de presentismo — día de corte 26**: `src/modules/asistencia/utils/periodo.ts` (`DIA_CORTE_PERIODO = 26`, `rangoPeriodo(mesEtiqueta)`, `diasDelPeriodo(mesEtiqueta)` con aritmética nativa de `Date` para cruzar correctamente meses de distinta longitud, `mesEtiquetaDe(fecha)`, `periodoLabel`, `periodoAdyacente`), cubierto por `periodo.test.ts` (17 casos: mes de 31/30/28 días, año bisiesto, cruce de año).
- **`src/modules/asistencia/utils/estadoDia.ts`**: lógica de "estado de un día" extraída de `AsistenciaEmpleadoTab.tsx` (que ahora la importa en vez de tener su propia copia, junto con un nuevo `tieneTurno: boolean` que reemplaza `tieneAsignacion`). Agrega `esFeriado`/`horasTrabajadas` a `DiaInfo`, y dos funciones nuevas: `tonoDia()` (🟢`ok`/🟡`alerta`/🔴`ausente`/⬜`neutro`, base del código de color) y `codigoDia()` (texto de celda: horas trabajadas, `"A"` ausente, `"F"` feriado). Un feriado configurado para el servicio ya no cuenta como ausente (`ausente` chequea `!esFeriado`).
- **Tablero por servicio** (`TableroServicioTab.tsx`, nueva tab "Tablero" en `ServicioDetailPage.tsx`, junto a "Turnos" — ambas gateadas por `can('turnos','ver')`, antes ninguna tab estaba gateada): grilla con Leg./Nombre (columnas sticky) + una columna por día del período + Paso a/Viene de/Horas al final. "Vista semanal" resuelta como scroll horizontal con columnas sticky + separador visual en el 1° de cada mes calendario dentro del período (no un período propio). Selector de período (mes etiqueta) con navegación prev/next. Panel colapsable de feriados del servicio (primera UI real para `feriados_servicio`, que existía desde Fase 3 sin pantalla) — crear/eliminar gateado con `can('turnos','editar')`, reutilizando ese permiso en vez de crear uno nuevo para `feriados` porque su `createRule`/`updateRule`/`deleteRule` en PocketBase ya son idénticas a las de `turnos` (`admin`/`gerencia`/`administracion`/`operaciones`).
  - **PASO A / VIENE DE**: `src/modules/asistencia/hooks/useTablero.ts` (`useTableroServicio(servicioId, mesEtiqueta)`, hook de datos compartido entre el tablero interactivo y la planilla imprimible) trae el historial completo de turnos de cada empleado de la nómina (`getTurnosHistoricosByEmpleados`, nuevo, batch por lista de ids) y detecta traslados comparando el turno de este servicio contra el turno cronológicamente adyacente (anterior/siguiente) en un servicio distinto, cuando la fecha de la transición cae dentro del período. Heurística simple (adyacencia en el historial ordenado, no fechas exactamente consecutivas) — suficiente para el caso de uso real (un empleado no tiene turnos superpuestos en dos servicios a la vez).
- **Planilla de presentismo imprimible** (`PlanillaPresentismoPage.tsx`, ruta `/servicios/:id/planilla?periodo=YYYY-MM`, gateada por `can('turnos','ver')` con guard propio además de no tener link visible sin permiso — mismo patrón `print:hidden` + `window.print()` que `PlanillaEEPP.tsx` de Fase 6, con `@page { size: A4 landscape }` inyectado vía `<style>` porque la grilla es más ancha que una A4 vertical): replica el formato de la planilla real (`Leg.`/`Nombre`/columna por día/`Paso a`/`Viene de`/`Observaciones`, esta última en blanco para completar a mano) reusando `useTableroServicio` para los mismos datos que el tablero interactivo. Sub-tabla `Horas extras` con igual layout, cruzando la nómina del período contra `hhee` en estado `aprobada` (`getHHEEAprobadasByEmpleados`/`useHHEEAprobadasByEmpleados`, nuevo, batch por lista de empleados + rango de fechas) — las `pendiente`/`rechazada` no se muestran, solo lo ya aprobado.
- La nota "Ver pendientes para Agos" sobre el modelo de asistencia semanal queda **resuelta**: el diseño de arriba está basado en la planilla real entregada.

---

## Estado general (23/7)

Fases 1 a 9 (+ Fase 0 offline, adelantada como prerequisito) implementadas — el plan completo de 10 fases está cerrado. Ninguna fase de esta tanda se probó todavía manualmente contra datos reales — el usuario va a hacer testing manual/automático de todo junto al final de la implementación, no fase por fase.

**⚠️ El proyecto pasó de pnpm a npm** (`package.json` ahora declara `packageManager: "npm@11.6.2"`, `pnpm-lock.yaml` se eliminó, `package-lock.json` es el lockfile real). Comandos: `npm run <script>` / `npx <bin>`.

**🔴 Pendiente en PocketBase local**: reimportar `pocketbase/pb_schema.json` — acumula cambios de Fase 3 (`asignaciones.horario_json` reemplaza a `turno`, colección `feriados_servicio` — la colección `asignaciones` en sí **fue renombrada a `turnos` en Fase 9**, ver abajo, así que estos campos hoy viven en `turnos`), Fase 4 (`servicios.encargado`/`encargado_nombre`, `asistencias.foto`/`registrado_por`, se borra `empleados.encargado`), Fase 5 (nueva colección `alertas_sistema`), Fase 6 (nueva colección `reclamos`, `uniformes.servicio`, `capacitaciones.tema`→`temas` + 4 campos nuevos, `visitas.reclamo`), Fase 7 (`pedidos_materiales.foto`/`costo_total`, `maquinas.foto`/`ultimo_servicio_nombre`, `mantenimientos_maquinas.tipo`/`servicio`), Fase 8 (`hhee.estado`/`servicio`/`creado_por`/`aprobado_por`/`fecha_aprobacion`, y el `createRule` de `hhee` ampliado a supervisor/encargado/operario) y Fase 9 (la colección `asignaciones` se renombra a `turnos` — mismo id, mismos campos y mismas API rules, solo cambia el `name`; ningún campo nuevo). Sin reimportar, varios módulos van a fallar o guardar campos que el schema viejo no tiene. **Fase 5 además necesita un reinicio del proceso de PocketBase** (no solo el reimport del schema) para que registre el cron de `pocketbase/pb_hooks/ausentismo.pb.js` — los hooks se cargan al boot; Fases 6, 7 y 8 no agregaron hooks nuevos, con el reimport alcanza. **Fase 9 sí requiere reiniciar PocketBase además de reimportar el schema**: `pocketbase/pb_hooks/ausentismo.pb.js` quedó actualizado para consultar la colección `"turnos"` en vez de `"asignaciones"` (string literal hardcodeado en el hook) — sin el restart, el cron sigue corriendo con el código viejo en memoria y busca una colección que ya no existe con ese nombre, así que la alerta de ausentismo de las 11 AM dejaría de generarse silenciosamente (diseño fail-open) hasta el próximo restart.

**✅ Build de producción arreglado (21/7)**: el problema no era el logo en sí — `vite.config.ts` ya esperaba `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, ninguno existía todavía, y el glob de precacheo de la PWA levantaba en su lugar cualquier `.png`/`.svg` suelto en `public/`, incluidos los 2 archivos fuente de 4.48MB/3.69MB. Se vectorizó el logo (`logoIcon.png`, transparente, 2 colores planos) con `imagetracerjs` a un `favicon.svg` limpio de 11 paths/72KB, y se generó el resto del set (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png` con fondo blanco) con `@resvg/resvg-js`. Los 2 PNG fuente de alta resolución se movieron a `docs/logo-fuente-transparente.png` / `docs/logo-fuente-fondo-blanco.png` (no se sirven, quedan disponibles si hace falta re-exportar). `index.html` corregido para apuntar a `/favicon.svg` (antes apuntaba a un PNG con `type="image/svg+xml"`, mismatch). **Pendiente, no urgente**: `public/LOGO2.png` (wordmark completo "ServYar S.A.", 49KB) ya está disponible pero todavía no se usa en ningún lado — la Fase 0.1 (branding parametrizable, `Logo.tsx`) sigue con el fallback de texto hasta que se decida usarlo.

## Puntos pendientes de "Agos" (no bloquean el plan)

| Punto | Estado |
|---|---|
| Logo alta resolución + paleta de marca | Sigue pendiente. Hay una referencia de baja resolución (foto en el formulario de capacitación, ver "Assets de referencia recibidos"), pero por decisión del usuario no se usa como placeholder — se mantiene el texto "Servyar SA" (`<Logo/>` con fallback, Fase 0) hasta el archivo oficial. Paleta sigue en `teal/slate` hasta confirmación. |
| Detalle exacto del modelo de asistencia semanal | **Resuelto** — planilla real recibida (`Planilla Presentismo - BGH Central.xlsx` + fotos), diseño aplicado en Fase 9 (período 26→25, Paso a/Viene de, sub-tabla de horas extra). |
| Formulario de supervisores en visita | Sigue pendiente (confirmado por el usuario: el PDF recibido es de Capacitaciones, no de Visitas). `VisitasTab.tsx` no se toca hasta recibir ese modelo específico. |
| ¿"Gerencia" entra a `/usuarios` junto con "admin"? | Constante `ROLES_ADMIN_USUARIOS` fácilmente editable en `permissions.ts` |
| ¿`Liquidacion.periodo` debe alinearse al corte 26→25, o seguir en mes calendario? | No se resuelve en este plan (Liquidaciones no está entre las 10 fases) — validar con el cliente antes de tocar ese módulo. |

---

## Cambios de mayor riesgo (resumen)

1. **Fase 1 (roles)** — ~32 archivos con checks de rol dispersos, migrados de una sola vez (sin capa de compatibilidad). Mitigado apoyándose en errores de TypeScript al eliminar `canManage` y pruebas manuales por rol.
2. **Fase 3 (modelo de Turno)** — cambia cálculo de tardanza/horas ya en uso, sin fallback a los umbrales viejos. Mitigado con pruebas manuales de los casos de horario simple/combinado antes de cerrar la fase.
3. **Fase 4 (fichar por otro)** — cambia el supuesto "actor = usuario logueado", con implicancia legal/auditoría. Requiere validación explícita del cliente sobre si `registrado_por` alcanza.
4. **Fase 5 (alertas persistidas)** — primera vez que el sistema deja de ser 100% client-side.
5. **Cron/hooks de PocketBase** — sin precedente en el repo; confirmar antes cómo se despliega PocketBase en producción (`fly-pocketbase/`), porque puede requerir cambios en el pipeline de deploy.
6. **Fase 9 (período 26→25)** — el cálculo de rango de días debe manejar correctamente meses con menos de 31 días (ej. febrero, abril). Cubrir `rangoPeriodo()` con test unitario dedicado (`periodo.test.ts`) antes de construir el tablero encima.

---

## Verificación end-to-end por fase

- Todas las fases: `pnpm build` y `pnpm lint` antes de cerrar, según `CLAUDE.md`.
- **Fase 1**: crear un usuario de cada uno de los 6 roles, verificar sidebar/rutas accesibles manualmente.
- **Fase 2**: captcha inválido bloquea login; flujo completo de reset de contraseña; login desde IP fuera de whitelist.
- **Fase 3**: crear una asignación con horario simple (preset full/part time) y otra combinada (sábado distinto), verificar que ambas calculan tardanza/faltante correctamente en `AsistenciaEmpleadoTab.tsx`.
- **Fase 4**: fichar como operario (sin cambios), como encargado seleccionando empleado a cargo, en modo avión (cola offline + sync al reconectar), verificar persistencia de foto.
- **Fase 5**: forzar el chequeo de las 11 AM con asignación sin fichada → alerta en `alertas_sistema` y en `/alertas`; fichar lejos del punto geográfico → alerta crítica.
- **Fase 6**: navegar el nuevo sidebar en cada rol; `LegajoPage.tsx` sigue mostrando Uniformes/Capacitaciones tras el move; crear/editar/cerrar un reclamo end-to-end.
- **Fase 7**: pedido sin foto bloquea el submit; aprobar con costo total cargado; traslado de máquina entre servicios aparece en historial y filtro.
- **Fase 8**: crear HHEE a futuro como supervisor, registrar desde fichada como empleado, aprobar/rechazar desde el panel, verificar alerta de pendiente.
- **Fase 9**: `rangoPeriodo()` devuelve el rango correcto para un mes de 31 días y uno de 28/29/30; servicio con feriado configurado no cuenta como ausente en el tablero; colores y marcador "A" contra datos reales del período; un traslado de empleado entre servicios a mitad de período aparece como `PASO A`/`VIENE DE`; la planilla exportable coincide en formato con `Planilla Presentismo - BGH Central.xlsx`.

---

## Archivos críticos a tener en cuenta

- `src/hooks/useAuth.ts`
- `src/lib/permissions.ts` (nuevo)
- `src/modules/turnos/types.ts` (renombrado desde `asignaciones/`) y `src/modules/turnos/utils.ts` (nuevo)
- `src/modules/asistencia/pages/FichadaPage.tsx`
- `src/modules/asistencia/utils/periodo.ts` (nuevo — rango de período 26→25)
- `pocketbase/pb_schema.json` y nueva carpeta `pocketbase/pb_hooks/`
- `src/components/layout/AppShell.tsx`
- `src/modules/alertas/hooks/useAlertas.ts`
