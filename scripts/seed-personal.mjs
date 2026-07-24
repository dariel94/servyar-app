import PocketBase from 'pocketbase'

const PB_URL = process.env.PB_URL ?? process.env.VITE_PB_URL ?? 'http://127.0.0.1:8090'
const SUPERUSER_EMAIL = process.env.PB_SUPERUSER_EMAIL
const SUPERUSER_PASSWORD = process.env.PB_SUPERUSER_PASSWORD
const APPLY = process.argv.includes('--apply')
const APP_ENV = process.env.APP_ENV ?? 'development'

if (APP_ENV === 'production') {
  console.error('Seed bloqueado: APP_ENV=production.')
  process.exit(1)
}

const puestos = [
  { nombre: 'Operario/a', codigo: 'OPE', categoria: 'Categoría A' },
  { nombre: 'Supervisor/a', codigo: 'SUP', categoria: 'Categoría B' },
  { nombre: 'Encargado/a', codigo: 'ENC', categoria: 'Categoría B' },
  { nombre: 'Administrativo/a', codigo: 'ADM', categoria: 'Administración' },
  { nombre: 'Gerencia', codigo: 'GER', categoria: 'Gerencia' },
]

const nombres = ['Ana', 'Bruno', 'Carla']
const apellidos = ['Prueba', 'Demo', 'Semilla']

function buildEmpleado(puesto, puestoIndex, personaIndex) {
  const numero = puestoIndex * 3 + personaIndex + 1
  const sufijo = String(numero).padStart(2, '0')

  return {
    legajo_num: `SEED-PER-${puesto.codigo}-${personaIndex + 1}`,
    nombre: nombres[personaIndex],
    apellido: `${apellidos[personaIndex]} ${puesto.codigo}`,
    dni: `990000${sufijo}`,
    cuil: `20-990000${sufijo}-0`,
    fecha_nacimiento: `199${personaIndex}-0${personaIndex + 1}-1${personaIndex + 1}`,
    nacionalidad: 'Argentina',
    estado_civil: personaIndex === 1 ? 'casado' : 'soltero',
    domicilio: `Calle de Prueba ${numero * 100}, Buenos Aires`,
    telefono: `11 5555-${String(1000 + numero)}`,
    email: `seed.personal.${numero}@example.test`,
    fecha_ingreso: `202${personaIndex + 2}-0${personaIndex + 1}-01`,
    puesto: puesto.nombre,
    categoria: puesto.categoria,
    jornada: personaIndex === 2 ? 'media_jornada' : 'completa',
    obra_social: 'Obra Social de Prueba',
    estado: personaIndex === 2 ? 'suspendido' : 'activo',
    observaciones: 'Registro generado para pruebas del módulo Personal.',
  }
}

const empleados = puestos.flatMap((puesto, puestoIndex) =>
  nombres.map((_, personaIndex) => buildEmpleado(puesto, puestoIndex, personaIndex)),
)

if (!APPLY) {
  console.table(empleados.map(({ legajo_num, nombre, apellido, puesto, estado }) => ({
    legajo_num,
    nombre: `${apellido}, ${nombre}`,
    puesto,
    estado,
  })))
  console.log(`Simulación: ${empleados.length} registros. Use --apply para escribir en ${PB_URL}.`)
  process.exit(0)
}

if (!SUPERUSER_EMAIL || !SUPERUSER_PASSWORD) {
  console.error('Para aplicar el seed defina PB_SUPERUSER_EMAIL y PB_SUPERUSER_PASSWORD.')
  process.exit(1)
}

const pb = new PocketBase(PB_URL)
await pb.collection('_superusers').authWithPassword(SUPERUSER_EMAIL, SUPERUSER_PASSWORD)

let creados = 0
let actualizados = 0
let eliminados = 0

// Limpia solamente los registros de prueba del puesto eliminado.
const obsoletos = await pb.collection('empleados').getFullList({
  filter: 'legajo_num ~ "SEED-PER-OTR-"',
})
for (const empleado of obsoletos) {
  await pb.collection('empleados').delete(empleado.id)
  eliminados += 1
}

for (const empleado of empleados) {
  try {
    const existente = await pb.collection('empleados').getFirstListItem(
      pb.filter('legajo_num = {:legajo}', { legajo: empleado.legajo_num }),
    )
    await pb.collection('empleados').update(existente.id, empleado)
    actualizados += 1
  } catch (error) {
    if (error?.status !== 404) throw error
    await pb.collection('empleados').create(empleado)
    creados += 1
  }
}

console.log(
  `Seed Personal completo: ${creados} creados, ${actualizados} actualizados, ${eliminados} obsoletos eliminados.`,
)
