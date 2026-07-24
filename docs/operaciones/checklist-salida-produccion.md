# Checklist de salida a producción

## Infraestructura

- [ ] CI verde en `develop`, `staging` y `master`.
- [ ] Aplicación y volumen de staging independientes.
- [ ] Producción con una máquina activa y un único volumen.
- [ ] PocketBase usa la misma versión en todos los entornos.
- [ ] Secrets distintos por entorno.
- [ ] Despliegues de staging y producción habilitados en GitHub.

## Seguridad

- [ ] Turnstile real en producción.
- [ ] Google Maps restringido por hostname.
- [ ] Rate limiter habilitado en PocketBase.
- [ ] MFA habilitado para superusuarios.
- [ ] SMTP probado.
- [ ] CORS limitado a los frontends autorizados.
- [ ] No hay secretos en Git ni en el bundle del frontend.

## Datos

- [ ] Migraciones aplican correctamente sobre una base vacía.
- [ ] Staging contiene únicamente datos ficticios.
- [ ] Snapshot previo al despliegue disponible.
- [ ] Backup externo diario configurado.
- [ ] Restauración ensayada y documentada.
- [ ] Fecha de inicio de persistencia registrada.

## Pruebas funcionales

- [ ] Login y recuperación de contraseña.
- [ ] Roles y permisos.
- [ ] Alta y edición de personal, clientes y servicios.
- [ ] Asistencia, turnos y planilla.
- [ ] Depósito, pedidos y movimientos.
- [ ] Carga y descarga de archivos.
- [ ] Realtime y cron de ausentismo.
