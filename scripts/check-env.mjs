const environment = process.argv[2] ?? process.env.APP_ENV ?? 'development'

const frontendRequired = ['VITE_PB_URL', 'VITE_TURNSTILE_SITE_KEY']
const backendRequired = ['TURNSTILE_SECRET_KEY', 'PB_ENCRYPTION_KEY']
const required = environment === 'development'
  ? frontendRequired
  : [...frontendRequired, ...backendRequired]

const missing = required.filter(key => !process.env[key]?.trim())

if (process.env.PB_ENCRYPTION_KEY && process.env.PB_ENCRYPTION_KEY.length !== 32) {
  console.error('PB_ENCRYPTION_KEY debe tener exactamente 32 caracteres.')
  process.exit(1)
}

if (missing.length) {
  console.error(`Faltan variables para ${environment}: ${missing.join(', ')}`)
  process.exit(1)
}

if (environment === 'production' && process.env.VITE_TURNSTILE_SITE_KEY?.startsWith('1x0000')) {
  console.error('Producción no puede usar la site key de prueba de Turnstile.')
  process.exit(1)
}

console.log(`Variables de ${environment} validadas.`)
