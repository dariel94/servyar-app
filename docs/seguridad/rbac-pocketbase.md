# Control de acceso por roles en PocketBase

## Objetivo

Las reglas de PocketBase son la barrera de autorización principal. Los permisos
del frontend controlan la experiencia de usuario, pero no se consideran una
medida de seguridad porque un cliente puede llamar directamente a la API.

## Colecciones endurecidas

Se aplicaron reglas por rol a:

- `clientes`
- `servicios`
- `visitas`
- `capacitaciones`
- `maquinas`
- `materiales`
- `mantenimientos_maquinas`
- `documentos`
- `localizaciones`

Las operaciones de escritura ya no se habilitan por el mero hecho de tener una
sesión válida. Cada alta, modificación o eliminación exige uno de los roles
autorizados por `src/lib/permissions.ts`.

## Acceso limitado de operarios y encargados

Los operarios y encargados pueden consultar solamente los servicios y
localizaciones relacionados con sus propios turnos. Los materiales permanecen
visibles para ambos roles porque son necesarios para crear pedidos, pero no
pueden crear, editar ni eliminar el catálogo.

## Supervisión

Los supervisores pueden crear visitas y capacitaciones. La regla de creación
obliga a que el campo `supervisor` coincida con el usuario autenticado, evitando
atribuir registros a otra persona.

## Despliegue

Las reglas están definidas en `pocketbase/pb_schema.json`. Para aplicarlas:

1. Hacer una copia de seguridad de PocketBase.
2. Importar `pocketbase/pb_schema.json` desde el panel de administración.
3. Verificar con usuarios de cada rol las operaciones de lectura y escritura.

Este cambio de reglas no requiere reiniciar PocketBase. Los reinicios siguen
siendo necesarios cuando se modifican archivos de `pocketbase/pb_hooks/`.

## Prueba de regresión

`src/lib/permissions.schema.test.ts` comprueba que estas colecciones no vuelvan
a aceptar escrituras basadas únicamente en `@request.auth.id != ""`.

