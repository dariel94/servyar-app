# Dependencia de la planilla con la asignación de operarios

## Respuesta

Sí. Actualmente, `TableroServicioTab` depende de los turnos o asignaciones de
operarios para determinar qué empleados aparecen en la planilla de un servicio.

## Funcionamiento

Para el servicio y período seleccionados, el tablero:

1. Consulta los turnos asociados al servicio.
2. Selecciona los empleados que tengan al menos un turno vigente en algún punto
   del período.
3. Cruza esos empleados con sus fichadas, los feriados y los horarios esperados.
4. Genera una fila por cada empleado encontrado.

El turno no necesita estar vigente en la fecha actual: alcanza con que sus fechas
se superpongan total o parcialmente con el período consultado.

## Cuando no existen asignaciones

Si el servicio no tiene operarios con turnos durante el período:

- El tablero no genera filas.
- Se muestra el mensaje:
  **“Sin operarios con turno en este servicio durante el período”**.
- La planilla imprimible también queda sin operarios, porque utiliza la misma
  fuente de datos mediante `useTableroServicio`.

## Relación con las fichadas

Una fichada por sí sola no incorpora al empleado al tablero. Aunque exista una
fichada vinculada al servicio, el empleado debe tener además un turno asignado
que coincida con el período consultado.

## Archivos relacionados

- `src/modules/asistencia/components/TableroServicioTab.tsx`
- `src/modules/asistencia/hooks/useTablero.ts`
- `src/modules/asistencia/pages/PlanillaPresentismoPage.tsx`

