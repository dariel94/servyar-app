**EmptyState** — the centered placeholder shown when a list has no results. A large thin-stroke glyph in faint slate, a muted message, and an optional teal action link.

```jsx
<EmptyState
  icon={<Users size={44} strokeWidth={1} />}
  message="No hay empleados registrados"
  action={<a href="/personal/nuevo" style={{color:'var(--accent)',fontWeight:600}}>Agregar el primero</a>}
/>
```

- Use the module's own lucide icon at size 44, strokeWidth 1. Keep the message short and Spanish-sentence-cased.
