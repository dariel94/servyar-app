/* Servyar app UI kit — screens + chrome + interactive router.
   Composes design-system components from window.ServyarSADesignSystem_00149d
   plus mock data/icons from lib.jsx. Exposes <ServyarApp/> on window. */

const DS = window.ServyarSADesignSystem_00149d
const { Button, IconButton, Fab, Avatar, Badge, ListRow, StatTile, InfoSection,
        FilterChip, Tabs, Input, SearchInput, EmptyState } = DS
// EMPLEADOS, SERVICIOS, MODULES, ALERTAS, ESTADO_TONE, ESTADO_LABEL, Lc are globals from lib.jsx

// ── Section label ────────────────────────────────────────────────────────────
const SectionLabel = ({ children, right }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
    <p style={{ margin: 0, fontSize: 'var(--text-xs)', fontWeight: 600, letterSpacing: 'var(--ls-wide)', textTransform: 'uppercase', color: 'var(--text-muted)' }}>{children}</p>
    {right}
  </div>
)

// ── Login ────────────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [show, setShow] = React.useState(false)
  return (
    <div style={{ minHeight: '100%', background: 'var(--slate-900)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 24px' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <p style={{ margin: '0 0 12px', fontSize: 'var(--text-xs)', color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: 'var(--ls-widest)', fontWeight: 500 }}>Sistema de gestión</p>
        <h1 style={{ margin: 0, fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'var(--white)', letterSpacing: 'var(--ls-tight)' }}>Servyar SA</h1>
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-xl)', padding: 24, boxShadow: 'var(--shadow-modal)' }}>
        <form onSubmit={e => { e.preventDefault(); onLogin() }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="Email" type="email" defaultValue="lucia@servyar.com" placeholder="usuario@servyar.com" />
          <Input label="Contraseña" type={show ? 'text' : 'password'} defaultValue="servyar2026"
            trailing={<span onClick={() => setShow(s => !s)} style={{ cursor: 'pointer', display: 'inline-flex' }}><Lc name={show ? 'EyeOff' : 'Eye'} size={15} /></span>} />
          <Button type="submit" variant="primary" fullWidth style={{ marginTop: 4, padding: '13px 16px', borderRadius: 'var(--radius-lg)' }}>Ingresar</Button>
        </form>
      </div>
    </div>
  )
}

// ── Chrome (dark header + bottom nav) ────────────────────────────────────────
const NAV = [
  { to: 'home', label: 'Inicio', icon: 'Home' },
  { to: 'asistencia', label: 'Asistencia', icon: 'CalendarCheck' },
  { to: 'clientes', label: 'Clientes', icon: 'Building2' },
  { to: 'supervision', label: 'Control', icon: 'ClipboardCheck' },
  { to: 'deposito', label: 'Depósito', icon: 'Warehouse' },
  { to: 'personal', label: 'Personal', icon: 'Users' },
  { to: 'servicios', label: 'Servicios', icon: 'Briefcase' },
]
const BOTTOM = [
  { to: 'home', label: 'Inicio', icon: 'Home' },
  { to: 'personal', label: 'Personal', icon: 'Users' },
  { to: 'clientes', label: 'Clientes', icon: 'Building2' },
  { to: 'servicios', label: 'Servicios', icon: 'Briefcase' },
  { to: 'supervision', label: 'Control', icon: 'ClipboardCheck' },
]

function Header({ route, go, onLogout }) {
  return (
    <header style={{ background: 'var(--slate-900)', color: 'var(--white)', position: 'sticky', top: 0, zIndex: 20 }}>
      <div style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid var(--slate-800)' }}>
        <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)', letterSpacing: 'var(--ls-tight)' }}>Servyar SA</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--slate-200)', fontWeight: 500 }}>Lucía Molina</span>
          <Avatar initials="LM" tone="slate" size={24} ring={false} style={{ background: 'var(--slate-700)', color: 'var(--white)' }} />
          <span style={{ position: 'relative', display: 'inline-flex' }}>
            <IconButton icon={<Lc name="Bell" size={17} />} tone="chrome" ariaLabel="Alertas" size={30} onClick={() => go('alertas')} />
            <span style={{ position: 'absolute', top: -1, right: -1, minWidth: 14, height: 14, background: 'var(--red-500)', color: '#fff', fontSize: 9, fontWeight: 700, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px' }}>3</span>
          </span>
          <IconButton icon={<Lc name="LogOut" size={17} />} tone="chrome" ariaLabel="Cerrar sesión" size={30} onClick={onLogout} />
        </div>
      </div>
      <div style={{ position: 'relative' }}>
        <nav className="scrollbar-hide" style={{ display: 'flex', overflowX: 'auto' }}>
          {NAV.map(n => {
            const active = n.to === route.name
            return (
              <button key={n.to} onClick={() => go(n.to)} style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '10px 14px', flexShrink: 0,
                background: 'transparent', border: 'none', borderBottom: `2px solid ${active ? 'var(--teal-400)' : 'transparent'}`,
                color: active ? 'var(--white)' : 'var(--slate-400)', fontSize: 'var(--text-xs)', fontWeight: 500,
                whiteSpace: 'nowrap', cursor: 'pointer',
              }}>
                <Lc name={n.icon} size={14} strokeWidth={1.75} />{n.label}
              </button>
            )
          })}
        </nav>
        <div style={{ position: 'absolute', right: 0, top: 0, height: '100%', width: 32, pointerEvents: 'none', background: 'linear-gradient(to left, var(--slate-900), transparent)' }} />
      </div>
    </header>
  )
}

function BottomNav({ route, go }) {
  return (
    <nav style={{ position: 'sticky', bottom: 0, background: 'var(--white)', borderTop: '1px solid var(--stone-200)', display: 'flex', zIndex: 20 }}>
      {BOTTOM.map(n => {
        const active = n.to === route.name
        return (
          <button key={n.to} onClick={() => go(n.to)} style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '8px 0',
            background: 'transparent', border: 'none', cursor: 'pointer',
            color: active ? 'var(--teal-600)' : 'var(--slate-400)', fontSize: 'var(--text-xs)', fontWeight: 500,
          }}>
            <Lc name={n.icon} size={20} strokeWidth={1.75} />{n.label}
          </button>
        )
      })}
    </nav>
  )
}

// ── Home (admin/gerencia) ────────────────────────────────────────────────────
function HomeScreen({ go }) {
  return (
    <div style={{ padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--slate-400)' }}>Buenas tardes,</p>
        <h1 style={{ margin: '2px 0 0', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--slate-800)' }}>Lucía</h1>
        <Badge tone="accent" style={{ marginTop: 8 }}>Gerencia</Badge>
      </div>

      <div>
        <SectionLabel right={<a onClick={() => go('alertas')} style={{ fontSize: 'var(--text-xs)', color: 'var(--teal-600)', fontWeight: 500, cursor: 'pointer' }}>Ver todas (3)</a>}>Alertas</SectionLabel>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ALERTAS.map((a, i) => {
            const red = a.sev === 'critica'
            return (
              <div key={i} onClick={() => go('alertas')} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 'var(--radius-xl)', cursor: 'pointer',
                background: red ? 'var(--red-50)' : 'var(--amber-50)', border: `1px solid ${red ? 'var(--red-200)' : 'var(--amber-200)'}`,
              }}>
                <Lc name="AlertCircle" size={16} color={red ? 'var(--red-500)' : 'var(--amber-500)'} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 'var(--text-sm)', fontWeight: 600, color: red ? 'var(--red-700)' : 'var(--amber-700)' }}>{a.titulo}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 'var(--text-xs)', color: red ? 'var(--red-600)' : 'var(--amber-600)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div>
        <SectionLabel>Módulos</SectionLabel>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          {MODULES.map(m => (
            <StatTile key={m.to} icon={<Lc name={m.icon} size={17} color="#fff" />} iconBg={m.bg}
              count={m.count} sublabel={m.sub} label={m.label}
              onClick={() => go(NAV.some(n => n.to === m.to) || m.to === 'personal' || m.to === 'servicios' ? m.to : 'home')} />
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Personal (list) ──────────────────────────────────────────────────────────
function PersonalScreen({ go }) {
  const [q, setQ] = React.useState('')
  const [filtro, setFiltro] = React.useState('todos')
  const filtros = [
    { key: 'todos', label: 'Todos' }, { key: 'activo', label: 'Activos' },
    { key: 'inactivo', label: 'Inactivos' }, { key: 'suspendido', label: 'Suspendidos' },
  ]
  const count = k => k === 'todos' ? EMPLEADOS.length : EMPLEADOS.filter(e => e.estado === k).length
  const list = EMPLEADOS.filter(e =>
    (filtro === 'todos' || e.estado === filtro) &&
    (!q || `${e.apellido} ${e.nombre} ${e.legajo}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <div style={{ position: 'relative', minHeight: '100%' }}>
      <div style={{ position: 'sticky', top: 0, background: 'var(--white)', borderBottom: '1px solid var(--stone-200)', padding: '12px 16px', zIndex: 10 }}>
        <SearchInput placeholder="Buscar por nombre o DNI…" value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <div className="scrollbar-hide" style={{ display: 'flex', gap: 8, padding: '12px 16px', background: 'var(--stone-50)', borderBottom: '1px solid var(--stone-100)', overflowX: 'auto' }}>
        {filtros.map(f => <FilterChip key={f.key} label={f.label} count={count(f.key)} active={filtro === f.key} onClick={() => setFiltro(f.key)} />)}
      </div>
      {list.length === 0
        ? <EmptyState icon={<Lc name="Users" size={44} strokeWidth={1} />} message="Sin resultados para esa búsqueda" />
        : list.map(e => (
          <ListRow key={e.id}
            leading={<Avatar initials={`${e.nombre[0]}${e.apellido[0]}`} tone="teal" />}
            title={`${e.apellido}, ${e.nombre}`}
            subtitle={e.puesto}
            meta={`#${e.legajo} · Categoría ${e.cat} · ${e.ingreso}`}
            trailing={<Badge tone={ESTADO_TONE[e.estado]}>{ESTADO_LABEL[e.estado]}</Badge>}
            onClick={() => go('legajo', e.id)} />
        ))}
      <Fab icon={<Lc name="Plus" size={24} color="#fff" />} ariaLabel="Nuevo empleado" position="absolute" />
    </div>
  )
}

// ── Legajo (detail) ──────────────────────────────────────────────────────────
function LegajoScreen({ id, go }) {
  const e = EMPLEADOS.find(x => x.id === id) || EMPLEADOS[0]
  const [tab, setTab] = React.useState('info')
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'var(--white)', borderBottom: '1px solid var(--stone-100)', position: 'sticky', top: 0, zIndex: 10 }}>
        <IconButton icon={<Lc name="ArrowLeft" size={20} />} tone="accent" ariaLabel="Volver" size={30} onClick={() => go('personal')} />
        <span style={{ flex: 1, fontWeight: 600, color: 'var(--slate-800)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.apellido}, {e.nombre}</span>
        <IconButton icon={<Lc name="Pencil" size={18} />} tone="accent" ariaLabel="Editar" size={30} />
      </div>
      <div style={{ background: 'var(--white)', padding: '20px 16px', display: 'flex', alignItems: 'center', gap: 16, borderBottom: '1px solid var(--stone-100)' }}>
        <Avatar initials={`${e.nombre[0]}${e.apellido[0]}`} tone="teal" size={64} />
        <div>
          <h1 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--slate-800)' }}>{e.nombre} {e.apellido}</h1>
          <p style={{ margin: '2px 0 0', fontSize: 'var(--text-sm)', color: 'var(--slate-500)' }}>{e.puesto}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <Badge tone={ESTADO_TONE[e.estado]}>{ESTADO_LABEL[e.estado]}</Badge>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--slate-400)', fontWeight: 500 }}>Legajo #{e.legajo}</span>
          </div>
        </div>
      </div>
      <Tabs tabs={[
        { key: 'info', label: 'Información' }, { key: 'notas', label: 'Notas' },
        { key: 'docs', label: 'Documentos' }, { key: 'lic', label: 'Licencias' },
        { key: 'unif', label: 'Uniformes' }, { key: 'asis', label: 'Asistencia' },
      ]} value={tab} onChange={setTab} />
      <div style={{ padding: 16 }}>
        {tab === 'info' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <InfoSection title="Identificación" rows={[['Legajo N°', e.legajo], ['DNI', '32.145.678'], ['CUIL', '20-32145678-3']]} />
            <InfoSection title="Contacto" rows={[['Teléfono', '341 555-2210'], ['Email', 'g.perez@mail.com']]} />
            <InfoSection title="Datos personales" rows={[['Nacimiento', '08/07/1991'], ['Nacionalidad', 'Argentina'], ['Estado civil', 'Soltero/a']]} />
            <InfoSection title="Situación laboral" rows={[['Ingreso', e.ingreso], ['Categoría', e.cat], ['Jornada', 'Completa'], ['Obra social', 'OSECAC']]} />
          </div>
        ) : tab === 'docs' ? (
          <DocsTab />
        ) : (
          <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--slate-400)', fontSize: 'var(--text-sm)' }}>
            Contenido de «{({ notas: 'Notas', lic: 'Licencias', unif: 'Uniformes', asis: 'Asistencia' })[tab]}».
          </div>
        )}
      </div>
    </div>
  )
}

function DocsTab() {
  const docs = [
    { t: 'DNI', est: 'ok', estLabel: 'Cargado' },
    { t: 'Constancia de CUIL', est: 'ok', estLabel: 'Cargado' },
    { t: 'Preocupacional', est: 'crit', estLabel: 'Vencido' },
    { t: 'Alta temprana ARCA', est: 'warn', estLabel: 'Por vencer' },
  ]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {docs.map((d, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--white)', border: '1px solid var(--stone-100)', borderRadius: 'var(--radius-lg)', padding: '12px 14px' }}>
          <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: 'var(--stone-100)', color: 'var(--slate-500)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Lc name="FileText" size={17} />
          </div>
          <span style={{ flex: 1, fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--slate-800)' }}>{d.t}</span>
          <Badge tone={d.est}>{d.estLabel}</Badge>
        </div>
      ))}
    </div>
  )
}

// ── Servicios (list) ─────────────────────────────────────────────────────────
function ServiciosScreen() {
  const [q, setQ] = React.useState('')
  const [filtro, setFiltro] = React.useState('todos')
  const filtros = [
    { key: 'todos', label: 'Todos' }, { key: 'activo', label: 'Activos' },
    { key: 'suspendido', label: 'Suspendidos' }, { key: 'finalizado', label: 'Finalizados' },
  ]
  const count = k => k === 'todos' ? SERVICIOS.length : SERVICIOS.filter(s => s.estado === k).length
  const list = SERVICIOS.filter(s =>
    (filtro === 'todos' || s.estado === filtro) &&
    (!q || `${s.nombre} ${s.cliente}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <div style={{ position: 'relative', minHeight: '100%' }}>
      <div style={{ position: 'sticky', top: 0, background: 'var(--white)', borderBottom: '1px solid var(--stone-200)', padding: '12px 16px', zIndex: 10 }}>
        <SearchInput placeholder="Buscar por servicio o cliente…" value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <div className="scrollbar-hide" style={{ display: 'flex', gap: 8, padding: '12px 16px', background: 'var(--stone-50)', borderBottom: '1px solid var(--stone-100)', overflowX: 'auto' }}>
        {filtros.map(f => <FilterChip key={f.key} label={f.label} count={count(f.key)} active={filtro === f.key} onClick={() => setFiltro(f.key)} />)}
      </div>
      {list.length === 0
        ? <EmptyState icon={<Lc name="Briefcase" size={44} strokeWidth={1} />} message="No hay servicios para ese filtro" />
        : list.map(s => (
          <ListRow key={s.id}
            leading={<div style={{ width: 44, height: 44, borderRadius: 'var(--radius-lg)', background: 'var(--accent-soft-bg)', color: 'var(--teal-700)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Lc name="Briefcase" size={20} /></div>}
            title={s.nombre}
            subtitle={s.cliente}
            meta={`${s.estado === 'activo' ? s.operarios + ' operarios' : s.turnos + ' · turnos'} · ${s.loc}`}
            trailing={<Badge tone={ESTADO_TONE[s.estado]}>{ESTADO_LABEL[s.estado]}</Badge>}
            showChevron />
        ))}
      <Fab icon={<Lc name="Plus" size={24} color="#fff" />} ariaLabel="Nuevo servicio" position="absolute" />
    </div>
  )
}

// ── Placeholder for un-built modules ─────────────────────────────────────────
function Placeholder({ route }) {
  const meta = {
    asistencia: ['CalendarCheck', 'Asistencia', 'Fichadas con geolocalización y presentismo.'],
    clientes: ['Building2', 'Clientes', 'ABM de clientes, localizaciones y contactos.'],
    supervision: ['ClipboardCheck', 'Control', 'Dashboard operativo: dotación real vs. planeada.'],
    deposito: ['Warehouse', 'Depósito', 'Máquinas, materiales, pedidos y uniformes.'],
    alertas: ['Bell', 'Alertas', 'Vencimientos, faltantes y novedades del día.'],
  }[route.name] || ['CircleHelp', route.name, '']
  return <EmptyState icon={<Lc name={meta[0]} size={44} strokeWidth={1} />} message={`${meta[1]} — ${meta[2]}`} />
}

// ── App ──────────────────────────────────────────────────────────────────────
function ServyarApp() {
  const [authed, setAuthed] = React.useState(false)
  const [route, setRoute] = React.useState({ name: 'home', param: null })
  const go = (name, param = null) => setRoute({ name, param })

  let screen
  if (route.name === 'home') screen = <HomeScreen go={go} />
  else if (route.name === 'personal') screen = <PersonalScreen go={go} />
  else if (route.name === 'legajo') screen = <LegajoScreen id={route.param} go={go} />
  else if (route.name === 'servicios') screen = <ServiciosScreen />
  else screen = <Placeholder route={route} />

  return (
    <div className="phone">
      {!authed
        ? <LoginScreen onLogin={() => { setAuthed(true); go('home') }} />
        : (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Header route={route} go={go} onLogout={() => setAuthed(false)} />
            <main style={{ flex: 1, overflowY: 'auto', background: 'var(--stone-50)', position: 'relative' }}>{screen}</main>
            <BottomNav route={route} go={go} />
          </div>
        )}
    </div>
  )
}

window.ServyarApp = ServyarApp
ReactDOM.createRoot(document.getElementById('root')).render(<ServyarApp />)
