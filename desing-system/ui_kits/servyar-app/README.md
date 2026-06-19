# Servyar app — UI kit

Interactive, mobile-first recreation of the **Servyar SA** PWA. Cosmetic
click-through (mock data, no backend) that demonstrates the design system
composed into real product screens.

## Run
Open `index.html`. Renders in a 390px phone frame (full-bleed on narrow viewports).

## Flow
1. **Login** — slate-900 screen, wordmark, teal "Ingresar" → enters the app.
2. **Home (gerencia)** — greeting + role badge, alerts preview, 8-module dashboard grid (`StatTile`).
3. **Personal** — search + filter chips + employee `ListRow`s + FAB. Tap a row →
4. **Legajo** — profile header, scrollable `Tabs` (Información with `InfoSection` grids, Documentos with status badges).
5. **Servicios** — search + filters + service rows.
   Bottom nav and header nav switch modules; un-built modules show an `EmptyState`.

## Files
- `index.html` — loader (React + Babel + lucide UMD + `_ds_bundle.js`) and phone frame.
- `lib.jsx` — `Lc` lucide→React bridge, mock data (empleados, servicios, módulos, alertas), exposed on `window`.
- `screens.jsx` — all screens, chrome (header + bottom nav), and the `ServyarApp` router.

## Notes
- Composes design-system primitives from `window.ServyarSADesignSystem_<id>`.
- Icons via lucide UMD; bridged to React in `lib.jsx`.
- Data is Spanish-localized and fictional.
