**ListRow** — the building block of every Servyar list (Personal, Clientes, Servicios, Máquinas). Leading avatar/icon, a title with up to two muted meta lines, an optional trailing `<Badge>`, and a chevron.

```jsx
<ListRow
  leading={<Avatar initials="GP" />}
  title="Pérez, Gabriel"
  subtitle="Operario de limpieza"
  meta="#1042 · Categoría B · 12/03/24"
  trailing={<Badge tone="ok">Activo</Badge>}
  href="/personal/1042"
/>
```

- Rows stack flush with a hairline divider (`--border-hairline`) — no gaps, no card rounding on the row itself.
- Pass `leading` an `<Avatar>` (people/clientes) or a tinted rounded-square icon tile (máquinas, pedidos).
