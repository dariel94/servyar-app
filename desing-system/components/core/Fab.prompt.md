**Fab** — the teal circular "+" floating action button that adds a record from every list screen (Personal, Servicios, Clientes, Máquinas).

```jsx
<Fab ariaLabel="Nuevo empleado" onClick={create} />
<Fab icon={<Plus size={24} />} position="fixed" />
```

- Defaults to a "+" glyph; pass `icon` to override.
- `position="absolute"` inside a framed mockup, `position="fixed"` in a live screen. Sits above the bottom nav via `--bottomnav-h`.
