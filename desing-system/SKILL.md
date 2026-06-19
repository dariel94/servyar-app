---
name: servyar-design
description: Use this skill to generate well-branded interfaces and assets for Servyar SA (a mobile-first workforce & operations management PWA for a service company — personal/legajos, clientes, servicios, depósito, asistencia), either for production or throwaway prototypes/mocks. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the `readme.md` file within this skill, and explore the other available files.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

## Quick orientation

- **Brand in one line:** light, dense, utilitarian field tool. Warm stone surfaces, dark slate chrome, one teal accent, Inter. Spanish (voseo) copy. lucide icons. No emoji, no gradients (except the nav-rail edge fade), no decorative shadows — elevation comes from hairline borders.
- **Entry CSS:** link `styles.css` (it `@import`s all tokens + Inter). Then everything is available as CSS custom properties: `--accent` (teal-600), `--bg-page` (stone-50), `--surface` (white), `--text-primary/secondary/muted`, `--border-hairline`, status tokens `--ok/warn/off/crit/info-*`, radii, shadows, spacing.
- **Components:** load `_ds_bundle.js` and read `window.ServyarSADesignSystem_<id>` (run `check_design_system` for the exact namespace). Primitives: `Button`, `IconButton`, `Fab`, `Avatar`, `Badge`, `ListRow`, `StatTile`, `InfoSection`, `FilterChip`, `Tabs`, `Input`, `SearchInput`, `EmptyState`. Each has a `.prompt.md` with usage.
- **Icons:** lucide. In HTML/React mocks, bridge the lucide UMD build to React with the `Lc` helper in `ui_kits/servyar-app/lib.jsx`. Pass icons to components as nodes (`icon={<Lc name="Plus" />}`).
- **Full-screen reference:** `ui_kits/servyar-app/` is a working mobile recreation (login, dashboard, lists, tabbed detail) — copy its patterns for new screens.

## Rules of thumb

- Mobile-first (390px). Sticky slate header + scrollable nav; sticky search bar + stone filter rail on lists; teal FAB bottom-right; bottom nav.
- Status is always a soft tinted pill via `Badge`, never a solid block.
- Cards: white, 12px radius, 1px stone border, minimal shadow. Lists are flush rows split by hairlines.
- Copy in Spanish with voseo; section labels UPPERCASE with wide tracking; sentence case elsewhere.
