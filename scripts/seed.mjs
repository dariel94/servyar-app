/**
 * Seed script — Servyar SA
 * Carga datos de prueba realistas en PocketBase.
 * Idempotente: no duplica si ya existen registros con el mismo identificador.
 *
 * Uso:
 *   node scripts/seed.mjs
 *
 * Requiere .env.local con PB_ADMIN_EMAIL y PB_ADMIN_PASSWORD
 */

import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import PocketBase from 'pocketbase'

// ── Cargar .env.local ─────────────────────────────────────────────────────────

const __dir = dirname(fileURLToPath(import.meta.url))
const envPath = resolve(__dir, '../.env.local')

function loadEnv(path) {
  try {
    const lines = readFileSync(path, 'utf8').split('\n')
    const env = {}
    for (const line of lines) {
      const [k, ...v] = line.split('=')
      if (k?.trim()) env[k.trim()] = v.join('=').trim()
    }
    return env
  } catch {
    return {}
  }
}

const env = loadEnv(envPath)
const APP_ENV  = process.env.APP_ENV || env.APP_ENV || 'development'
const PB_URL   = process.env.PB_URL || env.VITE_PB_URL || 'http://127.0.0.1:8090'
const PB_EMAIL = env.PB_ADMIN_EMAIL || process.env.PB_ADMIN_EMAIL
const PB_PASS  = env.PB_ADMIN_PASSWORD || process.env.PB_ADMIN_PASSWORD

if (APP_ENV === 'production') {
  console.error('Seed bloqueado: APP_ENV=production.')
  process.exit(1)
}

if (!PB_EMAIL || !PB_PASS) {
  console.error('❌  Faltan PB_ADMIN_EMAIL / PB_ADMIN_PASSWORD en .env.local')
  process.exit(1)
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const pb = new PocketBase(PB_URL)

function log(emoji, msg) { console.log(`${emoji}  ${msg}`) }

async function upsert(collection, filterField, filterValue, data) {
  try {
    const existing = await pb.collection(collection).getFirstListItem(
      `${filterField}="${filterValue}"`, { requestKey: null }
    ).catch(() => null)

    if (existing) {
      log('⏭ ', `[${collection}] Ya existe: ${filterValue}`)
      return existing
    }

    const record = await pb.collection(collection).create(data, { requestKey: null })
    log('✅', `[${collection}] Creado: ${filterValue}`)
    return record
  } catch (e) {
    log('❌', `[${collection}] Error en "${filterValue}": ${e.message}`)
    return null
  }
}

// Idempotente para asistencias usando filtro compuesto (no tiene campo observaciones)
async function upsertFichada(data) {
  const filter = `empleado="${data.empleado}" && fecha_hora="${data.fecha_hora}" && tipo="${data.tipo}"`
  try {
    const existing = await pb.collection('asistencias').getFirstListItem(filter, { requestKey: null }).catch(() => null)
    if (existing) {
      log('⏭ ', `[asistencias] Ya existe: ${data.tipo} ${data.fecha_hora}`)
      return existing
    }
    const record = await pb.collection('asistencias').create(data, { requestKey: null })
    log('✅', `[asistencias] Creado: ${data.tipo} ${data.fecha_hora}`)
    return record
  } catch (e) {
    log('❌', `[asistencias] Error ${data.tipo} ${data.fecha_hora}: ${e.message}`)
    return null
  }
}

// Crea usuario via API admin (no via colección users normal)
async function upsertUser(email, password, data) {
  try {
    const existing = await pb.collection('users').getFirstListItem(
      `email="${email}"`, { requestKey: null }
    ).catch(() => null)

    if (existing) {
      log('⏭ ', `[users] Ya existe: ${email}`)
      return existing
    }

    const record = await pb.collection('users').create({
      email,
      password,
      passwordConfirm: password,
      emailVisibility: true,
      ...data,
    }, { requestKey: null })

    log('✅', `[users] Creado: ${email}`)
    return record
  } catch (e) {
    log('❌', `[users] Error en "${email}": ${e.message}`)
    return null
  }
}

// ── Fechas ────────────────────────────────────────────────────────────────────

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

function daysFromNow(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

function dateTime(dateStr, hour) {
  return `${dateStr} ${String(hour).padStart(2,'0')}:00:00`
}

// Genera los últimos 5 días hábiles (lun-vie)
function last5WorkDays() {
  const days = []
  let d = new Date()
  while (days.length < 5) {
    d.setDate(d.getDate() - 1)
    const dow = d.getDay()
    if (dow !== 0 && dow !== 6) days.push(d.toISOString().slice(0, 10))
  }
  return days
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🌱  Servyar SA — Seed Script')
  console.log('================================\n')

  // Auth como superusuario
  await pb.collection('_superusers').authWithPassword(PB_EMAIL, PB_PASS)
  log('🔐', `Autenticado como ${PB_EMAIL}`)
  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 1. USUARIOS
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 1. Usuarios ──')

  const uAdmin   = await upsertUser('admin@servyar.com',       'Admin1234!',    { name: 'Administrador',   rol: 'admin' })
  const uGerencia = await upsertUser('gerencia@servyar.com',   'Gerencia1234!', { name: 'Gerencia',        rol: 'gerencia' })
  const uSup1    = await upsertUser('supervisor1@servyar.com', 'Super1234!',    { name: 'Carlos Méndez',   rol: 'supervisor' })
  const uSup2    = await upsertUser('supervisor2@servyar.com', 'Super1234!',    { name: 'Laura Giménez',   rol: 'supervisor' })
  const uOp1     = await upsertUser('operario1@servyar.com',   'Operario1234!', { name: 'Juan Rodríguez',  rol: 'operario' })
  const uOp2     = await upsertUser('operario2@servyar.com',   'Operario1234!', { name: 'María López',     rol: 'operario' })
  const uOp3     = await upsertUser('operario3@servyar.com',   'Operario1234!', { name: 'Diego Fernández', rol: 'operario' })
  const uOp4     = await upsertUser('operario4@servyar.com',   'Operario1234!', { name: 'Ana Martínez',    rol: 'operario' })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 2. CLIENTES
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 2. Clientes ──')

  const cBanco = await upsert('clientes', 'razon_social', 'Banco del Sur SA', {
    razon_social:    'Banco del Sur SA',
    nombre_fantasia: 'Banco del Sur',
    cuit:            '30-71234567-8',
    tipo_iva:        'Responsable Inscripto',
    tipo_empresa:    'Banco',
    domicilio:       'Av. Corrientes 1234, CABA',
    localidad:       'Ciudad Autónoma de Buenos Aires',
    codigo_postal:   '1043',
    lat:             '-34.6037',
    lng:             '-58.3816',
    contactos:       JSON.stringify([
      { nombre: 'Roberto Sánchez', cargo: 'Gerente de Facilities', telefono: '11-4567-8901', email: 'rsanchez@bancosur.com.ar' },
    ]),
    condicion_pago: '30 días',
    fecha_inicio:   '2023-03-01',
  })

  const cTowers = await upsert('clientes', 'razon_social', 'Towers Office SA', {
    razon_social:    'Towers Office SA',
    nombre_fantasia: 'Towers Office',
    cuit:            '30-68901234-5',
    tipo_iva:        'Responsable Inscripto',
    tipo_empresa:    'Edificio de oficinas',
    domicilio:       'Av. Alicia Moreau de Justo 740, Puerto Madero, CABA',
    localidad:       'Puerto Madero, CABA',
    codigo_postal:   '1107',
    lat:             '-34.6158',
    lng:             '-58.3625',
    contactos:       JSON.stringify([
      { nombre: 'Valeria Torres', cargo: 'Administradora del edificio', telefono: '11-3456-7890', email: 'vtorres@towers.com.ar' },
    ]),
    condicion_pago: '15 días',
    fecha_inicio:   '2023-07-01',
  })

  const cSuper = await upsert('clientes', 'razon_social', 'Supermercados Norte SA', {
    razon_social:    'Supermercados Norte SA',
    nombre_fantasia: 'Norte Palermo',
    cuit:            '30-59876543-2',
    tipo_iva:        'Responsable Inscripto',
    tipo_empresa:    'Local comercial',
    domicilio:       'Av. Santa Fe 3456, Palermo, CABA',
    localidad:       'Palermo, CABA',
    codigo_postal:   '1425',
    lat:             '-34.5908',
    lng:             '-58.4162',
    contactos:       JSON.stringify([
      { nombre: 'Héctor Villalba', cargo: 'Encargado de local', telefono: '11-2345-6789', email: 'hvillalba@norte.com.ar' },
    ]),
    condicion_pago: '7 días',
    fecha_inicio:   '2024-01-01',
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 3. LOCALIZACIONES
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 3. Localizaciones ──')

  const lBanco = await upsert('localizaciones', 'nombre', 'Banco del Sur — Sucursal Corrientes', {
    cliente:    cBanco?.id,
    nombre:     'Banco del Sur — Sucursal Corrientes',
    direccion:  'Av. Corrientes 1234, CABA',
    lat:        '-34.6037',
    lng:        '-58.3816',
    referencia: 'Entrada por Corrientes. Hablar con portería.',
    activa:     true,
  })

  const lTowers = await upsert('localizaciones', 'nombre', 'Towers Office — Puerto Madero', {
    cliente:    cTowers?.id,
    nombre:     'Towers Office — Puerto Madero',
    direccion:  'Av. Alicia Moreau de Justo 740, CABA',
    lat:        '-34.6158',
    lng:        '-58.3625',
    referencia: 'Piso 1, contactar a seguridad.',
    activa:     true,
  })

  const lSuper = await upsert('localizaciones', 'nombre', 'Norte Palermo — Santa Fe', {
    cliente:    cSuper?.id,
    nombre:     'Norte Palermo — Santa Fe',
    direccion:  'Av. Santa Fe 3456, CABA',
    lat:        '-34.5908',
    lng:        '-58.4162',
    referencia: 'Entrada por Billinghurst.',
    activa:     true,
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 4. EMPLEADOS
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 4. Empleados ──')

  const eOp1 = await upsert('empleados', 'legajo_num', '1001', {
    legajo_num:   '1001',
    nombre:       'Juan',
    apellido:     'Rodríguez',
    dni:          '32145678',
    cuil:         '20-32145678-5',
    fecha_nacimiento: '1990-05-14',
    nacionalidad: 'Argentina',
    estado_civil: 'casado',
    domicilio:    'Av. Rivadavia 4321, Caballito, CABA',
    telefono:     '11 5678-1234',
    email:        'jrodriguez@gmail.com',
    fecha_ingreso: '2022-03-01',
    puesto:       'Operario/a de limpieza',
    categoria:    'Categoría B',
    jornada:      'completa',
    obra_social:  'OSECAC',
    estado:       'activo',
    fecha_vencimiento_preocupacional: daysFromNow(20),
    usuario:      uOp1?.id,
  })

  const eOp2 = await upsert('empleados', 'legajo_num', '1002', {
    legajo_num:   '1002',
    nombre:       'María',
    apellido:     'López',
    dni:          '35678901',
    cuil:         '27-35678901-3',
    fecha_nacimiento: '1993-11-22',
    nacionalidad: 'Argentina',
    estado_civil: 'soltero',
    domicilio:    'Laprida 876, Recoleta, CABA',
    telefono:     '11 6789-2345',
    email:        'mlopez@gmail.com',
    fecha_ingreso: '2022-07-15',
    puesto:       'Operario/a de limpieza',
    categoria:    'Categoría B',
    jornada:      'completa',
    obra_social:  'OSECAC',
    estado:       'activo',
    fecha_vencimiento_preocupacional: daysFromNow(8),
    usuario:      uOp2?.id,
  })

  const eOp3 = await upsert('empleados', 'legajo_num', '1003', {
    legajo_num:   '1003',
    nombre:       'Diego',
    apellido:     'Fernández',
    dni:          '38123456',
    cuil:         '20-38123456-2',
    fecha_nacimiento: '1997-02-08',
    nacionalidad: 'Argentina',
    estado_civil: 'soltero',
    domicilio:    'Charcas 2345, Palermo, CABA',
    telefono:     '11 7890-3456',
    email:        'dfernandez@hotmail.com',
    fecha_ingreso: daysAgo(80),
    puesto:       'Operario/a de limpieza',
    categoria:    'Categoría A',
    jornada:      'completa',
    obra_social:  'OSECAC',
    estado:       'activo',
    fecha_vencimiento_preocupacional: daysFromNow(90),
    usuario:      uOp3?.id,
  })

  const eOp4 = await upsert('empleados', 'legajo_num', '1004', {
    legajo_num:   '1004',
    nombre:       'Ana',
    apellido:     'Martínez',
    dni:          '40234567',
    cuil:         '27-40234567-6',
    fecha_nacimiento: '2000-08-30',
    nacionalidad: 'Argentina',
    estado_civil: 'soltero',
    domicilio:    'Bulnes 1234, Palermo, CABA',
    telefono:     '11 8901-4567',
    email:        'amartinez@gmail.com',
    fecha_ingreso: '2023-09-01',
    puesto:       'Operario/a de limpieza',
    categoria:    'Categoría A',
    jornada:      'completa',
    obra_social:  'OSECAC',
    estado:       'activo',
    fecha_vencimiento_preocupacional: daysFromNow(60),
    usuario:      uOp4?.id,
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 5. SERVICIOS
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 5. Servicios ──')

  const svcBanco = await upsert('servicios', 'nombre', 'Limpieza bancaria nocturna', {
    nombre:              'Limpieza bancaria nocturna',
    cliente:             cBanco?.id,
    localizacion:        lBanco?.id,
    nombre_cliente:      'Banco del Sur',
    nombre_localizacion: 'Sucursal Corrientes',
    tipo:                'recurrente',
    estado:              'activo',
    turnos_vendidos:     1,
    cantidad_personal:   3,
    personal_noche:      3,
    supervisor:          uSup1?.id,
    supervisor_nombre:   'Carlos Méndez',
    intendente:          'Roberto Sánchez',
    intendente_telefono: '11-4567-8901',
    intendente_email:    'rsanchez@bancosur.com.ar',
    fecha_inicio:        '2023-03-01',
    presente_fin_anio:   true,
    observaciones:       'Turno noche 22:00 a 06:00. Acceso por portería lateral.',
  })

  const svcTowers = await upsert('servicios', 'nombre', 'Limpieza de oficinas Towers', {
    nombre:              'Limpieza de oficinas Towers',
    cliente:             cTowers?.id,
    localizacion:        lTowers?.id,
    nombre_cliente:      'Towers Office',
    nombre_localizacion: 'Puerto Madero',
    tipo:                'recurrente',
    estado:              'activo',
    turnos_vendidos:     1,
    cantidad_personal:   2,
    personal_manana:     2,
    supervisor:          uSup1?.id,
    supervisor_nombre:   'Carlos Méndez',
    intendente:          'Valeria Torres',
    intendente_telefono: '11-3456-7890',
    intendente_email:    'vtorres@towers.com.ar',
    fecha_inicio:        '2023-07-01',
    presente_fin_anio:   true,
    observaciones:       'Turno mañana 06:00 a 14:00. Incluye pisos 1 al 5.',
  })

  const svcSuper = await upsert('servicios', 'nombre', 'Limpieza comercial Norte', {
    nombre:              'Limpieza comercial Norte',
    cliente:             cSuper?.id,
    localizacion:        lSuper?.id,
    nombre_cliente:      'Supermercados Norte',
    nombre_localizacion: 'Palermo Santa Fe',
    tipo:                'recurrente',
    estado:              'activo',
    turnos_vendidos:     1,
    cantidad_personal:   2,
    personal_tarde:      2,
    supervisor:          uSup2?.id,
    supervisor_nombre:   'Laura Giménez',
    intendente:          'Héctor Villalba',
    intendente_telefono: '11-2345-6789',
    intendente_email:    'hvillalba@norte.com.ar',
    fecha_inicio:        '2024-01-01',
    presente_fin_anio:   false,
    fecha_fin:           '2024-12-31',
    observaciones:       'Turno tarde 14:00 a 22:00. Incluye área de ventas y depósito.',
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 6. ASIGNACIONES
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 6. Asignaciones ──')

  // Banco: Op1 + Op2 (turno noche)
  await upsert('asignaciones', 'observaciones', 'seed:asig-op1-banco', {
    empleado:      eOp1?.id,
    servicio:      svcBanco?.id,
    turno:         'noche',
    fecha_desde:   '2023-03-01',
    activa:        true,
    observaciones: 'seed:asig-op1-banco',
  })
  await upsert('asignaciones', 'observaciones', 'seed:asig-op2-banco', {
    empleado:      eOp2?.id,
    servicio:      svcBanco?.id,
    turno:         'noche',
    fecha_desde:   '2023-03-01',
    activa:        true,
    observaciones: 'seed:asig-op2-banco',
  })

  // Towers: Op3 (turno mañana)
  await upsert('asignaciones', 'observaciones', 'seed:asig-op3-towers', {
    empleado:      eOp3?.id,
    servicio:      svcTowers?.id,
    turno:         'mañana',
    fecha_desde:   '2023-07-01',
    activa:        true,
    observaciones: 'seed:asig-op3-towers',
  })

  // Supermercado: Op4 (turno tarde)
  await upsert('asignaciones', 'observaciones', 'seed:asig-op4-super', {
    empleado:      eOp4?.id,
    servicio:      svcSuper?.id,
    turno:         'tarde',
    fecha_desde:   '2024-01-01',
    activa:        true,
    observaciones: 'seed:asig-op4-super',
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 7. ASISTENCIAS / FICHADAS (últimos 5 días hábiles)
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 7. Asistencias (fichadas) ──')

  const workDays = last5WorkDays()

  // Config por operario: [empleado, servicio, lat, lng, turno_entrada, turno_salida]
  const fichadaConfig = [
    { emp: eOp1, svc: svcBanco, lat: -34.6037, lng: -58.3816, entrada: 22, salida: 6  },
    { emp: eOp2, svc: svcBanco, lat: -34.6040, lng: -58.3819, entrada: 22, salida: 6  },
    { emp: eOp3, svc: svcTowers, lat: -34.6158, lng: -58.3625, entrada: 6,  salida: 14 },
    { emp: eOp4, svc: svcSuper,  lat: -34.5908, lng: -58.4162, entrada: 14, salida: 22 },
  ]

  for (const { emp, svc, lat, lng, entrada, salida } of fichadaConfig) {
    if (!emp || !svc) continue
    for (const dia of workDays) {
      const dLat = (Math.random() - 0.5) * 0.001
      const dLng = (Math.random() - 0.5) * 0.001

      await upsertFichada({
        empleado:         emp.id,
        servicio:         svc.id,
        tipo:             'entrada',
        latitud:          lat + dLat,
        longitud:         lng + dLng,
        fecha_hora:       dateTime(dia, entrada),
        distancia_metros: Math.floor(Math.random() * 80) + 10,
      })

      // Si turno noche, la salida es el día siguiente
      const diaSalida = entrada > salida
        ? (() => { const d = new Date(dia + 'T12:00:00'); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10) })()
        : dia

      await upsertFichada({
        empleado:         emp.id,
        servicio:         svc.id,
        tipo:             'salida',
        latitud:          lat + dLat,
        longitud:         lng + dLng,
        fecha_hora:       dateTime(diaSalida, salida),
        distancia_metros: Math.floor(Math.random() * 80) + 10,
      })
    }
  }

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 8. MATERIALES
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 8. Materiales ──')

  const matDet = await upsert('materiales', 'nombre', 'Detergente concentrado', {
    nombre:          'Detergente concentrado',
    descripcion:     'Detergente de uso industrial, fórmula concentrada 5L',
    unidad:          'unidad',
    stock_actual:    12,
    stock_minimo:    5,
    pedido_habitual: '10',
  })

  const matDes = await upsert('materiales', 'nombre', 'Desinfectante multiuso', {
    nombre:          'Desinfectante multiuso',
    descripcion:     'Desinfectante con acción bactericida y virucida 4L',
    unidad:          'litro',
    stock_actual:    3,
    stock_minimo:    8,
    pedido_habitual: '20',
  })

  const matBol = await upsert('materiales', 'nombre', 'Bolsas de residuo (paquete 10u)', {
    nombre:          'Bolsas de residuo (paquete 10u)',
    descripcion:     'Bolsas negras reforzadas 80x100cm',
    unidad:          'paquete',
    stock_actual:    25,
    stock_minimo:    10,
    pedido_habitual: '30',
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 9. MÁQUINAS
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 9. Máquinas ──')

  await upsert('maquinas', 'numero_serie', 'LUS-2021-001', {
    nombre:                   'Lustradora industrial Tornado 400',
    tipo:                     'Lustradora',
    numero_serie:             'LUS-2021-001',
    estado:                   'operativa',
    ultimo_servicio:          'Service completo',
    observaciones:            'Asignada a Banco del Sur. Verificar cepillos mensualmente.',
    fecha_ultimo_mantenimiento: daysAgo(30),
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 10. PEDIDO DE MATERIALES
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 10. Pedido de materiales ──')

  await upsert('pedidos_materiales', 'observaciones', 'seed:pedido-001', {
    estado:          'pendiente',
    solicitante_nombre: 'Diego Fernández',
    solicitante_id:  uOp3?.id ?? '',
    servicio:        svcTowers?.id,
    servicio_nombre: 'Towers Office',
    fecha_pedido:    daysAgo(2),
    items: JSON.stringify([
      { nombre: 'Desinfectante multiuso', cantidad: 10, unidad: 'litro' },
      { nombre: 'Detergente concentrado', cantidad: 5,  unidad: 'unidad' },
    ]),
    observaciones: 'seed:pedido-001',
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 11. PRESUPUESTO DE PRUEBA
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 11. Presupuesto ──')

  await upsert('presupuestos', 'nombre', 'Propuesta limpieza Banco del Sur 2025', {
    cliente:       cBanco?.id,
    nombre:        'Propuesta limpieza Banco del Sur 2025',
    fecha:         daysAgo(10),
    fecha_validez: daysFromNow(20),
    estado:        'enviado',
    monto_total:   485000,
    items: JSON.stringify([
      { descripcion: 'Servicio mensual limpieza nocturna (3 operarios × 22 días)', cantidad: 1, precio_unitario: 420000, subtotal: 420000 },
      { descripcion: 'Insumos estimados (mensual)', cantidad: 1, precio_unitario: 45000, subtotal: 45000 },
      { descripcion: 'Supervisión (4 visitas mensuales)', cantidad: 1, precio_unitario: 20000, subtotal: 20000 },
    ]),
    observaciones: 'Propuesta renovación contrato 2025. Incluye aumento por paritarias.',
    notas_internas: 'Cliente históricamente cumplidor. Aprobar extensión sin cambios.',
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 12. OPERATIVO DE PRUEBA
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 12. Operativo ──')

  await upsert('operativos', 'nombre', 'Limpieza post-evento Towers — Diciembre', {
    cliente:           cTowers?.id,
    servicio:          svcTowers?.id,
    nombre:            'Limpieza post-evento Towers — Diciembre',
    tipo:              'evento',
    fecha_inicio:      daysFromNow(15),
    fecha_fin:         daysFromNow(15),
    cantidad_personal: 4,
    estado:            'planificado',
    monto_cliente:     95000,
    monto_empleados:   48000,
    observaciones:     'Limpieza profunda post-evento corporativo. Requiere acceso al piso 6.',
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 13. VISITA DE SUPERVISIÓN
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 13. Visita de supervisión ──')

  await upsert('visitas', 'observaciones', 'seed:visita-001', {
    supervisor:    uSup1?.id,
    servicio:      svcBanco?.id,
    observaciones: 'seed:visita-001 — Visita rutinaria. Todo en orden. Se verificó uso correcto de EPP. Pisos bien lustrados.',
    latitud:       -34.6037,
    longitud:      -58.3816,
    fecha_hora:    daysAgo(3) + ' 23:30:00',
    fecha:         daysAgo(3),
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // 14. CAPACITACIÓN
  // ─────────────────────────────────────────────────────────────────────────
  console.log('── 14. Capacitación ──')

  await upsert('capacitaciones', 'tema', 'Uso correcto de EPP y manipulación de productos químicos', {
    supervisor:    uSup2?.id,
    tema:          'Uso correcto de EPP y manipulación de productos químicos',
    fecha:         daysAgo(7) + ' 12:00:00',
    servicio:      svcSuper?.id,
    empleados_presentes: JSON.stringify([
      { id: eOp4?.id, nombre: 'Ana', apellido: 'Martínez' },
    ]),
    resultado:     'Aprobado',
    observaciones: 'Se entregó material de lectura. Reprogramar en 6 meses.',
  })

  console.log()

  // ─────────────────────────────────────────────────────────────────────────
  // RESUMEN
  // ─────────────────────────────────────────────────────────────────────────
  console.log('================================')
  console.log('🎉  Seed completado exitosamente')
  console.log('================================\n')
  console.log('Usuarios creados:')
  console.log('  admin@servyar.com       / Admin1234!')
  console.log('  gerencia@servyar.com    / Gerencia1234!')
  console.log('  supervisor1@servyar.com / Super1234!')
  console.log('  supervisor2@servyar.com / Super1234!')
  console.log('  operario1@servyar.com   / Operario1234!')
  console.log('  operario2@servyar.com   / Operario1234!')
  console.log('  operario3@servyar.com   / Operario1234!')
  console.log('  operario4@servyar.com   / Operario1234!\n')
}

main().catch(e => {
  console.error('\n❌  Error fatal:', e.message)
  process.exit(1)
})
