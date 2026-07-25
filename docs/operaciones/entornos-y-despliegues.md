# Entornos y despliegues

## Flujo oficial

| Rama | Entorno | Frontend | Backend | Datos |
|---|---|---|---|---|
| `develop` | Desarrollo | Vite local | PocketBase local | Ficticios |
| `staging` | Preproducción | Vercel Preview estable | `servyar-pocketbase-staging` | Ficticios |
| `master` | Producción | Vercel Production | `servyar-pocketbase` | Persistentes |

El código se promueve en el orden `develop → staging → master`. No se hacen
commits de funcionalidad directamente sobre `staging` o `master`.

## Desarrollo local

1. Copiar `.env.example` a `.env.local` y completar únicamente valores locales.
2. Iniciar PocketBase desde la raíz de `pocketbase/` para que detecte
   `pb_hooks` y `pb_migrations`:

   ```powershell
   $env:TURNSTILE_SECRET_KEY="1x0000000000000000000000000000000AA"
   $env:PB_ENCRYPTION_KEY="dev-only-key-32-characters-long!"
   ./pocketbase serve --encryptionEnv=PB_ENCRYPTION_KEY
   ```

3. Iniciar el frontend con `npm run dev`.
4. Antes de abrir un PR ejecutar `npm run ci`.

Los seeds requieren credenciales locales y se niegan a ejecutar cuando
`APP_ENV=production`.

## Auditoría de dependencias

CI ejecuta `npm run audit:production` y bloquea vulnerabilidades altas o
críticas en dependencias de producción. La excepción
`GHSA-qwww-vcr4-c8h2` está registrada por ID porque afecta exclusivamente el
modo RSC/Server Actions de React Router, mientras ServYar se compila como SPA
de Vite sin RSC ni SSR.

La excepción no habilita avisos futuros del mismo paquete: un advisory nuevo
vuelve a bloquear CI y debe analizarse por separado. Debe retirarse cuando
React Router publique una versión corregida compatible.

## Configuración inicial de Fly

La creación de aplicaciones, volúmenes y secretos se realiza una sola vez:

```powershell
fly apps create servyar-pocketbase-staging
fly volumes create pb_data_staging --app servyar-pocketbase-staging --region gru --size 1
fly secrets set TURNSTILE_SECRET_KEY="..." PB_ENCRYPTION_KEY="32-caracteres-exactos" --app servyar-pocketbase-staging

fly volumes list --app servyar-pocketbase
fly secrets set TURNSTILE_SECRET_KEY="..." PB_ENCRYPTION_KEY="32-caracteres-exactos" --app servyar-pocketbase
```

Staging puede detenerse por inactividad. Producción mantiene una sola máquina
activa porque PocketBase utiliza SQLite, realtime y tareas programadas.

## Configuración de GitHub

Crear los environments `staging` y `production`.

Secrets por environment:

- `FLY_API_TOKEN`
- `FLY_VOLUME_ID` (solo producción)
- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

Variables `PB_URL` por environment:

- `PB_URL`

Variables a nivel repositorio:

- `DEPLOY_STAGING_ENABLED=true` cuando la infraestructura de staging exista.
- `DEPLOY_PRODUCTION_ENABLED=true` después del primer ensayo productivo.

Los workflows de despliegue permanecen desactivados hasta establecer esas
variables. El workflow CI sí se ejecuta desde el primer push.

## Configuración de Vercel

- Production Branch: `master`.
- Staging usa un proyecto Vercel independiente y se despliega desde el
  workflow de la rama `staging`.
- Definir por entorno:
  - `VITE_PB_URL`
  - `VITE_GOOGLE_MAPS_KEY`
  - `VITE_TURNSTILE_SITE_KEY`
- Restringir Google Maps por hostname.
- Nunca almacenar `TURNSTILE_SECRET_KEY` o `PB_ENCRYPTION_KEY` en variables
  `VITE_*`.

## Migraciones

`pocketbase/pb_migrations` es la fuente de verdad. El baseline importa la
captura inmutable en modo extend y no elimina datos existentes.

Para cada cambio futuro:

1. Crear o generar una migración nueva.
2. Probarla sobre una base vacía y una copia de staging.
3. No modificar migraciones ya aplicadas.
4. Promover primero a staging.
5. Crear un snapshot antes de aplicarla en producción.

`pb_schema.json` queda como exportación de referencia y no se importa
manualmente en producción.

## Inicio de persistencia

La producción se considera persistente únicamente después de:

- validar el nuevo runtime de PocketBase en staging;
- verificar login, permisos, archivos, realtime, cron y recuperación de clave;
- crear y restaurar un backup de prueba;
- registrar por escrito la fecha de inicio de persistencia.

A partir de esa fecha está prohibido truncar, borrar o recrear la base de
producción. Toda modificación debe tener migración, backup previo y rollback.
