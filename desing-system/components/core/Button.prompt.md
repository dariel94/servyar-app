**Button** — Servyar's primary action control: a teal solid CTA, with secondary, ghost, outline and danger variants. Use for form submits, sheet actions, and inline confirms.

```jsx
<Button variant="primary" size="md" onClick={save}>Ingresar</Button>
<Button variant="secondary">Cancelar</Button>
<Button variant="danger" size="sm">Dar de baja</Button>
<Button variant="primary" fullWidth loading>Guardando…</Button>
```

- `variant`: `primary` (teal) · `secondary` (neutral fill) · `ghost` (teal text) · `outline` (bordered) · `danger` (red)
- `size`: `sm` · `md` · `lg`
- `fullWidth` for forms/sheets · `loading` shows a spinner and disables · `icon` / `iconRight` accept any node (pair with lucide icons).
