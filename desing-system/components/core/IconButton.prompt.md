**IconButton** — square, icon-only button for app chrome and detail-screen headers (back arrow, edit pencil, logout, alert bell). Always give it an `ariaLabel`.

```jsx
<IconButton icon={<ArrowLeft size={20} />} tone="accent" ariaLabel="Volver" />
<IconButton icon={<Pencil size={18} />} tone="accent" ariaLabel="Editar" />
<IconButton icon={<LogOut size={17} />} tone="chrome" ariaLabel="Cerrar sesión" />
```

- `tone`: `subtle` (muted slate) · `accent` (teal) · `chrome` (for the dark header) · `filled` (neutral chip).
