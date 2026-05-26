# Guía de flujo: Servicio → Asignación → Fichaje

## Roles involucrados

| Rol | Puede hacer |
|---|---|
| **Admin / Supervisor / Gerencia** | Crear servicios, asignar operarios, ver supervisión |
| **Operario** | Ver sus servicios, fichar entrada/salida |

---

## 1. Crear el servicio *(Admin / Supervisor)*

**Ruta:** `Servicios → + Nuevo servicio`

### Campos obligatorios
| Campo | Descripción |
|---|---|
| **Nombre** | Nombre interno del servicio |
| **Cliente** | Debe existir previamente en el módulo Clientes |
| **Localización** | Dirección del sitio (se carga en la ficha del cliente) |
| **Tipo** | `Recurrente` (continuo) o `Una vez` (eventual) |
| **Estado** | Siempre empieza en `Activo` |
| **Fecha inicio** | Desde cuándo está vigente el servicio |
| **Fecha fin** | Hasta cuándo (si no aplica, activar **Presente fin de año**) |

### Dotación
- **Turnos vendidos** — cantidad de turnos contratados
- **Cantidad personal total** — personas necesarias por día
- **Personal mañana / tarde / noche** — desglose por turno

### Supervisor del servicio
Elegir el empleado que ejerce como supervisor en ese sitio.

### Contacto del sitio (intendente)
Nombre, teléfono y email del encargado en el lugar (opcional).

### ⚠️ Empleados con ingreso prohibido
Lista negra de operarios que **no pueden trabajar** en ese servicio. Se pueden agregar desde el formulario.

### Guardar
Al guardar, el servicio queda en estado **Activo** y aparece en el panel de Supervisión.

---

## 2. Asignar operarios al servicio *(Admin / Supervisor)*

**Ruta:** `Servicios → [servicio] → tab Asignaciones → Agregar`

### Campos de la asignación
| Campo | Descripción |
|---|---|
| **Empleado** | Operario de la lista de personal activo |
| **Turno** | `Mañana`, `Tarde`, `Noche` o `Completo` |
| **Desde** | Se pre-completa con la fecha de inicio del servicio |
| **Hasta** | Opcional — si el operario solo cubre un período |
| **Observaciones** | Notas internas (ej: "cubre licencia de García") |

### Gestión de asignaciones existentes
- **Ícono ✓/✗** — activa o desactiva la asignación sin eliminarla (útil para suspensiones temporales)
- **Ícono 🗑** — elimina definitivamente la asignación

### Regla clave para el fichaje
> Para que un operario pueda fichar en un servicio, la asignación debe estar **activa = true** y el servicio debe estar en estado **Activo** con la fecha de hoy dentro del rango `fecha_inicio` – `fecha_fin`.

---

## 3. Fichaje del operario *(Operario)*

**Ruta:** `Inicio → Asistencia` o `Menú → Asistencia`

### Flujo normal

```
Operario abre la app
        ↓
Pantalla de Asistencia muestra sus servicios vigentes hoy
        ↓
Si tiene MÁS de un servicio activo → elige cuál en el desplegable
Si tiene UN solo servicio activo → se selecciona automáticamente
        ↓
Toca "Fichar Entrada" → la app pide permiso de ubicación GPS
        ↓
Se registra: empleado, servicio, hora, latitud/longitud, distancia al punto de servicio
        ↓
Confirmación en pantalla + aparece en "Fichadas de hoy"
        ↓
Al finalizar el turno → toca "Fichar Salida"
```

### Estados del botón de fichaje
| Condición | Estado del botón |
|---|---|
| Sin asignaciones en la base | **Habilitado** (fichada libre, sin servicio asociado) |
| Tiene asignaciones, todas fuera de rango o inactivas | **Bloqueado** — muestra aviso amarillo |
| Tiene un solo servicio vigente | **Habilitado** (auto-seleccionado) |
| Tiene varios servicios vigentes y no eligió | **Bloqueado** hasta que seleccione |
| Servicio seleccionado o auto-seleccionado | **Habilitado** |

### Pantalla de inicio del operario
La pantalla principal (`Inicio`) muestra directamente la tarjeta de servicios asignados para hoy:
- 🟢 **En servicio** — el operario ya fichó entrada y no ha fichado salida
- ⬜ **Sin fichar** — no hay entrada registrada en este turno

---

## 4. Supervisión en tiempo real *(Admin / Supervisor)*

### Panel de Supervisión — `Menú → Control`
Vista general de todos los servicios activos con:
- **X/Y operarios** — asignados vs dotación requerida
- **● X ficharon hoy** — cuántos tienen entrada registrada hoy
- **X con licencia hoy** — alerta si un asignado tiene licencia activa
- **X faltante(s)** — diferencia entre dotación y asignados

### Detalle del servicio → tab Fichadas — `Servicios → [servicio] → Fichadas`
Muestra las fichadas de **hoy** para ese servicio:

**Resumen por empleado:**
| Ícono | Estado |
|---|---|
| 🟢 LogIn verde | **En servicio** — fichó entrada, no fichó salida |
| ⚫ LogOut gris | **Turno finalizado** — entrada + salida registradas |

Con las horas de entrada y salida en cada fila.

**Registro cronológico:** lista completa de todas las fichadas del día en orden, con badge `Entrada` / `Salida`, distancia al punto de servicio y hora exacta.

Se actualiza automáticamente cada 60 segundos o con el botón **Actualizar**.

---

## 5. Diagrama de datos

```
usuarios ──────────────────┐
(auth)                     │ vinculado por campo "usuario"
                           ▼
empleados ◄── asignaciones ──► servicios
    │              │               │
    │         activa: bool    localizacion (lat/lng)
    │         turno           fecha_inicio / fecha_fin
    │         fecha_desde     estado: activo/suspendido/finalizado
    │
    └──► asistencias
              empleado (relation → empleados)
              servicio (relation → servicios)
              tipo: entrada | salida
              fecha_hora
              latitud / longitud
              distancia_metros
```

---

## 6. Checklist rápido antes del primer fichaje

- [ ] El cliente existe en `Clientes` con al menos una localización
- [ ] El servicio tiene `estado = activo`
- [ ] La fecha de hoy está entre `fecha_inicio` y `fecha_fin` del servicio (o tiene `presente_fin_anio = true`)
- [ ] El operario existe en `Personal` con `estado = activo`
- [ ] El operario tiene una cuenta en `Usuarios` vinculada a su legajo (campo `usuario` en la ficha del empleado)
- [ ] La asignación del operario al servicio tiene `activa = true`
- [ ] La asignación tiene una `fecha_desde` ≤ hoy
