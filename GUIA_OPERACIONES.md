# Guía de operaciones — Servyar App

Referencia rápida para el administrador del sistema. Cubre las tareas más comunes
que no se hacen desde la app en sí o que requieren pasos en PocketBase.

---

## 1. Crear un usuario nuevo

Solo un **admin** puede crear cuentas.

1. Ingresar a la app con un usuario admin.
2. Ir a **Usuarios** (aparece en el menú solo para admins).
3. Tocar el botón **+** (abajo a la derecha).
4. Completar:
   - **Nombre completo** — ej. `Juan García`
   - **Email** — será el usuario de login, ej. `jgarcia@servyar.com`
   - **Rol** — ver tabla de roles más abajo
   - **Contraseña** — mínimo 8 caracteres
5. Tocar **Crear usuario**.

> Los usuarios creados desde la app quedan automáticamente **verificados**.
> No necesitan ningún paso adicional para poder ingresar.

---

## 2. Roles disponibles

| Rol | Descripción | Acceso |
|---|---|---|
| `admin` | Administrador del sistema | Todo, incluyendo gestión de usuarios |
| `gerencia` | Gerencia | Personal, clientes, servicios, control, depósito, asistencia |
| `supervisor` | Supervisor de campo | Servicios, control, asistencia (vista lista) |
| `operario` | Operario de campo | Solo módulo de asistencia (fichar entrada/salida) |

---

## 3. Vincular un usuario a un empleado

El vínculo usuario ↔ empleado es necesario para que el módulo de **Asistencia** funcione
correctamente (el operario necesita saber a qué legajo pertenece).

1. Ir a **Personal** y abrir el **legajo** del empleado.
2. En el tab **Información**, bajar hasta la sección **Cuenta de acceso** (solo visible para admins).
3. Si dice *"Sin cuenta vinculada"* → tocar para abrir el selector.
4. Seleccionar el usuario correspondiente en el desplegable.
5. Tocar **Vincular**.

Para **desvincular**: mismo lugar, tocar el botón **Desvincular** junto al usuario vinculado.

> **Importante**: un empleado debe tener una cuenta vinculada para poder fichar
> desde el módulo de asistencia. Si el operario intenta fichar y su cuenta no está
> vinculada, la app le muestra un aviso para contactar al administrador.

---

## 4. Cómo ficha un operario

El operario entra a la app con su usuario y ve directamente la pantalla de asistencia.

**Primer fichada del día (entrada):**
1. Abrir la app → pantalla de asistencia.
2. Tocar el botón verde **Fichar Entrada**.
3. El navegador pide permiso de ubicación → aceptar.
4. La app registra la entrada con hora y coordenadas GPS.
5. El botón cambia a **Fichar Salida**.

**Al terminar el turno (salida):**
1. Abrir la app → tocar el botón gris **Fichar Salida**.
2. Se registra la salida con hora y coordenadas GPS.

> En el historial del día (abajo en la misma pantalla) puede verse cada fichada
> con un link directo a Google Maps para verificar la ubicación.

**Problemas frecuentes:**
- *"Permiso de ubicación denegado"* → el operario debe habilitar la ubicación
  para el navegador en la configuración de su dispositivo.
- *"Tu cuenta no está vinculada"* → el admin debe vincular la cuenta al legajo
  (ver sección 3).

---

## 5. Vista de asistencia para admin/supervisor

1. Ir a **Asistencia** en el menú.
2. Se muestran las fichadas del **día de hoy** por defecto.
3. Usar las flechas **← →** para navegar a días anteriores.
4. Por cada empleado se ven sus fichadas: tipo (entrada/salida), hora y ubicación GPS
   con link a Google Maps.

---

## 6. Aplicar cambios de schema a PocketBase

Cuando se actualiza el archivo `pocketbase/pb_schema.json` en el repositorio,
hay que aplicarlo manualmente al servidor PocketBase.

**En local (desarrollo):**
1. Abrir `http://127.0.0.1:8090/_/`
2. Ir a **Settings → Import collections**
3. Pegar el contenido de `pocketbase/pb_schema.json`
4. Revisar los cambios que se preview-an y confirmar

**En producción (Fly.io):**
1. Abrir `https://servyar-pocketbase.fly.dev/_/`
2. Mismo proceso que local

> **El import NO borra datos existentes.** Solo modifica reglas de acceso y
> estructura de campos. Los registros (empleados, clientes, etc.) no se tocan.
>
> **Excepción:** si un campo es *eliminado* del schema, PocketBase puede pedirte
> confirmar si querés borrar los datos de ese campo. Siempre revisar el preview
> antes de confirmar.

---

## 7. Cambiar la contraseña de un usuario

1. Ir a **Usuarios** → tocar el lápiz del usuario.
2. En la sección **Cambiar contraseña** → completar la nueva contraseña y confirmación.
3. Si se dejan en blanco, la contraseña no cambia.
4. Guardar cambios.

---

## 8. Flujo de alta de un empleado operario (de punta a punta)

Cuando se incorpora un nuevo operario que va a usar la app:

1. **Crear el legajo** en Personal → Nuevo empleado.
2. **Crear la cuenta** en Usuarios → Nuevo usuario (rol: `operario`).
3. **Vincular** la cuenta al legajo (Personal → legajo → tab Información → Cuenta de acceso).
4. **Compartir credenciales** al operario (email + contraseña temporal).
5. El operario inicia sesión y puede empezar a fichar.
