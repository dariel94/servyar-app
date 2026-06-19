**InfoSection** — the read-only key/value block on detail screens (Legajo "Identificación" / "Situación laboral", Servicio, Cliente). An uppercase muted label over a white rounded card whose rows are split by hairlines.

```jsx
<InfoSection title="Identificación" rows={[
  ['Legajo N°', '1042'],
  ['DNI', '32.145.678'],
  ['CUIL', '20-32145678-3'],
]} />
```

- Empty/falsy values automatically render an em-dash (—).
- Pair two side-by-side in a 2-col grid on detail screens.
