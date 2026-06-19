# Servyar SA — Design System

Internal design system for **Servyar SA**, a workforce & operations management
platform for a service company (limpieza, seguridad, mantenimiento) based in
Argentina. The product is a **mobile-first PWA** that runs offline and is used by
admins, gerencia, supervisores and operarios in the field.

> **Sources.** Reconstructed from the product codebase:
> - GitHub: **[NachoSosa77/servyar-app](https://github.com/NachoSosa77/servyar-app)** (`master`) — React 19 + TypeScript + Vite + Tailwind v4 + PocketBase. Explore it to go deeper on flows, data model and module behavior.
>
> There is **no separate brand kit or Figma file** — the visual language *is* the
> app's Tailwind palette (slate chrome, teal accent, stone surfaces, Inter). This
> system formalizes that into tokens + components so new work matches the product.

---

## Product context

Servyar is organized into modules, each a list → detail → form flow:

| Module | What it manages |
|---|---|
| **Personal / Legajos** | Employee files: datos, documentos, licencias, uniformes, asistencia, liquidación, HHEE |
| **Clientes** | Razón social, localizaciones (mapa), contactos, servicios |
| **Servicios** | Service contracts: tipo, dotación por turno, supervisor, vigencia |
| **Asignaciones** | Operario ↔ servicio pivot (turno + fechas) |
| **Supervisión / Control** | Daily ops dashboard: dotación real vs. planeada, licencias |
| **Depósito** | Máquinas, materiales (con foto), pedidos (flujo de aprobación), uniformes |
| **Asistencia / Fichadas** | Geolocation check-in/out, presentismo |
| **Alertas** | Vencimientos (preocupacional, período de prueba), faltantes |
| **Operativos · Presupuestos** | Trabajos extra, cálculo de costos |

Roles: `admin` · `gerencia` · `supervisor` · `operario`. The UI adapts nav and
permissions per role.

---

## CONTENT FUNDAMENTALS

**Language: Spanish (rioplatense / Argentina).** All UI copy is in Spanish. Use
**voseo** where natural ("Tocá para vincular", "Pedile a un admin", "Contactá a
tu supervisor", "Ingresá las observaciones").

- **Tone:** plain, operational, respectful. This is a tool for daily work — copy
  is functional, never marketing-y, never cute. Short and direct.
- **Person:** addresses the user as **vos/tu** ("Tus servicios de hoy", "Tu cuenta
  no está vinculada"). System refers to itself impersonally.
- **Casing:** Sentence case for everything — labels, buttons, messages
  ("Nuevo empleado", "Dar de baja", "Guardar notas"). **Section labels are
  UPPERCASE** with wide tracking ("SITUACIÓN LABORAL", "MÓDULOS", "ALERTAS").
- **Domain vocabulary (keep verbatim):** legajo, dotación, turnos (mañana/tarde/
  noche), preocupacional, fichada, operario, intendente, novedades, presente de
  fin de año, alta temprana ARCA, obra social, CUIL, razón social, nombre de
  fantasía.
- **Status words:** Activo · Suspendido · Inactivo · Operativa · En reparación ·
  Baja · Pendiente · Aprobado · Rechazado · Despachado · Entregado · Finalizado.
- **Empty states:** one calm sentence ("No hay empleados registrados", "Sin
  resultados para esa búsqueda") + optional teal action ("Agregar el primero").
- **Dates:** `DD/MM/AA` short, `DD/MM/AAAA` long (Argentine order).
- **Numbers/IDs:** legajo shown as `#1042`; pedido IDs as `#A1B2C3`.
- **No emoji.** The app uses lucide icons, never emoji, never unicode glyphs as icons.

---

## VISUAL FOUNDATIONS

**Overall vibe:** a clean, dense, utilitarian field tool. Light theme, warm-neutral
surfaces, one confident teal accent, dark slate chrome. Nothing decorative — every
pixel is information or a tap target. Reads like a well-built native admin app.

### Color
- **Single accent: teal.** `teal-600` (#0d9488) for CTAs, links, active states,
  FAB, focus rings; `teal-700` pressed; `teal-50/100` for soft tints. Used
  *sparingly* against neutrals — it always means "primary / active / go".
- **Chrome is slate.** The top header and the login screen are `slate-900`
  (#0f172a) with white text and a `teal-400` active-tab underline. Slate also
  carries the full text hierarchy (800 → 700 → 500 → 400 → 300).
- **Surfaces are warm stone.** Page background `stone-50` (#fafaf9); cards/sheets/
  nav pure **white**; borders `stone-100` (hairlines/dividers) and `stone-200`
  (inputs/cards). The warm stone vs. cool slate contrast is a signature.
- **Status = soft tinted pills,** never solid blocks: emerald (ok), amber (warn),
  slate (off), red (crit), blue (info). Light bg + saturated text + matching border.
- **Module accents:** each home dashboard module owns a fixed icon-tile color
  (teal, violet, amber, slate, orange, indigo, rose) for scannability.
- **No gradients** except one functional use: a horizontal fade masking the
  overflow edge of the scrollable nav rail. No purple/blue hero gradients.

### Type
- **Inter, exclusively** (400/500/600/700), loaded from Google Fonts.
- Compact, mobile scale: body **14**, inputs **16** (prevents iOS zoom), list-row
  titles **15/600**, meta/badges/tabs **12**, tile sublabels **10**. Headings:
  greeting 24/700, detail name 18/700, login wordmark 30/700.
- Headings use tight tracking (-0.02em); uppercase eyebrows/section labels use
  wide tracking (0.06em; login eyebrow 0.18em).

### Shape, depth & motion
- **Radii:** 12px (rounded-xl) for cards & inputs, 16px (rounded-2xl) for
  notification cards, full for pills/badges/avatars/FAB, 8px for icon tiles.
- **Cards:** white, 12px radius, 1px stone hairline border, little-to-no shadow —
  elevation comes from borders, not drop shadows. Exceptions: the **FAB** (teal
  glow `0 8px 20px rgba(15,118,110,.3)`) and the **login card** (soft modal shadow).
- **Borders over shadows** is the rule. Lists are flush rows divided by stone
  hairlines — no gaps, no per-row rounding.
- **Avatars:** circular, teal-tinted initials for empleados (with an inset
  teal-100 ring), slate-tinted for clientes/entities; show a photo when available.
- **Motion:** restrained. Color transitions ~200ms on hover/active; spinners on
  async actions. No bounces, no parallax, no decorative loops.
- **States:** hover/press are color shifts (`active:bg-stone-50` on rows,
  `active:bg-teal-700` on CTAs) and subtle opacity — not scale transforms.
- **Layout:** fixed sticky `slate-900` header (branding row + scrollable nav row),
  sticky white search bar + stone filter rail on lists, sticky bottom nav, and a
  teal FAB pinned bottom-right above the bottom nav.

---

## ICONOGRAPHY

- **Library: [lucide](https://lucide.dev) (`lucide-react` in the app).** This is
  the only icon system. Outline style, **stroke width 1.5–1.75**, sizes 14–22
  (44 at strokeWidth 1 for empty-state glyphs).
- The repo ships **no custom icon font or SVG sprite** of its own (the template's
  leftover `icons.svg`/`favicon.svg` were Vite boilerplate and are intentionally
  excluded). Use lucide for everything.
- Recurring icons by domain: `Users` Personal · `Building2` Clientes ·
  `Briefcase` Servicios · `Warehouse` Depósito · `Wrench` Máquinas ·
  `CalendarCheck` Asistencia · `ClipboardCheck` Control · `Bell` Alertas ·
  `FileText` Documentos/Presupuestos · `Star` Operativos · `MapPin` localización ·
  `Plus` FAB/crear · `ArrowLeft` volver · `Pencil` editar · `LogOut` salir ·
  `Search` búsqueda · `ChevronRight` fila · `AlertCircle`/`AlertTriangle`/`Clock`
  alertas · `CheckCircle2`/`XCircle`/`Truck`/`PackageCheck` estados de pedido.
- In design-system components, icons are passed as **nodes** (`icon={<…/>}`), not
  baked in — so any lucide icon drops in. In the cards & UI kit we bridge lucide's
  UMD build to React (see `ui_kits/servyar-app/lib.jsx` → `Lc`).
- **No emoji, no unicode-glyph icons, ever.**

> **Logo / brand mark:** Servyar has **no graphic logo** in the codebase — the
> brand is the **"Servyar SA" wordmark** in Inter Bold with tight tracking
> (white on slate in chrome/login). If a real logo exists, drop it in `assets/`
> and update the wordmark usages. *(Flagged for the team — see Caveats.)*

---

## Index / manifest

**Foundations**
- `styles.css` — entry point (consumers link this). Only `@import`s.
- `tokens/colors.css` · `typography.css` · `spacing.css` · `fonts.css` · `base.css`
- `guidelines/*.card.html` — specimen cards (Colors, Type, Spacing) shown in the Design System tab.

**Components** (`window.ServyarSADesignSystem_…` after the bundle loads)
- `components/core/` — **Button**, **IconButton**, **Fab**
- `components/data-display/` — **Avatar**, **Badge**, **ListRow**, **StatTile**, **InfoSection**
- `components/navigation/` — **FilterChip**, **Tabs**
- `components/forms/` — **Input**, **SearchInput**
- `components/feedback/** — **EmptyState**

Each component dir has `<Name>.jsx`, `<Name>.d.ts`, `<Name>.prompt.md`, and a
`*.card.html` demo.

**UI kit**
- `ui_kits/servyar-app/` — interactive mobile PWA recreation: login → home
  dashboard → Personal list → Legajo detail (tabs) → Servicios list. See its
  `README.md`.

**Other**
- `SKILL.md` — Agent-Skill manifest for using this system in Claude Code.

---

## Caveats

- **No real logo** in the repo — the wordmark stands in. If Servyar has a logo,
  please share it.
- **Fonts via Google Fonts CDN** (Inter), not self-hosted binaries — matches the
  app. Swap to local `@font-face` if offline shipping is required.
- UI-kit data is mocked and Spanish-localized; flows are cosmetic recreations of
  the real screens, not wired to PocketBase.
