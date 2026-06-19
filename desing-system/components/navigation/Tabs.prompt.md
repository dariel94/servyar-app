**Tabs** — the scrollable underline tab bar on detail screens (Legajo: Información · Notas · Documentos · Licencias…). Active tab = teal text and a 2px teal underline.

```jsx
<Tabs
  tabs={[{key:'info',label:'Información'},{key:'notas',label:'Notas'},{key:'docs',label:'Documentos'}]}
  value={tab}
  onChange={setTab}
/>
```

- Sits directly under the detail header with a hairline bottom border. On long tab sets it scrolls horizontally (scrollbar hidden); the app fades the right edge.
