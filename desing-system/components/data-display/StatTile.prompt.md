**StatTile** — the home dashboard module tile. A tinted rounded icon square, a bold count, a faint sublabel, and the module name. Laid out three per row.

```jsx
<StatTile icon={<Users size={17} />} iconBg="var(--teal-500)"
          count={48} sublabel="activos" label="Personal" href="/personal" />
<StatTile icon={<Briefcase size={17} />} iconBg="var(--accent-violet)"
          count={12} sublabel="activos" label="Servicios" />
```

- `iconBg` uses the module accent set: teal, slate, amber, orange, violet, indigo, rose. Each module keeps a consistent color.
