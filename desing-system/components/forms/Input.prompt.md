**Input** — the standard Servyar form field: a small muted label over a rounded `--radius-lg` input that focuses to a teal border + 1px ring. Text is 16px to avoid iOS zoom.

```jsx
<Input label="Email" type="email" placeholder="usuario@servyar.com" />
<Input label="Contraseña" type="password" trailing={<Eye size={15} />} />
<Input label="DNI" error="Ya existe un empleado con ese DNI" />
```

- `trailing` for an inline adornment (password eye, unit). `error` tints the border red and shows the message below.
