**Badge** — the rounded-full tinted status pill used everywhere a record has state. Soft fill + matching border, never a saturated block.

```jsx
<Badge tone="ok">Activo</Badge>
<Badge tone="warn">Suspendido</Badge>
<Badge tone="off">Inactivo</Badge>
<Badge tone="crit">Vencido</Badge>
<Badge tone="info">En camino</Badge>
<Badge tone="accent">Recurrente</Badge>
```

Tone mapping in the app: `ok` emerald = activo/operativa/aprobado · `warn` amber = suspendido/en reparación · `off` slate = inactivo/baja · `crit` red = rechazado/vencido · `info` blue = despachado · `accent` teal = entregado/role tags.
