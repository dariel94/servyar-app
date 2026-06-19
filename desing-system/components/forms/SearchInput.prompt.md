**SearchInput** — the magnifier-prefixed search field that sits in a sticky white bar at the top of every list screen.

```jsx
<SearchInput placeholder="Buscar por nombre o DNI…" value={q} onChange={e => setQ(e.target.value)} />
```

- Lives in a `sticky top-0` white bar with a hairline bottom border, above the filter-chip rail.
