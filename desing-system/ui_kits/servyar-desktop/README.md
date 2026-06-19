# Servyar SA — Rediseño escritorio (consola operativa)

Prototipo interactivo de **una** propuesta de rediseño: una **consola operativa densa**
(estilo Linear / Attio) orientada a productividad de jornada completa. Mantiene la
marca actual (teal `#0d9488` + slate + Inter) re-afinada para densidad, y agrega
**dark mode**. No inventa módulos: respeta los 11 existentes y su lógica.

## Abrir
`index.html` (frame de 1440×900). Interacciones reales:
- **Sidebar agrupada** por flujo (Operación / Recursos / Comercial / Sistema) + colapsable.
- **Búsqueda global ⌘K** (command palette): salta a módulos y registros.
- **Listado unificado** para Personal, Servicios, Clientes, Operativos, Presupuestos, Usuarios.
- **Tabla densa**: orden por columna, selección múltiple → **barra de acciones masivas**.
- **Drawer maestro-detalle** (clic en fila) sin perder la lista.
- **Toggle de tema** claro/oscuro en el header.

## Archivos
- `index.html` — frame + **tokens light/dark** (la spec del sistema vive acá como CSS vars).
- `data.jsx` — mock data, bridge lucide→React, y **config declarativa de columnas** (el "patrón único": una `<ListScreen>` renderiza los 6 listados).
- `chrome.jsx` — primitivos (StatusPill, DotMeter, Btn, IconBtn), Sidebar, Header, CommandPalette.
- `screens.jsx` — PageHeader, Toolbar (buscador+filtros+densidad), DataTable, ListScreen.
- `dashboard.jsx` — dashboard operativo (KPIs + cola de acciones + dotación de hoy + acciones rápidas).
- `app.jsx` — DetailDrawer, pantallas auxiliares (Control/Depósito/Asistencia/Alertas), router, montaje (tema + ⌘K).

---

## Arquitectura general

```
┌──────────┬──────────────────────────────────────────────────────────┐
│ SIDEBAR  │ HEADER: breadcrumbs · ⌘K búsqueda global · tema · alertas · user │
│ (dark,   ├──────────────────────────────────────────────────────────┤
│ agrupada,│ PAGE HEADER  (ícono · título · conteo · [Importar][+ Nuevo]) │
│ colap-   │ TOOLBAR      (buscador · filtros segmentados · Filtros · Export)│
│ sable)   ├──────────────────────────────────────────────────────────┤
│          │ TABLA DENSA  (sticky header sortable · filas 46px · selección) │
│          │              ▸ clic fila → DRAWER detalle (derecha)            │
│          │              ▸ selección → BARRA ACCIONES MASIVAS (flotante)   │
└──────────┴──────────────────────────────────────────────────────────┘
```

- **Sidebar dark** (continuidad de marca + ancla visual), agrupada por **flujo de trabajo**, no alfabética; colapsable a 60px para recuperar ancho.
- **Header único** con breadcrumbs (`Servyar › Grupo › Módulo`), búsqueda global ⌘K, tema, alertas con badge y menú de usuario. La campana es el **único** acceso a alertas además del módulo.
- **Contenido**: siempre el mismo esqueleto (PageHeader → Toolbar → Tabla), de modo que toda pantalla se siente igual.

## Dashboard (rediseñado)

**Mostrar (métricas operativas accionables):**
- Servicios activos (con cobertura).
- **Dotación de hoy cubierta / necesaria** + puestos faltantes ← la métrica clave del negocio.
- Fichadas de hoy vs. esperadas.
- Presupuestos abiertos + monto en juego.

**Alertas → "Cola de acciones":** vencimientos (preocupacional, período de prueba),
dotación sin cubrir, stock bajo, presupuestos sin respuesta — cada una con su **acción**
(Asignar, Ver legajo, Generar pedido…). Es una bandeja de trabajo, no avisos pasivos.

**Acciones rápidas:** Nuevo empleado / servicio / presupuesto · Registrar fichada · Nuevo pedido.

**Eliminar:** el grid de 9 tiles de módulos (eso ya lo hace la sidebar) y los contadores
de vanidad en cero. El dashboard responde "¿qué tengo que hacer hoy?", no "¿qué módulos existen?".

## Patrón único de listado

Un solo componente para Clientes, Personal, Servicios, Operativos, Presupuestos, Usuarios:
- **Encabezado:** ícono + título + conteo vivo + `[Importar]` `[+ Nuevo {singular}]` (siempre arriba-derecha; **adiós FAB**).
- **Buscador:** una caja, alineada al inicio de la tabla.
- **Filtros:** control segmentado con contador por estado (reemplaza los chips sueltos).
- **Tabla:** header sticky con orden por columna, filas de 46px (densas), avatar/ícono + título + sub, mono para IDs/montos, `StatusPill` con punto de color para estado, chevron y **checkbox de selección**.
- **Acciones:** por fila (drawer) y **masivas** (barra flotante: Enviar, Etiquetar, Exportar, Baja).

---

## Sistema de diseño (React · Tailwind · shadcn/ui)

Tokens completos (light + dark) en `index.html` como CSS custom properties → mapeables
directo a `tailwind.config` (`theme.extend.colors`) y a las variables de shadcn
(`--background`, `--foreground`, `--primary`, `--muted`, `--border`, `--ring`).

| Token shadcn | Light | Dark |
|---|---|---|
| `--background` | `#f1f5f9` (canvas) / `#fff` (surface) | `#0a0f1a` / `#0f1626` |
| `--foreground` | `#0f172a` | `#f1f5f9` |
| `--primary` (teal marca) | `#0d9488` | `#2dd4bf` |
| `--muted` | `#64748b` | `#8595ad` |
| `--border` | `#e2e8f0` | `#1e293b` |
| `--ring` | `#14b8a6` | `#2dd4bf` |

**Estados semánticos** (fg / bg / bd / dot) para ok·warn·crit·info·off, en ambos temas.

- **Tipografía:** Inter (400/500/600/700) + Roboto Mono (IDs, montos). Escala: 11 micro · 12 meta/label · 13 body-denso/tabla · 14 body · 16 sección · 20 título · 24/26 métrica.
- **Espaciado:** base 4px → 4·8·12·16·20·24·32. Gutter de pantalla 24px.
- **Radius:** 6 control · 8 card · 10 panel · 999 pill. (Más cerrado que el actual 12–16: herramienta, no marketing.)
- **Sombras:** xs (cards), sm (dropdown), md (drawer), lg (⌘K / modal). En dark, sombras más profundas.
- **Estados de interacción:** hover = cambio de fondo (no escala); foco = ring teal 3px; selección = fila teal-50 / teal-950; activo = primary-press.
- **Densidad de fila:** 46px default, 34px compacto (toggle previsto en Toolbar).

---

## Wireframes conceptuales

### Dashboard
```
Servyar › Dashboard                        [⌘K Buscar]  ◐  🔔²  👤 Admin
────────────────────────────────────────────────────────────────────
Viernes 19 jun · turno mañana                  [📅 Hoy] [⚡ Control diario]
Buen día, Administrador
┌────────────┬────────────┬────────────┬────────────┐
│ Servicios  │ Dotación   │ Fichadas   │ Presup.    │
│ activos  4 │ hoy   1/4  │ hoy     0  │ abiertos 1 │
│ ✓ cobertura│ ⚠ 3 faltan │ ⏱ 08:00    │ $485.000   │
└────────────┴────────────┴────────────┴────────────┘
┌───────────────────────────────┐ ┌───────────────────────┐
│ COLA DE ACCIONES  [2 crit][3⚠]│ │ ACCIONES RÁPIDAS       │
│ 🛡 Preocupacional venc. [Ver]  │ │ [+emp][+serv]          │
│ 👤 Dotación 0/2     [Asignar] │ │ [+presup][+fichada]    │
│ 📅 Prueba x vencer  [Ver]     │ │ [+pedido]              │
│ 📦 Stock bajo    [Pedido]     │ ├───────────────────────┤
│ 📄 Presup. sin resp. [Seguir] │ │ DOTACIÓN DE HOY        │
│                               │ │ Norte      ▮▯ 1/2      │
│                               │ │ Towers     ▮▯ 1/2      │
└───────────────────────────────┘ └───────────────────────┘
```

### Clientes / Personal / Servicios / Operativos (patrón único)
```
Servyar › Comercial › Clientes              [⌘K]  ◐  🔔  👤
────────────────────────────────────────────────────────────
🏢 Clientes · 4 clientes              [⬆ Importar] [＋ Nuevo cliente]
[🔍 Buscar razón social…]   [Todos⁴ ·Con serv⁴ ·Sin serv⁰]  [⚙Filtros][⬇Export]
────────────────────────────────────────────────────────────
☑ RAZÓN SOCIAL ⇅   LOCALIZACIONES  CONTACTOS   SERVICIOS
☐ 🏢 Banco del Sur SA      3           1        [1 activo]   ›
☐ 🏢 Forest Car S.A        2           1        [2 activos]  ›
                          ┌─────────────────────────────┐
   (clic fila →)          │ DRAWER  🏢 Banco del Sur SA  │
                          │ [Resumen][Locs][Contactos]   │
                          │ Fantasía  Banco del Sur      │
                          │ Localiz.  3                  │
                          │ [↗ Abrir ficha]              │
                          └─────────────────────────────┘
  (selección → )  ┌ 2 seleccionados · Enviar Etiquetar Export Baja ✕ ┐
```

Personal/Servicios/Operativos/Presupuestos/Usuarios = **idéntico esqueleto**, solo cambian
columnas y filtros (definidos como datos en `data.jsx`).
