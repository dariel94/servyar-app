# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev          # dev server (http://localhost:5173)
pnpm build        # tsc -b && vite build — always run to verify before finishing
pnpm lint         # eslint
pnpm preview      # preview production build
```

PocketBase must be running separately at `http://127.0.0.1:8090` (set via `VITE_PB_URL` in `.env`).

## Stack

- **React 19** + **TypeScript 6** + **Vite 8**
- **Tailwind CSS v4** via `@tailwindcss/vite` — no config file, imported with `@import "tailwindcss"` in `index.css`
- **PocketBase 0.26** as backend (self-hosted, runs locally)
- **React Query v5** (`@tanstack/react-query`) for server state
- **React Router v7** for routing
- **lucide-react** for icons
- **vite-plugin-pwa** — generates SW + manifest automatically on build

## Architecture

### Module structure

Each feature module lives in `src/modules/{name}/` with this layout:

```
modules/personal/
├── types.ts        — TypeScript interfaces extending PocketBase RecordModel
├── api.ts          — raw PocketBase calls (no React hooks)
├── hooks/
│   ├── useEmpleados.ts   — React Query wrappers (useQuery + useMutation)
│   └── useLegajo.ts      — document hooks only (legajos merged into empleados)
├── components/     — reusable UI within the module
└── pages/          — full-screen route components
```

Shared utilities:
- `src/lib/pocketbase.ts` — singleton `pb` instance, imported everywhere
- `src/hooks/useAuth.ts` — login/logout, subscribes to `pb.authStore.onChange`
- `src/components/AuthGuard.tsx` — redirects to `/login` if not authenticated
- `src/utils/format.ts` — `formatDate`, `formatDateShort`

### Routing

```
/login              → LoginPage (public)
/                   → redirects to /personal (requires auth)
/personal           → PersonalPage (list)
/personal/nuevo     → EmpleadoFormPage (create)
/personal/:id       → LegajoPage (detail: Información | Notas | Documentos tabs)
/personal/:id/editar → EmpleadoFormPage (edit)
```

`AppShell` (header + `<Outlet>` + `BottomNav`) wraps all authenticated routes via `AuthGuard`.

### Design system

- **Palette**: `slate-900` headers, `teal-600` accents/CTAs, `stone-50` page backgrounds, `stone-100/200` borders
- **Font**: Inter (Google Fonts, loaded in `index.html`)
- **Status badges**: `emerald` = activo, `amber` = suspendido, `slate` = inactivo
- **Forms**: uncontrolled with `defaultValue`; file inputs always hidden behind styled wrappers
- No component library — pure Tailwind

## Critical PocketBase patterns

### FormData + Select fields

PocketBase Select fields with `MaxSelect > 1` reject plain string values sent via FormData. The workaround used throughout the app:

```typescript
// Separate file fields from text/select fields
function splitFormData(data: FormData) {
  const foto = data.get('foto') as File | null
  const body: Record<string, unknown> = {}
  for (const [key, value] of data.entries()) {
    if (key !== 'foto') body[key] = value
  }
  return { body, foto: foto?.size ? foto : null }
}
// 1. Create/update with JSON body (text+select fields)
// 2. If file exists, second update with FormData (file only)
```

**Lesson learned**: avoid creating PocketBase Select fields for `estado`, `estado_civil`, `jornada` etc. — use **Text** fields instead and validate on the frontend. All current select-style fields in PocketBase are Text type.

### FormData cleanup

Always strip empty files and empty strings before sending to PocketBase:

```typescript
for (const [key, value] of [...data.entries()]) {
  if (value instanceof File && value.size === 0) data.delete(key)
  else if (value === '') data.delete(key)
}
```

### File uploads

- Employee photos (`foto`): split approach — create/update JSON first, then upload file separately
- Documents (`archivo`): single FormData request with cleanup above; PocketBase `archivo` field must have no MIME type restrictions (or explicitly list all needed types)

### Auth

`pb.authStore` persists token in localStorage automatically. `useAuth` subscribes to changes via `pb.authStore.onChange`. API rules on all collections should be `@request.auth.id != ""`.

## PocketBase collections

### `empleados`
All fields are **Text** or **Date** (not Select). Key fields: `legajo_num`, `nombre`, `apellido`, `dni`, `cuil`, `fecha_nacimiento`, `nacionalidad`, `estado_civil`, `domicilio`, `telefono`, `email`, `fecha_ingreso`, `puesto`, `categoria`, `jornada`, `obra_social`, `estado`, `fecha_baja`, `motivo_baja`, `observaciones`, `antecedentes`, `referencias`, `foto` (File).

### `documentos`
Relation to `empleados`. Fields: `empleado` (Relation), `tipo` (Text), `estado` (Text), `archivo` (File — no MIME restrictions), `fecha_vencimiento` (Date).

## Planned modules

Next in priority order:
1. **Clientes** — `razon_social`, `nombre_fantasia`, `localizacion`, `contactos` (JSON)
2. **Servicios** — relates to `clientes`; `tipo` (una_vez|recurrente), `turnos_vendidos`, `cantidad_personal`, `fecha_inicio`, `fecha_fin`, `presente_fin_anio`
3. **Asignaciones** — pivot table `empleados` ↔ `servicios` (employee service history)
4. **Licencias** — per employee: `tipo`, `fecha_desde`, `fecha_hasta`, `estado`
5. **Asistencia / Fichadas** — geolocation-based check-in/out
