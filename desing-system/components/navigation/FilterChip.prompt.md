**FilterChip** — the horizontally-scrolling filter rail that sits above every list ("Todos / Activos / Suspendidos / Finalizados"), each chip carrying a count bubble.

```jsx
<div className="ds-row scrollbar-hide" style={{flexWrap:'nowrap', overflowX:'auto'}}>
  <FilterChip label="Todos" count={48} active onClick={...} />
  <FilterChip label="Activos" count={41} onClick={...} />
  <FilterChip label="Suspendidos" count={5} onClick={...} />
</div>
```

- Active chip is solid `slate-800` with a white-on-15%-white count bubble; inactive is white with a stone border.
- Rail background in the app is `--surface-sunken` (stone-50) with a hairline bottom border.
